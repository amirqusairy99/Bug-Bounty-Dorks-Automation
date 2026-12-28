# Malaysia OSINT report

## sql.com.my

- Hosts discovered: **84**
- Responding HTTP(S): **26**

| Host | IP | Status | Server | Title | Tech |
|---|---|---|---|---|---|
| api.e-leave.sql.com.my | 121.123.175.186 | 404 | - | - | - |
| api.sql.com.my | 175.138.66.10 | 200 | - | Welcome to nginx! | - |
| bi.sql.com.my | 121.123.175.186 | 200 | - | SQL Dashboard | - |
| cdn.sql.com.my | 175.138.66.10 | 200 | - | SQL Account HQ \| Best Accounting Software Malaysia \| Free Onsite Dem | WordPress, Elementor, WooCommerce, jQuery, Bootstrap, Google |
| connect.sql.com.my | 175.138.66.10 | 200 | - | SQL Connect | - |
| ddns.dev.sql.com.my | 52.221.120.33, 54.179.138.43 | 403 | - | - | - |
| docs.sql.com.my | 172.66.44.138, 172.66.47.118 | 200 | cloudflare | SQL Documentation | WordPress, Cloudflare |
| download.sql.com.my | 121.123.175.186 | 403 | - | - | - |
| drive.sql.com.my | 175.138.66.10 | 200 | - | SQL Drive | - |
| inquiry.sql.com.my | 121.123.175.186 | 200 | - | Landing Page \| E Stream MSC | WordPress, Elementor, WooCommerce, jQuery, Bootstrap, Google |
| koala.sql.com.my | 121.123.175.186 | 404 | - | - | - |
| mbb-dev.api.sql.com.my | 13.215.243.130 | 404 | - | - | - |
| mbb.api.sql.com.my | 54.255.47.13 | 404 | - | - | - |
| mobi-demo.sql.com.my | 175.138.66.10 | 200 | - | - | - |
| news.sql.com.my | 175.138.66.10 | 200 | - | - | - |
| newsletter.sql.com.my | 175.138.66.10 | 200 | - | listmonk - SQL Mailing list | WordPress |
| pay-mobi-demo.sql.com.my | 175.138.66.10 | 200 | - | - | - |
| private.sql.com.my | 121.123.175.186 | 200 | - | SQL Connect - Private | - |
| rhb.api.sql.com.my | 52.221.2.154 | 404 | - | - | - |
| sql.com.my | 121.123.175.186 | 200 | - | SQL Account HQ \| Best Accounting Software Malaysia \| Free Onsite Dem | WordPress, Elementor, WooCommerce, jQuery, Bootstrap, Google |
| sqlacc-dashboard.sql.com.my | 175.138.66.10 | 200 | - | SQL Dashboard | - |
| uat.rhb.api.sql.com.my | 3.0.111.92 | 401 | - | - | - |
| vision.sql.com.my | 121.123.175.186 | 200 | - | SQL Vision | - |
| wiki.sql.com.my | 175.138.66.10 | 200 | - | eStream Software | jQuery, Bootstrap |
| www.sql.com.my | 121.123.175.186 | 200 | - | SQL Account HQ \| Best Accounting Software Malaysia \| Free Onsite Dem | WordPress, Elementor, WooCommerce, jQuery, Bootstrap, Google |
| x-store.sql.com.my | 175.138.66.10 | 200 | - | X-Store | - |

No HTTP response: alpha.dev.sql.com.my, babel.sql.com.my, beta.connect.sql.com.my, beta.dev.sql.com.my, beta.sql.com.my, cdn.dev.sql.com.my, cloud.sql.com.my, connect2.sql.com.my, ctos.sql.com.my, demo.sql.com.my, dev.sql.com.my, download2.sql.com.my, e-leave.sql.com.my, gamma.dev.sql.com.my, git.dev.sql.com.my, gobi-backend.sql.com.my, guacd.sql.com.my, gw-hq.sql.com.my, id.dev.sql.com.my, issue.sql.com.my, lab.sql.com.my, lab2.sql.com.my, lan.sql.com.my, mail.sql.com.my, maintenance.sql.com.my, mobi.sql.com.my, nas.lan.sql.com.my, payroll.sql.com.my, pereocean.cloud.sql.com.my, pereocean.remote.sql.com.my, phone.sql.com.my, pocket.dev.sql.com.my, pocket.sql.com.my, private-cert.sql.com.my, private.connect.sql.com.my, rhb.dev.sql.com.my, s3.sql.com.my, s3.us-east-1.sql.com.my, storage.sql.com.my, test.sql.com.my ...

### Brave dorks

**Exposed config & secrets**

```
site:sql.com.my filetype:env
site:sql.com.my inbody:"DB_PASSWORD"
site:sql.com.my inbody:"APP_KEY" inbody:"base64:"
site:sql.com.my inbody:"AWS_ACCESS_KEY_ID"
site:sql.com.my inbody:"AKIA" OR inbody:"AIza" OR inbody:"sk_live_" OR inbody:"ghp_"
site:sql.com.my filetype:sql
site:sql.com.my filetype:log inbody:"password"
site:sql.com.my filetype:bak OR filetype:old OR filetype:backup
site:sql.com.my inbody:"phpinfo()"
site:sql.com.my intitle:"Index of /"
```

**Admin & login**

```
site:sql.com.my intitle:"Log Masuk"
site:sql.com.my inbody:"Kata Laluan" inbody:"Log Masuk"
site:sql.com.my intitle:"Admin Login"
site:sql.com.my inbody:"/admin/login"
site:sql.com.my intitle:"phpMyAdmin"
site:sql.com.my intitle:"cPanel"
```

**API & debug**

