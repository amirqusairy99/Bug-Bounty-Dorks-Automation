#!/usr/bin/env python3
"""Malaysian live-web OSINT helper (stdlib only, zero dependencies).

Usage:
  python malaysia_osint.py sql.com.my
  python malaysia_osint.py sql.com.my autocount.com.my --out report.md
  python malaysia_osint.py --malaysia-dorks

What it does for each domain:
  1. Pulls subdomains from certificate transparency (crt.sh).
  2. Resolves every host to IPv4.
  3. Probes HTTP(S): status, redirect target, server, title, tech fingerprints.
  4. Emits Brave-Search-syntax dorks scoped to the domain (the same operator
     set used by js/dorks-target.js: site:, intitle:, inbody:, inpage:,
     filetype:, lang:, loc:, quotes, -, AND/OR/NOT).
  5. Writes a Markdown report (--out) and a JSON dump (--json).

Only GET requests, no brute force, no fuzzing. Keep it polite.
"""

import argparse
import html
import json
import re
import socket
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36"

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

# ---------------------------------------------------------------------------
# Brave-compatible dork templates. {d} = domain or host.
# ---------------------------------------------------------------------------
DORK_TEMPLATES = [
    ("Exposed config & secrets", "{d} filetype:env"),
    ("Exposed config & secrets", '{d} inbody:"DB_PASSWORD"'),
    ("Exposed config & secrets", '{d} inbody:"APP_KEY" inbody:"base64:"'),
    ("Exposed config & secrets", '{d} inbody:"AWS_ACCESS_KEY_ID"'),
    ("Exposed config & secrets", '{d} inbody:"AKIA" OR inbody:"AIza" OR inbody:"sk_live_" OR inbody:"ghp_"'),
    ("Exposed config & secrets", "{d} filetype:sql"),
    ("Exposed config & secrets", '{d} filetype:log inbody:"password"'),
    ("Exposed config & secrets", "{d} filetype:bak OR filetype:old OR filetype:backup"),
    ("Exposed config & secrets", '{d} inbody:"phpinfo()"'),
    ("Exposed config & secrets", '{d} intitle:"Index of /"'),
    ("Admin & login", '{d} intitle:"Log Masuk"'),
    ("Admin & login", '{d} inbody:"Kata Laluan" inbody:"Log Masuk"'),
    ("Admin & login", '{d} intitle:"Admin Login"'),
    ("Admin & login", '{d} inbody:"/admin/login"'),
    ("Admin & login", '{d} intitle:"phpMyAdmin"'),
    ("Admin & login", '{d} intitle:"cPanel"'),
    ("API & debug", '{d} intitle:"Swagger UI"'),
    ("API & debug", '{d} inbody:"swagger.json" OR inbody:"openapi.json"'),
    ("API & debug", '{d} inbody:"/v2/api-docs"'),
    ("API & debug", '{d} inbody:"Whitelabel Error Page"'),
    ("API & debug", '{d} inbody:"SQLSTATE[HY000]"'),
    ("API & debug", '{d} inbody:"Fatal error" OR inbody:"Uncaught Error"'),
    ("API & debug", '{d} inbody:"/actuator/env"'),
    ("API & debug", '{d} intitle:"GraphQL Playground"'),
    ("API & debug", '{d} inbody:"Powered by Laravel"'),
    ("Malaysian software terms", '{d} inbody:"Perisian"'),
    ("Malaysian software terms", '{d} inbody:"Sistem Pengurusan"'),
    ("Malaysian software terms", '{d} inbody:"Log Masuk Pengguna"'),
    ("Malaysian software terms", '{d} inbody:"Lupa Kata Laluan"'),
    ("Malaysian software terms", '{d} inbody:"Hak Cipta Terpelihara"'),
    ("Malaysian software terms", '{d} inbody:"Sdn. Bhd." inbody:"Perisian"'),
    ("Malaysian software terms", '{d} inbody:"Sdn Bhd" inbody:"Software"'),
    ("Malaysian software terms", '{d} inbody:"e-Invoice" inbody:"LHDN"'),
    ("Malaysian software terms", '{d} inbody:"MyKad"'),
    ("Malaysian software terms", '{d} inbody:"SSM"'),
    ("CMS footprints", '{d} inbody:"wp-json" inbody:"wp-content"'),
    ("CMS footprints", '{d} intitle:"Just another WordPress site"'),
    ("CMS footprints", '{d} inbody:"/wp-content/plugins/elementor"'),
    ("CMS footprints", "{d} filetype:env inbody:\"WP_\""),
    ("CMS footprints", '{d} intitle:"Joomla"'),
]

