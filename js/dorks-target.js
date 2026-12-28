/* Target-mode dorks: scoped to a domain you are already testing.
 *
 * {site}   -> the site: token built from the scope checkboxes
 * {domain} -> the bare domain, for off-site dorks that search third-party
 *             hosts for mentions of the target rather than the target itself
 *
 * Operators are limited to the Brave Search documented set: site:, intitle:,
 * inbody:, inpage:, filetype:, quotes, - and OR. engines.js rewrites them for
 * the other engines.
 */

var TARGET_DORKS = [
  // recon & discovery
  { category: 'Recon & discovery', dork: '{site} -www -shop -share -blog -support' },
  { category: 'Recon & discovery', dork: '{site} login OR signin OR sso OR auth OR intitle:"log in" OR intitle:"sign in"' },
  { category: 'Recon & discovery', dork: '{site} dev OR test OR staging OR uat OR qa OR sandbox OR preprod OR demo' },
  { category: 'Recon & discovery', dork: '{site} admin OR administrator OR panel OR dashboard OR console' },
  { category: 'Recon & discovery', dork: '{site} api OR "/rest" OR "/v1" OR "/v2" OR "/v3" OR "/graphql"' },
  { category: 'Recon & discovery', dork: '{site} unsubscribe OR register OR feedback OR signup OR contact OR profile OR comment OR developer OR affiliate OR upload' },

  // API surface
  { category: 'API surface', dork: '{site} apidocs OR api-docs OR swagger OR api-explorer OR redoc OR openapi OR intitle:"Swagger UI"' },
  { category: 'API surface', dork: '{site} "swagger.json" OR "openapi.json" OR "/v2/api-docs" OR "/api-docs.json"' },
  { category: 'API surface', dork: '{site} "/graphql" OR "/graphiql" OR "/v1/graphql" OR intitle:"GraphQL Playground" OR intitle:"Apollo Studio"' },
  { category: 'API surface', dork: '{site} "/.well-known/openid-configuration" OR "/oauth/authorize" OR "/saml" OR "jwks.json"' },
  { category: 'API surface', dork: '{site} "/actuator" OR "/actuator/health" OR "/actuator/env" OR "/actuator/mappings" OR "/actuator/heapdump"' },

  // injection-prone parameters
  { category: 'Injection-prone params', dork: '{site} "q=" OR "s=" OR "search=" OR "query=" OR "keyword=" OR "lang=" "&"' },
  { category: 'Injection-prone params', dork: '{site} "id=" OR "pid=" OR "category=" OR "cat=" OR "action=" OR "sid=" OR "dir=" "&"' },
  { category: 'Injection-prone params', dork: '{site} "redirect=" OR "redir=" OR "return=" OR "returnUrl=" OR "continue=" OR "next=" OR "goto=" OR "rurl="' },
  { category: 'Injection-prone params', dork: '{site} http OR "url=" OR "path=" OR "dest=" OR "html=" OR "data=" OR "domain=" OR "callback="' },
  { category: 'Injection-prone params', dork: '{site} include OR dir OR "detail=" OR "file=" OR "folder=" OR "inc=" OR "locate=" OR "doc=" OR "path="' },
  { category: 'Injection-prone params', dork: '{site} cmd OR "exec=" OR "code=" OR "do=" OR "run=" OR "read=" OR "ping=" OR "shell="' },
  { category: 'Injection-prone params', dork: '{site} "email=" OR "phone=" OR "name=" OR "user=" OR "password=" OR "secret=" OR "token=" "&"' },
  { category: 'Injection-prone params', dork: '{site} "msg=" OR "success=" OR "display=" OR "gift=" OR "locale=" OR "errorMessage=" OR "aspxerrorpath="' },
  { category: 'Injection-prone params', dork: '{site} "&"' },

  // exposed files
  { category: 'Exposed files', dork: '{site} filetype:log OR filetype:txt OR filetype:conf OR filetype:cnf OR filetype:ini OR filetype:env OR filetype:sh OR filetype:bak OR filetype:backup OR filetype:swp OR filetype:old OR filetype:tmp' },
  { category: 'Exposed files', dork: '{site} filetype:json OR filetype:yaml OR filetype:yml OR filetype:xml OR filetype:config OR filetype:properties OR filetype:toml' },
  /* filetype: matches one extension, so a compound like .sql.gz has to be
     matched in the URL instead - filetype:sql.gz never returns anything. */
  { category: 'Exposed files', dork: '{site} filetype:sql OR filetype:sqlite OR filetype:db OR filetype:mdb OR filetype:dbf OR filetype:dump OR ".sql.gz"' },
  { category: 'Exposed files', dork: '{site} filetype:pem OR filetype:key OR filetype:crt OR filetype:p12 OR filetype:pfx OR filetype:jks OR filetype:ppk OR filetype:rdp' },
  { category: 'Exposed files', dork: '{site} ".env" OR wp-config OR "config.json" OR "settings.py" OR credentials OR ".npmrc"' },
  { category: 'Exposed files', dork: '{site} intitle:"index of" OR "/.git/" OR "/.svn/" OR ".DS_Store" OR "/.hg/" OR "/.bzr/"' },
  { category: 'Exposed files', dork: '{site} ".git-credentials" OR ".gitconfig" OR ".netrc" OR ".dockercfg" OR ".pypirc"' },
  { category: 'Exposed files', dork: '{site} "backup.zip" OR "backup.tar.gz" OR "web.zip" OR "site.zip" OR "public_html.zip" OR "www.zip"' },
  { category: 'Exposed files', dork: '{site} "dump.sql" OR "database.sql" OR "db.sql" OR "users.sql" OR "setup.sql" OR "backup.sql"' },
  { category: 'Exposed files', dork: '{site} filetype:orig OR filetype:save OR filetype:rej OR filetype:sav OR filetype:copy OR filetype:inc' },
  { category: 'Exposed files', dork: '{site} filetype:xls OR filetype:xlsx OR filetype:csv OR filetype:doc OR filetype:docx OR filetype:ppt OR filetype:pptx OR filetype:pdf inbody:confidential OR inbody:"internal use only" OR inbody:"do not distribute"' },
  { category: 'Exposed files', dork: '{site} filetype:php OR filetype:aspx OR filetype:asp OR filetype:jsp OR filetype:jspx OR filetype:do OR filetype:action' },

  // exposed services
  { category: 'Exposed services', dork: '{site} "/grafana" OR intitle:"Grafana" OR intitle:"Kibana" OR "/prometheus" OR intitle:"Prometheus Time Series"' },
  { category: 'Exposed services', dork: '{site} "/jenkins" OR intitle:"Dashboard [Jenkins]" OR Jenkinsfile OR ".gitlab-ci.yml" OR ".github/workflows" OR ".travis.yml"' },
  { category: 'Exposed services', dork: '{site} intitle:"Kubernetes Dashboard" OR "/api/v1/namespaces" OR "docker-compose.yml" OR "/v2/_catalog" OR kubeconfig' },
  { category: 'Exposed services', dork: '{site} "/jira" OR "/confluence" OR "/wiki/spaces" OR "/browse/" OR intitle:"System Dashboard - Jira"' },
  { category: 'Exposed services', dork: '{site} phpmyadmin OR "/adminer" OR "/pgadmin" OR intitle:"phpMyAdmin" OR intitle:"Adminer"' },
  { category: 'Exposed services', dork: '{site} "server-status" apache OR intitle:"Apache Status" OR "/server-info" OR "/nginx_status"' },
  { category: 'Exposed services', dork: '{site} intitle:"Welcome to nginx" OR intitle:"Apache2 Ubuntu Default Page" OR intitle:"IIS Windows Server" OR intitle:"Test Page for the HTTP Server"' },
  { category: 'Exposed services', dork: '{site} intitle:"Apache Tomcat" OR intitle:"GlassFish Server" OR intitle:"WAMPSERVER" OR intitle:"Domain Default page" OR intitle:"502 Proxy Error"' },
  /* Unauthenticated health and profiling endpoints leak build, config and
     sometimes heap data without looking like an admin panel. */
  { category: 'Exposed services', dork: '{site} "/metrics" OR "/healthz" OR "/readyz" OR "/livez" OR "/debug/pprof" OR "/status.json"' },
  { category: 'Exposed services', dork: '{site} awstats OR webalizer OR munin OR cacti OR "/stats" OR "/monitoring"' },
  { category: 'Exposed services', dork: '{site} "stack trace" OR "unhandled exception" OR "undefined index" OR "fatal error" OR intitle:"exception" OR "/error" OR "Warning: mysql_connect()"' },
  { category: 'Exposed services', dork: '{site} "sql syntax near" OR "syntax error has occurred" OR "incorrect syntax near" OR "You have an error in your SQL syntax" OR "ORA-01756"' },
  { category: 'Exposed services', dork: '{site} intitle:"phpinfo()" OR "phpinfo.php" OR "/info.php" OR "PHP Version" intitle:"phpinfo"' },
  { category: 'Exposed services', dork: '{site} inbody:"choose file" OR inbody:"select file" OR inbody:"upload PDF" OR "/upload" OR "/fileupload"' },

  // secrets
  { category: 'Secrets & tokens', dork: '{site} filetype:js inbody:"api_key" OR inbody:"apikey" OR inbody:"secret_key" OR inbody:"access_token" OR inbody:"client_secret"' },
  { category: 'Secrets & tokens', dork: '{site} inbody:"AKIA" OR inbody:"AIza" OR inbody:"sk_live_" OR inbody:"xoxb-" OR inbody:"xoxp-" OR inbody:"SG." OR inbody:"ghp_"' },
  { category: 'Secrets & tokens', dork: '{site} inbody:"sk-ant-" OR inbody:"sk-proj-" OR inbody:"glpat-" OR inbody:"npm_" OR inbody:"dop_v1_" OR inbody:"shpat_"' },
  { category: 'Secrets & tokens', dork: '{site} inbody:"BEGIN RSA PRIVATE KEY" OR inbody:"BEGIN OPENSSH PRIVATE KEY" OR inbody:"BEGIN PGP PRIVATE KEY"' },
  { category: 'Secrets & tokens', dork: '{site} confidential OR "employee only" OR proprietary OR "top secret" OR classified OR "trade secret" OR internal OR private filetype:log' },
  { category: 'Secrets & tokens', dork: '{site} "password" OR "credential" OR "username" OR "confidential" OR "employee only" filetype:log' },

  /* credentials by variable
   * Token prefixes above catch a leaked value; these catch the variable that
   * holds it. Config files often name the secret without exposing its format.
   * filetype: is a global filter, so one operator covers every alternative.
   */
  { category: 'Credentials by name', dork: '{site} filetype:env "AWS_SECRET_ACCESS_KEY" OR "AWS_ACCESS_KEY_ID" OR "AWS_SESSION_TOKEN"' },
  { category: 'Credentials by name', dork: '{site} filetype:env "GOOGLE_APPLICATION_CREDENTIALS" OR "AZURE_CLIENT_SECRET" OR "DIGITALOCEAN_TOKEN" OR "HEROKU_API_KEY"' },
  { category: 'Credentials by name', dork: '{site} filetype:env "DB_PASSWORD" OR "DATABASE_URL" OR "REDIS_URL" OR "MONGO_URI" OR "POSTGRES_PASSWORD"' },
  { category: 'Credentials by name', dork: '{site} filetype:env "STRIPE_SECRET_KEY" OR "TWILIO_AUTH_TOKEN" OR "SENDGRID_API_KEY" OR "MAILGUN_API_KEY"' },
  { category: 'Credentials by name', dork: '{site} filetype:env "SLACK_TOKEN" OR "SLACK_WEBHOOK" OR "DISCORD_BOT_TOKEN" OR "TELEGRAM_BOT_TOKEN"' },
  { category: 'Credentials by name', dork: '{site} filetype:env "OPENAI_API_KEY" OR "ANTHROPIC_API_KEY" OR "COHERE_API_KEY" OR "HUGGINGFACE_TOKEN"' },
  { category: 'Credentials by name', dork: '{site} filetype:env "CIRCLE_TOKEN" OR "TRAVIS_TOKEN" OR "NPM_TOKEN" OR "GH_TOKEN" OR "GITLAB_TOKEN"' },
  /* Build-time prefixes are inlined into client bundles, so a secret placed
     behind one is public the moment the site ships. */
  { category: 'Credentials by name', dork: '{site} filetype:env "NEXT_PUBLIC_" OR "REACT_APP_" OR "VITE_" OR "VUE_APP_" OR "EXPO_PUBLIC_"' },
  { category: 'Credentials by name', dork: '{site} filetype:json "private_key" "client_email" OR "service_account" OR "serviceAccountKey"' },
  { category: 'Credentials by name', dork: '{site} filetype:json "firebase" "apiKey" OR "firebase" "private_key" OR "firebaseConfig"' },

  // off-site leaks
  { category: 'Off-site exposure', dork: 'site:s3.amazonaws.com OR site:storage.googleapis.com OR site:blob.core.windows.net OR site:digitaloceanspaces.com "{domain}"' },
  { category: 'Off-site exposure', dork: 'site:r2.dev OR site:sharepoint.com OR site:onedrive.live.com OR site:box.com OR site:wetransfer.com "{domain}"' },
  { category: 'Off-site exposure', dork: 'site:firebaseio.com OR site:firebaseapp.com OR site:firebasestorage.googleapis.com "{domain}"' },
  { category: 'Off-site exposure', dork: 'site:pastebin.com OR site:ghostbin.co OR site:controlc.com OR site:justpaste.it OR site:rentry.co "{domain}"' },
  { category: 'Off-site exposure', dork: 'site:jsfiddle.net OR site:codepen.io OR site:codebeautify.org OR site:replit.com OR site:codesandbox.io "{domain}"' },
  { category: 'Off-site exposure', dork: 'site:github.com OR site:gitlab.com OR site:bitbucket.org OR site:raw.githubusercontent.com "{domain}"' },
  { category: 'Off-site exposure', dork: 'site:docs.google.com OR site:drive.google.com OR site:dropbox.com OR site:groups.google.com "{domain}"' },
  { category: 'Off-site exposure', dork: 'site:trello.com OR site:notion.site OR site:airtable.com OR site:coda.io "{domain}"' },
  { category: 'Off-site exposure', dork: 'site:documenter.getpostman.com OR site:postman.com OR site:swaggerhub.com OR site:readme.io "{domain}"' },
  { category: 'Off-site exposure', dork: 'site:jfrog.io OR site:hub.docker.com OR site:npmjs.com OR site:pypi.org "{domain}"' },
  { category: 'Off-site exposure', dork: 'site:openbugbounty.org OR site:hackerone.com/reports OR site:bugcrowd.com/disclosures "{domain}"' },
  { category: 'Off-site exposure', dork: 'site:linkedin.com/in OR site:twitter.com OR site:reddit.com OR site:stackoverflow.com "{domain}"' },
  { category: 'Off-site exposure', dork: 'site:huggingface.co OR site:kaggle.com OR site:colab.research.google.com OR site:wandb.ai "{domain}"' },

  // CMS & platforms
  { category: 'CMS & platforms', dork: '{site} "/wp-admin/admin-ajax.php" OR "/wp-content/uploads" OR "/wp-json/wp/v2/users" OR "wp-config.php.bak"' },
  { category: 'CMS & platforms', dork: '{site} "Powered by Drupal" inbody:Drupal OR "/user/login" OR "/node/add" OR "/admin/config"' },
  { category: 'CMS & platforms', dork: '{site} "/administrator/index.php" OR inbody:"Joomla!" OR "/index.php?option=com_"' },
  { category: 'CMS & platforms', dork: '{site} "/content/dam" OR "/jcr:content" OR "/crx/de" OR "/bin/wcm" OR "/etc/clientlibs" OR "/content/usergenerated"' },
  { category: 'CMS & platforms', dork: '{site} "/sitecore" OR "/umbraco" OR "/typo3" OR "/magento_version" OR "/ghost/api"' },
  { category: 'CMS & platforms', dork: '{site} "/_next/static" OR "/__nuxt" OR "/.well-known/vercel" OR inbody:"Powered by Shopify"' }
];