```
site:sql.com.my intitle:"Swagger UI"
site:sql.com.my inbody:"swagger.json" OR inbody:"openapi.json"
site:sql.com.my inbody:"/v2/api-docs"
site:sql.com.my inbody:"Whitelabel Error Page"
site:sql.com.my inbody:"SQLSTATE[HY000]"
site:sql.com.my inbody:"Fatal error" OR inbody:"Uncaught Error"
site:sql.com.my inbody:"/actuator/env"
site:sql.com.my intitle:"GraphQL Playground"
site:sql.com.my inbody:"Powered by Laravel"
```

**Malaysian software terms**

```
site:sql.com.my inbody:"Perisian"
site:sql.com.my inbody:"Sistem Pengurusan"
site:sql.com.my inbody:"Log Masuk Pengguna"
site:sql.com.my inbody:"Lupa Kata Laluan"
site:sql.com.my inbody:"Hak Cipta Terpelihara"
site:sql.com.my inbody:"Sdn. Bhd." inbody:"Perisian"
site:sql.com.my inbody:"Sdn Bhd" inbody:"Software"
site:sql.com.my inbody:"e-Invoice" inbody:"LHDN"
site:sql.com.my inbody:"MyKad"
site:sql.com.my inbody:"SSM"
```

**CMS footprints**

```
site:sql.com.my inbody:"wp-json" inbody:"wp-content"
site:sql.com.my intitle:"Just another WordPress site"
site:sql.com.my inbody:"/wp-content/plugins/elementor"
site:sql.com.my filetype:env inbody:"WP_"
site:sql.com.my intitle:"Joomla"
```

## sitec.com.my

- Hosts discovered: **5**
- Responding HTTP(S): **5**
- crt.sh error: `crt.sh: TimeoutError: The read operation timed out`

| Host | IP | Status | Server | Title | Tech |
|---|---|---|---|---|---|
| mail.sitec.com.my | 104.21.13.200, 172.67.157.83 | 200 | cloudflare | SITEC\|Selangor Information Technology & Ecommerce Council | WordPress, WooCommerce, jQuery, Cloudflare |
| seaec.sitec.com.my | 104.21.13.200, 172.67.157.83 | 200 | cloudflare | SITEC Southeast Asia E-Commerce Conference 2016 \| SEAEC | Cloudflare |
| sitec.com.my | 104.21.13.200, 172.67.157.83 | 200 | cloudflare | SITEC\|Selangor Information Technology & Ecommerce Council | WordPress, WooCommerce, jQuery, Cloudflare |
| startupconnect.sitec.com.my | 104.21.13.200, 172.67.157.83 | 200 | cloudflare | Startup Connect \| SITEC | Cloudflare |
| www.sitec.com.my | 104.21.13.200, 172.67.157.83 | 200 | cloudflare | SITEC\|Selangor Information Technology & Ecommerce Council | WordPress, WooCommerce, jQuery, Cloudflare |

### Brave dorks

**Exposed config & secrets**

```
site:sitec.com.my filetype:env
site:sitec.com.my inbody:"DB_PASSWORD"
site:sitec.com.my inbody:"APP_KEY" inbody:"base64:"
site:sitec.com.my inbody:"AWS_ACCESS_KEY_ID"
site:sitec.com.my inbody:"AKIA" OR inbody:"AIza" OR inbody:"sk_live_" OR inbody:"ghp_"
site:sitec.com.my filetype:sql
site:sitec.com.my filetype:log inbody:"password"
site:sitec.com.my filetype:bak OR filetype:old OR filetype:backup
site:sitec.com.my inbody:"phpinfo()"
site:sitec.com.my intitle:"Index of /"
```

**Admin & login**

```
site:sitec.com.my intitle:"Log Masuk"
site:sitec.com.my inbody:"Kata Laluan" inbody:"Log Masuk"
site:sitec.com.my intitle:"Admin Login"
site:sitec.com.my inbody:"/admin/login"
site:sitec.com.my intitle:"phpMyAdmin"
site:sitec.com.my intitle:"cPanel"
```

**API & debug**

```
site:sitec.com.my intitle:"Swagger UI"
site:sitec.com.my inbody:"swagger.json" OR inbody:"openapi.json"
site:sitec.com.my inbody:"/v2/api-docs"
site:sitec.com.my inbody:"Whitelabel Error Page"
site:sitec.com.my inbody:"SQLSTATE[HY000]"
site:sitec.com.my inbody:"Fatal error" OR inbody:"Uncaught Error"
site:sitec.com.my inbody:"/actuator/env"
site:sitec.com.my intitle:"GraphQL Playground"
site:sitec.com.my inbody:"Powered by Laravel"
```

**Malaysian software terms**

```
site:sitec.com.my inbody:"Perisian"
site:sitec.com.my inbody:"Sistem Pengurusan"
site:sitec.com.my inbody:"Log Masuk Pengguna"
site:sitec.com.my inbody:"Lupa Kata Laluan"
site:sitec.com.my inbody:"Hak Cipta Terpelihara"
site:sitec.com.my inbody:"Sdn. Bhd." inbody:"Perisian"
site:sitec.com.my inbody:"Sdn Bhd" inbody:"Software"
site:sitec.com.my inbody:"e-Invoice" inbody:"LHDN"
site:sitec.com.my inbody:"MyKad"
site:sitec.com.my inbody:"SSM"
```

**CMS footprints**

```
site:sitec.com.my inbody:"wp-json" inbody:"wp-content"
site:sitec.com.my intitle:"Just another WordPress site"
site:sitec.com.my inbody:"/wp-content/plugins/elementor"
site:sitec.com.my filetype:env inbody:"WP_"
site:sitec.com.my intitle:"Joomla"
```