MALAYSIA_WIDE_DORKS = [
    "loc:my",
    "site:com.my",
    "site:net.my",
    "site:org.my",
    "site:gov.my",
    "site:edu.my",
    "loc:my lang:ms",
    "loc:my lang:en",
    "site:com.my filetype:env",
    'site:com.my inbody:"DB_PASSWORD"',
    'site:com.my inbody:"AKIA" OR inbody:"AIza" OR inbody:"sk_live_" OR inbody:"ghp_"',
    "site:com.my filetype:sql",
    "site:com.my filetype:log inbody:\"password\"",
    "site:com.my filetype:bak OR filetype:old OR filetype:backup",
    'site:com.my intitle:"Log Masuk"',
    'site:com.my inbody:"Kata Laluan" inbody:"Log Masuk"',
    'site:com.my intitle:"Swagger UI"',
    'site:com.my inbody:"swagger.json" OR inbody:"openapi.json"',
    'site:com.my inbody:"Whitelabel Error Page"',
    'site:com.my inbody:"SQLSTATE[HY000]"',
    'site:com.my inbody:"/actuator/env"',
    'site:com.my inbody:"Perisian"',
    'site:com.my inbody:"Sistem Pengurusan"',
    'site:com.my inbody:"e-Invoice" inbody:"LHDN"',
    'site:com.my inbody:"MyKad"',
    'site:com.my inbody:"wp-json" inbody:"wp-content"',
    "site:gov.my filetype:env OR filetype:sql OR filetype:log",
    'site:gov.my intitle:"Log Masuk"',
    "site:edu.my filetype:env",
    'site:edu.my inbody:"Portal Pelajar"',
    'site:org.my inbody:"Derma" inbody:"Bayaran"',
]

TECH_SIGNS = [
    ("WordPress", r"wp-content|wp-includes|wp-json"),
    ("Elementor", r"elementor"),
    ("WooCommerce", r"woocommerce"),
    ("Laravel", r"laravel"),
    ("Swagger UI", r"swagger-ui|Swagger UI"),
    ("phpMyAdmin", r"phpMyAdmin"),
    ("Joomla", r"joomla"),
    ("Drupal", r"drupal"),
    ("jQuery", r"jquery"),
    ("Bootstrap", r"bootstrap"),
    ("React", r"react"),
    ("Next.js", r"__next"),
    ("Cloudflare", r"cloudflare"),
    ("Google Analytics", r"googletagmanager|google-analytics"),
]

MALAYSIA_TLDS = (".my", ".com.my", ".net.my", ".org.my", ".gov.my", ".edu.my")


def normalise(domain: str) -> str:
    domain = domain.strip().lower()
    for scheme in ("https://", "http://"):
        if domain.startswith(scheme):
            domain = domain[len(scheme):]
    domain = domain.split("/")[0].split(":")[0].strip(".")
    return domain


def _get_text(url: str, timeout: int):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    ctx = ssl.create_default_context()
    with urllib.request.urlopen(req, timeout=timeout, context=ctx) as r:
        return r.read().decode("utf-8", "replace")


def _clean_names(raw_names, domain):
    names = set()
    for name in raw_names:
        name = str(name).strip().lower().lstrip("*.").strip(".")
        if name.endswith(domain) and name != domain:
            names.add(name)
    return names


def crtsh_subdomains(domain: str, timeout: int):
    url = "https://crt.sh/?q=" + urllib.parse.quote("%." + domain) + "&output=json"
    data = json.loads(_get_text(url, timeout))
    raw = []
    for item in data:
        raw.extend(str(item.get("name_value", "")).splitlines())
    return _clean_names(raw, domain)


def certspotter_subdomains(domain: str, timeout: int):
    url = (
        "https://api.certspotter.com/v1/issuances?domain="
        + urllib.parse.quote(domain)
        + "&include_subdomains=true&expand=dns_names"
    )
    data = json.loads(_get_text(url, timeout))
    raw = []
    for item in data:
        raw.extend(item.get("dns_names", []))
    return _clean_names(raw, domain)


