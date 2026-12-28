#!/usr/bin/env python3
"""Find Malaysian security people on GitHub (stdlib only).

Searches GitHub user profiles by location + security keywords, then enriches
each hit with the profile's public bio, company, blog, followers and repo
count. Results are cached so re-runs do not burn API quota.

Usage:
  python malaysia_hackers.py
  python malaysia_hackers.py --out hackers.md --json hackers.json
  python malaysia_hackers.py --location Malaysia --keywords hacker,pentester
  python malaysia_hackers.py --no-enrich     # search only, no profile calls

GitHub unauthenticated limits: 10 search requests/min and 60 core requests/h
per IP. Set GITHUB_TOKEN to raise both (5000/h core, 30 search/min).
"""

import argparse
import html
import json
import os
import re
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0 Safari/537.36"
API = "https://api.github.com"
CACHE_PATH = os.path.join(tempfile.gettempdir(), "malaysia_hackers_cache.json")

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

LOCATIONS = [
    "Malaysia",
    "Kuala Lumpur",
    "Selangor",
    "Penang",
    "Johor",
    "Sabah",
    "Sarawak",
    "Cyberjaya",
    "Putrajaya",
    "Melaka",
    "Perak",
    "Pahang",
    "Negeri Sembilan",
    "Terengganu",
    "Kelantan",
    "Perlis",
    "Kedah",
    "Labuan",
]

KEYWORDS = [
    "hacker",
    '"bug bounty"',
    "bugbounty",
    "pentester",
    '"penetration tester"',
    '"penetration testing"',
    "penetration",
    "security",
    "security engineer",
    "hacking",
    "ethical hacker",
    "redteam",
    "bug hunter",
    "blockchain security",
    "capture the flag",
    "forensics",
    "malware analysis",
    "threat hunting",
    "soc analyst",
    '"security researcher"',
    '"security research"',
    '"red team"',
    '"red teamer"',
    '"offensive security"',
    "exploit",
    "malware",
    '"reverse engineering"',
    "osint",
    "ctf",
    "infosec",
    '"cyber security"',
    "cybersecurity",
    "appsec",
    '"web security"',
    '"smart contract"',
    '"threat intel"',
    '"vulnerability research"',
    "hackthebox",
    "tryhackme",
    "oscp",
    "portswigger",
    "burp",
    "cve",
    "siber",
    '"keselamatan siber"',
]