// {d} is replaced with the bare domain, already URI-encoded.
var RECON = [
  { name: 'crt.sh',         url: 'https://crt.sh/?q=%25.{d}' },
  { name: 'Shodan',         url: 'https://www.shodan.io/search?query=hostname%3A{d}' },
  { name: 'Censys',         url: 'https://search.censys.io/search?resource=hosts&q={d}' },
  { name: 'urlscan.io',     url: 'https://urlscan.io/domain/{d}' },
  { name: 'Wayback',        url: 'https://web.archive.org/web/*/{d}/*' },
  { name: 'VirusTotal',     url: 'https://www.virustotal.com/gui/domain/{d}/relations' },
  { name: 'SecurityTrails', url: 'https://securitytrails.com/domain/{d}/dns' },
  { name: 'AlienVault OTX', url: 'https://otx.alienvault.com/indicator/domain/{d}' },
  { name: 'GitHub Code',    url: 'https://github.com/search?type=code&q=%22{d}%22' },
  { name: 'grep.app',       url: 'https://grep.app/search?q={d}' },
  { name: 'Netlas',         url: 'https://app.netlas.io/domains/?q=domain%3A*.{d}' },
  { name: 'DNSDumpster',    url: 'https://dnsdumpster.com/?target={d}' },
  { name: 'ViewDNS',        url: 'https://viewdns.info/reverseip/?host={d}&t=1' },
  /* The Wayback CDX API was here, but collapse=urlkey on a wildcard query
     never returns - and the Wayback pivot above already covers that ground. */
  { name: 'RapidDNS',       url: 'https://rapiddns.io/subdomain/{d}' },
  { name: 'HackerTarget',   url: 'https://api.hackertarget.com/hostsearch/?q={d}' }
];