def hackertarget_subdomains(domain: str, timeout: int):
    text = _get_text("https://api.hackertarget.com/hostsearch/?q=" + urllib.parse.quote(domain), timeout)
    if "API count exceeded" in text or text.startswith("error"):
        raise RuntimeError(text.strip()[:120])
    raw = [line.split(",")[0] for line in text.splitlines() if "," in line]
    return _clean_names(raw, domain)


def discover_subdomains(domain: str, timeout: int):
    """Merge certificate transparency / passive DNS sources. Returns (names, errors)."""
    names = set()
    errors = {}
    for label, fn in (
        ("crt.sh", crtsh_subdomains),
        ("certspotter", certspotter_subdomains),
        ("hackertarget", hackertarget_subdomains),
    ):
        try:
            names |= fn(domain, timeout)
        except Exception as e:  # noqa: BLE001
            errors[label] = f"{type(e).__name__}: {e}"[:160]
    return sorted(names), errors


def resolve(host: str):
    try:
        infos = socket.getaddrinfo(host, None, socket.AF_INET)
        return sorted({i[4][0] for i in infos})
    except Exception:  # noqa: BLE001
        return []


def probe(host: str, timeout: int):
    """GET https://host then http://host; return dict with fingerprint data."""
    out = {
        "host": host,
        "ips": resolve(host),
        "url": "",
        "status": None,
        "title": "",
        "server": "",
        "powered_by": "",
        "generator": "",
        "tech": [],
        "tls_verified": None,
        "error": "",
    }
    if not out["ips"]:
        out["error"] = "NXDOMAIN"
        return out

    last_err = ""
    for scheme in ("https", "http"):
        url = f"{scheme}://{host}/"
        for verify in (True, False):
            if scheme == "http" and verify is False:
                continue
            try:
                ctx = ssl.create_default_context() if verify else ssl._create_unverified_context()
                req = urllib.request.Request(url, headers={"User-Agent": UA})
                with urllib.request.urlopen(req, timeout=timeout, context=ctx) as r:
                    raw = r.read(262144)
                    body = raw.decode("utf-8", "replace")
                    out["url"] = r.geturl()
                    out["status"] = r.status
                    out["server"] = r.headers.get("Server", "")
                    out["powered_by"] = r.headers.get("X-Powered-By", "")
                    out["tls_verified"] = verify if scheme == "https" else None
                    m = re.search(r"<title[^>]*>(.*?)</title>", body, re.I | re.S)
                    if m:
                        out["title"] = re.sub(r"\s+", " ", html.unescape(m.group(1))).strip()[:120]
                    g = re.search(
                        r'<meta[^>]+name=["\']generator["\'][^>]+content=["\']([^"\']+)["\']',
                        body,
                        re.I,
                    )
                    if g:
                        out["generator"] = g.group(1).strip()
                    low = body.lower()
                    out["tech"] = [name for name, pat in TECH_SIGNS if re.search(pat, low)]
                    return out
            except urllib.error.HTTPError as e:
                out["url"] = url
                out["status"] = e.code
                out["error"] = f"HTTP {e.code}"
                return out
            except ssl.SSLError as e:
                last_err = f"TLS: {e}"
                continue
            except Exception as e:  # noqa: BLE001
                last_err = f"{type(e).__name__}: {e}"
                break
    out["error"] = last_err
    return out


def build_dorks(domain: str):
    sections = {}
    for group, tmpl in DORK_TEMPLATES:
        sections.setdefault(group, []).append(tmpl.format(d=f"site:{domain}"))
    return sections


def is_malaysian(domain: str) -> bool:
    return domain.endswith(MALAYSIA_TLDS)