def api_get(url, token=None, timeout=25):
    headers = {"User-Agent": UA, "Accept": "application/vnd.github+json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        remaining = r.headers.get("X-RateLimit-Remaining")
        reset = r.headers.get("X-RateLimit-Reset")
        return json.loads(r.read().decode("utf-8", "replace")), remaining, reset


def _parse_count(text):
    """'1.8k' -> 1800, '747' -> 747, '' -> None."""
    text = (text or "").strip().lower().replace(",", "")
    if not text:
        return None
    try:
        if text.endswith("k"):
            return int(float(text[:-1]) * 1000)
        if text.endswith("m"):
            return int(float(text[:-1]) * 1000000)
        return int(float(text))
    except ValueError:
        return None


def scrape_profile(login):
    """Fallback when the core API is exhausted: parse the public profile page."""
    url = f"https://github.com/{login}"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            body = r.read(800000).decode("utf-8", "replace")
    except Exception:  # noqa: BLE001
        return {}
    bio = re.search(r'<div[^>]*class="[^"]*user-profile-bio[^"]*"[^>]*>(.*?)</div>', body, re.S)
    loc = re.search(r'<span class="p-label">(.*?)</span>', body, re.S)
    comp = re.search(r'<span class="p-org">(.*?)</span>', body, re.S)
    blog = re.search(r'<a rel="nofollow me" class="Link--primary wb-break-all" href="([^"]+)"', body)
    fol = re.search(r'tab=followers"[^>]*>.*?<span class="text-bold color-fg-default">(.*?)</span>\s*followers', body, re.S)
    rep = re.search(r'tab=repositories"[^>]*>.*?<span title="(.*?)"', body, re.S)
    clean = lambda m: html.unescape(re.sub(r"<[^>]+>", "", m.group(1))).strip() if m else ""
    return {
        "login": login,
        "name": "",
        "bio": clean(bio),
        "company": clean(comp),
        "location": clean(loc),
        "blog": blog.group(1).strip() if blog else "",
        "followers": _parse_count(fol.group(1)) if fol else None,
        "public_repos": _parse_count(rep.group(1)) if rep else None,
        "html_url": url,
        "source": "html",
    }


def load_cache():
    try:
        with open(CACHE_PATH, encoding="utf-8") as f:
            return json.load(f)
    except Exception:  # noqa: BLE001
        return {}


def save_cache(cache):
    try:
        with open(CACHE_PATH, "w", encoding="utf-8") as f:
            json.dump(cache, f)
    except Exception:  # noqa: BLE001
        pass


def search_users(query, per_page, token):
    url = f"{API}/search/users?q={urllib.parse.quote(query)}&per_page={per_page}&sort=followers&order=desc"
    for attempt in range(4):
        try:
            data, remaining, reset = api_get(url, token)
            return data.get("items", []), None
        except urllib.error.HTTPError as e:
            if e.code in (403, 429):
                reset = e.headers.get("X-RateLimit-Reset")
                wait = 60
                if reset:
                    wait = max(10, int(reset) - int(time.time()) + 2)
                wait = min(wait, 90)
                print(f"[~] search rate-limited, waiting {wait}s...", file=sys.stderr)
                time.sleep(wait)
                continue
            return [], f"HTTP {e.code}"
        except Exception as e:  # noqa: BLE001
            return [], f"{type(e).__name__}: {e}"
    return [], "rate-limited"


def enrich(login, cache, token, core_remaining):
    if login in cache:
        return cache[login], core_remaining
    if core_remaining is not None and core_remaining <= 1:
        info = scrape_profile(login)
        if info:
            cache[login] = info
        return info, core_remaining
    try:
        data, remaining, _reset = api_get(f"{API}/users/{urllib.parse.quote(login)}", token)
        info = {
            "login": data.get("login", login),
            "name": data.get("name") or "",
            "bio": data.get("bio") or "",
            "company": data.get("company") or "",
            "location": data.get("location") or "",
            "blog": data.get("blog") or "",
            "followers": data.get("followers"),
            "public_repos": data.get("public_repos"),
            "html_url": data.get("html_url", f"https://github.com/{login}"),
            "source": "api",
        }
        cache[login] = info
        try:
            core_remaining = int(remaining)
        except (TypeError, ValueError):
            core_remaining = None
        return info, core_remaining
    except urllib.error.HTTPError as e:
        if e.code in (403, 429):
            info = scrape_profile(login)
            if info:
                cache[login] = info
            return info, 0
        return {}, core_remaining
    except Exception:  # noqa: BLE001
        return {}, core_remaining


def build_search_url(query):
    return "https://github.com/search?q=" + urllib.parse.quote_plus(query) + "&type=users"


def main():
    ap = argparse.ArgumentParser(description="Find Malaysian security accounts on GitHub")
    ap.add_argument("--location", default="Malaysia", help="location: qualifier value (default: Malaysia)")
    ap.add_argument("--keywords", help="comma-separated keyword list, overrides the default set")
    ap.add_argument("--per-query", type=int, default=30)
    ap.add_argument("--max-profiles", type=int, default=50)
    ap.add_argument("--no-enrich", action="store_true")
    ap.add_argument("--out", help="markdown report path")
    ap.add_argument("--json", help="json output path")
    ap.add_argument("--search-delay", type=float, default=6.5)
    ap.add_argument("--refresh", action="store_true", help="ignore cached search results")
    args = ap.parse_args()

    token = os.environ.get("GITHUB_TOKEN")
    keywords = [k.strip() for k in args.keywords.split(",") if k.strip()] if args.keywords else KEYWORDS
    cache = load_cache()
    searches = cache.setdefault("__searches__", {})

    hits = {}  # login -> list of keyword labels
    query_urls = []
    errors = []
    for i, kw in enumerate(keywords):
        query = f"location:{args.location} {kw} type:user"
        query_urls.append((kw, query, build_search_url(query)))
        if not args.refresh and query in searches:
            logins = searches[query]
            print(f"[=] {kw}: {len(logins)} result(s) (cached)", file=sys.stderr)
            for login in logins:
                hits.setdefault(login, []).append(kw)
            continue
        items, err = search_users(query, args.per_query, token)
        if err:
            errors.append(f"{kw}: {err}")
            print(f"[!] {query} -> {err}", file=sys.stderr)
        else:
            print(f"[+] {kw}: {len(items)} result(s)", file=sys.stderr)
            logins = [it["login"] for it in items]
            searches[query] = logins
            save_cache(cache)
            for login in logins:
                hits.setdefault(login, []).append(kw)
        if i != len(keywords) - 1:
            time.sleep(args.search_delay)

    print(f"[*] {len(hits)} unique account(s) across {len(keywords)} queries", file=sys.stderr)

    profiles = {}
    if not args.no_enrich:
        core_remaining = None
        for idx, login in enumerate(hits):
            if idx >= args.max_profiles:
                break
            info, core_remaining = enrich(login, cache, token, core_remaining)
            if info:
                profiles[login] = info
            if idx and idx % 5 == 0:
                save_cache(cache)
        save_cache(cache)

    rows = []
    for login, kws in hits.items():
        info = profiles.get(login) or cache.get(login) or {"login": login, "bio": "", "location": "", "company": "", "blog": "", "followers": None, "public_repos": None, "html_url": f"https://github.com/{login}"}
        row = dict(info)
        row["matched"] = kws
        rows.append(row)

    def sort_key(r):
        f = r.get("followers")
        return (-(f if isinstance(f, int) else -1), r["login"].lower())

    rows.sort(key=sort_key)
    enriched = [r for r in rows if r.get("bio") or r.get("followers") is not None]
    enriched.sort(key=sort_key)

    lines = ["# Malaysian security accounts on GitHub", ""]
    lines.append(f"- Location filter: `location:{args.location}`")
    lines.append(f"- Keywords: {len(keywords)}")
    lines.append(f"- Unique accounts found: **{len(rows)}**")
    lines.append(f"- Profiles enriched: **{len(enriched)}**")
    lines.append(f"- Generated: {time.strftime('%Y-%m-%d %H:%M:%S')}")
    lines.append("")
    if errors:
        lines.append("Errors: " + "; ".join(errors))
        lines.append("")
    lines.append("## Enriched profiles (sorted by followers)")
    lines.append("")
    lines.append("| Login | Name | Bio | Location | Company | Followers | Repos | Matched keywords |")
    lines.append("|---|---|---|---|---|---|---|---|")
    for r in enriched:
        def cell(v):
            return str(v if v is not None else "").replace("|", "\\|").replace("\n", " ")[:160]

        lines.append(
            "| [{login}]({url}) | {name} | {bio} | {loc} | {comp} | {fol} | {rep} | {kw} |".format(
                login=r["login"],
                url=r.get("html_url") or f"https://github.com/{r['login']}",
                name=cell(r.get("name")),
                bio=cell(r.get("bio")),
                loc=cell(r.get("location")),
                comp=cell(r.get("company")),
                fol=cell(r.get("followers")),
                rep=cell(r.get("public_repos")),
                kw=cell(", ".join(r["matched"])),
            )
        )
    lines.append("")
    not_enriched = [r for r in rows if not (r.get("bio") or r.get("followers") is not None)]
    if not_enriched:
        lines.append("## Search hits not enriched (rate limit or --no-enrich)")
        lines.append("")
        lines.append(", ".join(r["login"] for r in not_enriched))
        lines.append("")
    lines.append("## Clickable GitHub searches")
    lines.append("")
    for kw, query, url in query_urls:
        lines.append(f"- [{kw}]({url}) — `{query}`")
    lines.append("")
    lines.append("## Related searches")
    lines.append("")
    lines.append("- Repos: `https://github.com/search?q=topic%3Abug-bounty+malaysia&type=repositories`")
    lines.append("- Repos: `https://github.com/search?q=topic%3Actf-writeups+malaysia&type=repositories`")
    lines.append("- Commits with `.com.my` emails: `https://github.com/search?q=%22%40com.my%22&type=commits`")
    lines.append("- Users in Kuala Lumpur: `https://github.com/search?q=location%3A%22Kuala+Lumpur%22+security+type%3Ausers`")
    report = "\n".join(lines)

    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            f.write(report)
        print(f"[+] markdown -> {args.out}", file=sys.stderr)
    if args.json:
        with open(args.json, "w", encoding="utf-8") as f:
            json.dump(rows, f, indent=2, ensure_ascii=False)
        print(f"[+] json -> {args.json}", file=sys.stderr)
    if not args.out and not args.json:
        print(report)

    print("\nTop 30:", file=sys.stderr)
    for r in rows[:30]:
        print(
            f"  {r['login']:<20} followers={str(r.get('followers') or '?'):<6} {r.get('location','')[:30]:<30} {(r.get('bio') or '')[:70]}",
            file=sys.stderr,
        )


if __name__ == "__main__":
    main()
