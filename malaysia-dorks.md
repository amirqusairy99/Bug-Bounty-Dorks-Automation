# Malaysia OSINT dork pack

Brave Search syntax throughout (matches the dork set in `js/dorks-target.js` and
`js/dorks-programs.js`): `site:`, `intitle:`, `inbody:`, `inpage:`,
`filetype:`, `lang:`, `loc:`, `-`, quotes, and uppercase `AND` / `OR` / `NOT`.

Brave's `site:` already includes subdomains, so `site:com.my` covers
everything under the commercial TLD.

## Scope starters

```
loc:my
site:my
site:com.my
site:net.my
site:org.my
site:gov.my
site:edu.my
loc:my lang:ms
loc:my lang:en
```

## Exposed config, secrets, backups

```
site:com.my filetype:env
site:com.my inbody:"DB_PASSWORD"
site:com.my inbody:"APP_KEY" inbody:"base64:"
site:com.my inbody:"AWS_ACCESS_KEY_ID"
site:com.my inbody:"AKIA" OR inbody:"AIza" OR inbody:"sk_live_" OR inbody:"ghp_"
site:com.my filetype:sql
site:com.my filetype:log inbody:"password"
site:com.my filetype:bak OR filetype:old OR filetype:backup
site:com.my inbody:"phpinfo()"
site:com.my inbody:"Index of /"
```

## Admin panels and login pages

```
site:com.my intitle:"Log Masuk"
site:com.my inbody:"Kata Laluan" inbody:"Log Masuk"
site:com.my intitle:"Admin Login"
site:com.my inbody:"/admin/login"
site:com.my intitle:"phpMyAdmin"
site:com.my intitle:"cPanel"
site:com.my intitle:"Plesk"
site:com.my intitle:"DirectAdmin"
```

## API surface and debug pages

```
site:com.my intitle:"Swagger UI"
site:com.my inbody:"swagger.json" OR inbody:"openapi.json"
site:com.my inbody:"/v2/api-docs"
site:com.my inbody:"Whitelabel Error Page"
site:com.my inbody:"SQLSTATE[HY000]"
site:com.my inbody:"Fatal error" OR inbody:"Uncaught Error"
site:com.my inbody:"/actuator/env"
site:com.my inbody:"Powered by Laravel"
site:com.my intitle:"GraphQL Playground"
```

## Malaysian local software terms

```
site:com.my inbody:"Perisian"
site:com.my inbody:"Sistem Pengurusan"
site:com.my inbody:"Aplikasi"
site:com.my inbody:"Log Masuk Pengguna"
site:com.my inbody:"Lupa Kata Laluan"
site:com.my inbody:"Hak Cipta Terpelihara"
site:com.my inbody:"Sdn. Bhd." inbody:"Perisian"
site:com.my inbody:"Sdn Bhd" inbody:"Software"
site:com.my inbody:"e-Invoice" inbody:"LHDN"
site:com.my inbody:"MyKad"
site:com.my inbody:"SSM"
site:com.my intitle:"Sistem" intitle:"Pengurusan"
```

## Government and education

```
site:gov.my filetype:env OR filetype:sql OR filetype:log
site:gov.my intitle:"Log Masuk"
site:gov.my inbody:"Kata Laluan"
site:gov.my inbody:"phpMyAdmin"
site:edu.my filetype:env
site:edu.my inbody:"Portal Pelajar"
site:edu.my intitle:"Log Masuk"
site:org.my inbody:"Derma" inbody:"Bayaran"
```

## CMS footprints

```
site:com.my inbody:"wp-json" inbody:"wp-content"
site:com.my intitle:"Just another WordPress site"
site:com.my inbody:"/wp-content/plugins/elementor"
site:com.my filetype:env inbody:"WP_"
site:com.my intitle:"Joomla"
```

## GitHub

```
https://github.com/search?q=location%3AMalaysia&type=users
https://github.com/search?q=%22%40com.my%22+%22DB_PASSWORD%22&type=code
https://github.com/search?q=filename%3A.env+%22.com.my%22&type=code
https://github.com/search?q=%22Sdn+Bhd%22+language%3APHP&type=repositories
https://github.com/search?q=%22kata+laluan%22&type=code
https://github.com/search?q=%22no_kp%22+%22poskod%22&type=code
https://grep.app/search?q=.com.my
```

```
gh search code '"@com.my" password'
gh search repos 'malaysia' --language=php --limit 100
gh search users 'location:Malaysia' --limit 100
```

## Shodan / Censys / FOFA

```
country:MY http.title:"Swagger UI"
country:MY http.title:"phpMyAdmin"
country:MY http.title:"Log Masuk"
country:MY http.component:"WordPress"
country:MY port:8080 http.title:"Dashboard"
country:MY ssl.cert.subject.C=MY
country:MY http.component:"Laravel"
```

```
location.country_code: "MY" and services.http.response.html_title: "Swagger UI"
location.country_code: "MY" and services.http.response.html_title: "phpMyAdmin"
```

```
country="MY" && title="phpMyAdmin"
country="MY" && body="DB_PASSWORD"
```

## Kali pipeline

```bash
sudo apt update
sudo apt install -y subfinder amass httpx-toolkit nuclei dnsx naabu ffuf gau theharvester
```

```bash
# 1. certificate transparency -> hostnames
curl -s "https://crt.sh/?q=%25.example.com.my&output=json" \
  | jq -r '.[].name_value' | tr '\n' '\n' | sort -u > crtsh.txt

# 2. subdomain discovery + resolve
subfinder -d example.com.my -all -recursive -silent -o subs.txt
cat subs.txt crtsh.txt | sort -u | dnsx -silent -a -resp | tee hosts.txt

# 3. live hosts + tech fingerprint
httpx -l hosts.txt -silent -title -tech-detect -status-code -web-server -o live.txt
cat live.txt

# 4. quick exposed-file / debug sweep
nuclei -l live.txt -silent -tags exposure,config,backup,debug \
  -severity info,low,medium,high,critical -o findings.txt
cat findings.txt

# 5. archived sensitive paths
gau example.com.my | grep -Ei '\.(env|sql|bak|log|zip|tar|gz)$'

# 6. directory brute force on a specific host
ffuf -u https://target.example.com.my/FUZZ \
  -w /usr/share/wordlists/dirb/common.txt -mc all -fs 0

# 7. emails / hosts from public sources
theHarvester -d example.com.my -b bing,duckduckgo,crtsh -l 500
```

Suggested `/etc/hosts`-free Brave scoping: pick a live host from `live.txt`
and run its domain in the local dork app (`http://127.0.0.1:8000/`) with the
Brave engine selected.