def render_report(domains, results_by_domain, crt_errors, dorks_by_domain):
    lines = ["# Malaysia OSINT report", ""]
    for d in domains:
        res = results_by_domain.get(d, [])
        lines.append(f"## {d}")
        lines.append("")
        if not is_malaysian(d):
            lines.append("- _Not a `.my` domain - Malaysian TLD check failed._")
        hosts = sorted(res, key=lambda x: x["host"])
        alive = [r for r in hosts if r["status"]]
        lines.append(f"- Hosts discovered: **{len(hosts)}**")
        lines.append(f"- Responding HTTP(S): **{len(alive)}**")
        if crt_errors.get(d):
            lines.append(f"- crt.sh error: `{crt_errors[d]}`")
        lines.append("")
        if alive:
            lines.append("| Host | IP | Status | Server | Title | Tech |")
            lines.append("|---|---|---|---|---|---|")
            for r in alive:
                ip = ", ".join(r["ips"][:2])
                title = r["title"].replace("|", "\\|")[:70]
                tech = ", ".join(r["tech"])[:60]
                lines.append(
                    f"| {r['host']} | {ip} | {r['status']} | {r['server'] or '-'} | {title or '-'} | {tech or '-'} |"
                )
            lines.append("")
        dead = [r for r in hosts if not r["status"]]
        if dead:
            lines.append("No HTTP response: " + ", ".join(r["host"] for r in dead[:40]) + (" ..." if len(dead) > 40 else ""))
            lines.append("")
        lines.append("### Brave dorks")
        lines.append("")
        for group, dorks in dorks_by_domain[d].items():
            lines.append(f"**{group}**")
            lines.append("")
            lines.append("```")
            lines.extend(dorks)
            lines.append("```")
            lines.append("")
    return "\n".join(lines)


def main():
    ap = argparse.ArgumentParser(description="Malaysian live-web OSINT + Brave dork generator")
    ap.add_argument("domains", nargs="*", help="domain(s), e.g. sql.com.my")
    ap.add_argument("--out", help="write markdown report to this path")
    ap.add_argument("--json", help="write raw JSON to this path")
    ap.add_argument("--threads", type=int, default=12)
    ap.add_argument("--timeout", type=int, default=12)
    ap.add_argument("--no-crt", action="store_true", help="skip crt.sh subdomain lookup")
    ap.add_argument("--malaysia-dorks", action="store_true", help="print Malaysia-wide Brave dorks and exit")
    ap.add_argument("--import-hosts", help="file with extra hostnames (one per line)")
    args = ap.parse_args()

    if args.malaysia_dorks:
        print("\n".join(MALAYSIA_WIDE_DORKS))
        return

    if not args.domains:
        ap.error("give at least one domain (or --malaysia-dorks)")

    domains = []
    for d in args.domains:
        n = normalise(d)
        if n and n not in domains:
            domains.append(n)

    results_by_domain = {}
    crt_errors = {}
    dorks_by_domain = {}
    extra_hosts = []
    if args.import_hosts:
        with open(args.import_hosts, encoding="utf-8") as f:
            extra_hosts = [normalise(x) for x in f if x.strip()]

    for domain in domains:
        hosts = set(extra_hosts)
        if not args.no_crt:
            subs, errors = discover_subdomains(domain, args.timeout)
            hosts.update(subs)
            if errors:
                crt_errors[domain] = "; ".join(f"{k}: {v}" for k, v in errors.items())
                print(f"[!] some passive DNS sources failed for {domain}: {crt_errors[domain]}", file=sys.stderr)
        hosts.add(domain)
        # keep only hosts that belong to the domain
        hosts = sorted(h for h in hosts if h == domain or h.endswith("." + domain))
        print(f"[*] {domain}: {len(hosts)} host(s), probing with {args.threads} threads...", file=sys.stderr)

        with ThreadPoolExecutor(max_workers=max(1, args.threads)) as ex:
            results = list(ex.map(lambda h: probe(h, args.timeout), hosts))
        results_by_domain[domain] = results
        dorks_by_domain[domain] = build_dorks(domain)

        for r in sorted(results, key=lambda x: x["host"]):
            if r["status"]:
                print(f"{r['status']:>3}  {r['host']:<45} {r['server']:<14} {r['title'][:60]}")

    report = render_report(domains, results_by_domain, crt_errors, dorks_by_domain)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            f.write(report)
        print(f"[+] markdown report -> {args.out}", file=sys.stderr)
    if args.json:
        with open(args.json, "w", encoding="utf-8") as f:
            json.dump(results_by_domain, f, indent=2, ensure_ascii=False)
        print(f"[+] json -> {args.json}", file=sys.stderr)
    if not args.out and not args.json:
        print("\n" + "-" * 70)
        print(report)


if __name__ == "__main__":
    main()
