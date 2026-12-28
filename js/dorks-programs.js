/* Program-mode dorks: find organisations running a disclosure programme.
 *
 * {scope} -> `site:*.<tld>` when a region is chosen, otherwise nothing.
 *            Whitespace is collapsed afterwards so both forms stay valid.
 *
 * Operators are limited to the Brave Search documented set: site:, intitle:,
 * inbody:, inpage:, filetype:, quotes, - and OR. engines.js rewrites them for
 * the other engines.
 */

var PROGRAM_DORKS = [
  // disclosure policy pages
  { category: 'Disclosure pages', dork: '{scope} "/responsible-disclosure" inbody:reward' },
  { category: 'Disclosure pages', dork: '{scope} "/vulnerability-disclosure-policy"' },
  { category: 'Disclosure pages', dork: '{scope} intitle:"Responsible Disclosure" OR intitle:"Vulnerability Disclosure"' },
  { category: 'Disclosure pages', dork: '{scope} inbody:"If you believe you have found a security vulnerability"' },
  { category: 'Disclosure pages', dork: '{scope} "/report-a-vulnerability" OR "/reporting-security-issues"' },
  { category: 'Disclosure pages', dork: '{scope} "/security" inbody:"report a vulnerability" inbody:contact' },
  { category: 'Disclosure pages', dork: '{scope} inbody:"we take security very seriously" inbody:report' },
  { category: 'Disclosure pages', dork: '{scope} inbody:"coordinated vulnerability disclosure"' },
  { category: 'Disclosure pages', dork: '{scope} "/security/report-issue" OR "/vulnerability-report" OR "/report-security-issue"' },

  // security.txt (RFC 9116)
  { category: 'security.txt', dork: '{scope} "/.well-known/security.txt" inbody:"Contact:"' },
  { category: 'security.txt', dork: '{scope} "/.well-known/security.txt" inbody:bounty' },
  { category: 'security.txt', dork: '{scope} "/.well-known/security.txt" inbody:"Policy:" inbody:"Expires:"' },
  { category: 'security.txt', dork: '{scope} "/.well-known/security.txt" inbody:"Acknowledgments:"' },
  { category: 'security.txt', dork: '{scope} "/.well-known/security.txt" inbody:"Encryption:" OR inbody:"Hiring:"' },
  { category: 'security.txt', dork: '{scope} "security.txt" inbody:"Contact:" -site:github.com -site:wikipedia.org' },

  // platform fingerprints
  { category: 'Platform fingerprints', dork: '{scope} inbody:"powered by HackerOne" -site:hackerone.com' },
  { category: 'Platform fingerprints', dork: '{scope} inbody:"powered by Bugcrowd" -site:bugcrowd.com' },
  { category: 'Platform fingerprints', dork: '{scope} inbody:"powered by Intigriti" -site:intigriti.com' },
  { category: 'Platform fingerprints', dork: '{scope} inbody:"powered by YesWeHack" -site:yeswehack.com' },
  { category: 'Platform fingerprints', dork: '{scope} inbody:"powered by Synack" OR inbody:"powered by Federacy"' },
  { category: 'Platform fingerprints', dork: '{scope} inbody:"powered by HackenProof" OR inbody:"powered by Immunefi"' },
  { category: 'Platform fingerprints', dork: '{scope} inbody:"powered by Zerocopter" OR inbody:"zerocopter.com" -site:zerocopter.com' },
  { category: 'Platform fingerprints', dork: '{scope} inbody:"GoBugFree" OR inbody:"gobugfree.com" -site:gobugfree.com' },
  { category: 'Platform fingerprints', dork: '{scope} inbody:"Bug Bounty Switzerland" OR inbody:"bugbounty.ch" -site:bugbounty.ch' },
  { category: 'Platform fingerprints', dork: '{scope} inbody:"powered by Secuna" OR inbody:"secuna.io" -site:secuna.io' },
  { category: 'Platform fingerprints', dork: '{scope} inbody:"disclose.io" "/security"' },
  { category: 'Platform fingerprints', dork: '{scope} "/hackerone.yml" -site:hackerone.com' },
  { category: 'Platform fingerprints', dork: '{scope} "/bug-bounty.json" OR "/vdp.json" OR "/.well-known/disclose.json"' },
  { category: 'Platform fingerprints', dork: '{scope} inbody:"managed by huntr.dev" OR inbody:"huntr.com/bounties"' },

  // reward language
  { category: 'Reward language', dork: '{scope} inbody:"eligible for a reward" "/security"' },
  { category: 'Reward language', dork: '{scope} inbody:"hall of fame" inbody:"responsible disclosure"' },
  { category: 'Reward language', dork: '{scope} inbody:"we offer a bounty" OR inbody:"we run a bug bounty program"' },
  { category: 'Reward language', dork: '{scope} inbody:"monetary compensation" inbody:"security vulnerability"' },
  { category: 'Reward language', dork: '{scope} inbody:swag inbody:"responsible disclosure"' },
  { category: 'Reward language', dork: '{scope} intitle:"Bug Bounty Program" OR intitle:"Security Rewards"' },
  { category: 'Reward language', dork: '{scope} inbody:"bug bounty" inbody:CVSS -site:hackerone.com -site:bugcrowd.com' },
  { category: 'Reward language', dork: '{scope} inbody:"rewards range" OR inbody:"up to $" inbody:"bug bounty"' },
  { category: 'Reward language', dork: '{scope} inbody:"launched our bug bounty" OR inbody:"our new bug bounty program"' },

  // acknowledgement pages
  { category: 'Hall of fame', dork: '{scope} "/security/thanks" OR "/security/acknowledgments"' },
  { category: 'Hall of fame', dork: '{scope} "/hall-of-fame" inbody:security' },
  { category: 'Hall of fame', dork: '{scope} inbody:"we would like to thank the following security researchers"' },
  { category: 'Hall of fame', dork: '{scope} intitle:"Security Researchers" OR intitle:"Security Acknowledgements"' },

  // policy documents
  { category: 'Policy documents', dork: '{scope} "/legal/security" inbody:reward' },
  { category: 'Policy documents', dork: '{scope} "/trust/report-a-vulnerability"' },
  { category: 'Policy documents', dork: '{scope} "/security-policy" filetype:txt' },
  { category: 'Policy documents', dork: '{scope} filetype:pdf "vulnerability disclosure policy"' },

  // safe harbour
  { category: 'Safe harbour', dork: '{scope} inbody:"safe harbor" inbody:"security research"' },
  { category: 'Safe harbour', dork: '{scope} inbody:"we will not pursue legal action" inbody:security' },
  { category: 'Safe harbour', dork: '{scope} inbody:"authorized under this policy" inbody:vulnerability' },

  // crypto and web3
  { category: 'Crypto & web3', dork: '{scope} inbody:"bug bounty" inbody:BTC OR inbody:ETH OR inbody:USDC -site:hackerone.com' },
  { category: 'Crypto & web3', dork: '{scope} inbody:"smart contract" inbody:"bug bounty" inbody:audit' },

  /* non-English policies
   * `label` names the language so the rendered list stays readable. Each dork
   * pairs the native phrase for reporting a vulnerability with the local term
   * for responsible disclosure or a reward.
   */
  { category: 'Non-English policies', label: 'German',     dork: '{scope} inbody:"Sicherheitslücke melden" OR inbody:"Schwachstelle melden" OR inbody:"Verantwortungsvolle Offenlegung"' },
  { category: 'Non-English policies', label: 'French',     dork: '{scope} inbody:"signaler une vulnérabilité" OR inbody:"divulgation responsable" OR inbody:"faille de sécurité"' },
  { category: 'Non-English policies', label: 'Spanish',    dork: '{scope} inbody:"reportar una vulnerabilidad" OR inbody:"divulgación responsable" OR inbody:"informar de una vulnerabilidad"' },
  { category: 'Non-English policies', label: 'Italian',    dork: '{scope} inbody:"segnalare una vulnerabilità" OR inbody:"divulgazione responsabile" OR inbody:"falla di sicurezza"' },
  { category: 'Non-English policies', label: 'Portuguese', dork: '{scope} inbody:"relatar uma vulnerabilidade" OR inbody:"divulgação responsável" OR inbody:"reportar vulnerabilidade"' },
  { category: 'Non-English policies', label: 'Dutch',      dork: '{scope} inbody:"kwetsbaarheid melden" OR inbody:"meld een kwetsbaarheid" OR inbody:"beveiligingslek melden"' },
  { category: 'Non-English policies', label: 'Dutch',      dork: '{scope} inbody:"verantwoorde openbaarmaking" OR inbody:"responsible disclosure beleid" OR inbody:"gecoördineerde kwetsbaarheidsmelding"' },
  { category: 'Non-English policies', label: 'Dutch',      dork: '{scope} inbody:"beloning" inbody:"kwetsbaarheid" OR inbody:"vergoeding" inbody:"beveiligingslek"' },
  { category: 'Non-English policies', label: 'Swedish',    dork: '{scope} inbody:"rapportera sårbarhet" OR inbody:"sårbarhetsrapportering" OR inbody:"ansvarsfullt avslöjande"' },
  { category: 'Non-English policies', label: 'Norwegian',  dork: '{scope} inbody:"rapporter sårbarhet" OR inbody:"sårbarhetsrapportering" OR inbody:"ansvarlig offentliggjøring"' },
  { category: 'Non-English policies', label: 'Danish',     dork: '{scope} inbody:"rapportér sårbarhed" OR inbody:"ansvarlig offentliggørelse" OR inbody:"sikkerhedshul"' },
  { category: 'Non-English policies', label: 'Finnish',    dork: '{scope} inbody:"ilmoita haavoittuvuudesta" OR inbody:"haavoittuvuuden ilmoittaminen" OR inbody:"tietoturva-aukko"' },
  { category: 'Non-English policies', label: 'Polish',     dork: '{scope} inbody:"zgłoś podatność" OR inbody:"zgłaszanie podatności" OR inbody:"luka bezpieczeństwa"' },
  { category: 'Non-English policies', label: 'Czech',      dork: '{scope} inbody:"nahlásit zranitelnost" OR inbody:"hlášení zranitelností" OR inbody:"bezpečnostní chyba"' },
  { category: 'Non-English policies', label: 'Hungarian',  dork: '{scope} inbody:"sebezhetőség bejelentése" OR inbody:"biztonsági rés" OR inbody:"sérülékenység bejelentés"' },
  { category: 'Non-English policies', label: 'Romanian',   dork: '{scope} inbody:"raportează o vulnerabilitate" OR inbody:"divulgare responsabilă" OR inbody:"breșă de securitate"' },
  { category: 'Non-English policies', label: 'Greek',      dork: '{scope} inbody:"αναφορά ευπάθειας" OR inbody:"αναφορά ευπαθειών" OR inbody:"κενό ασφαλείας"' },
  { category: 'Non-English policies', label: 'Turkish',    dork: '{scope} inbody:"güvenlik açığı bildir" OR inbody:"zafiyet bildirimi" OR inbody:"güvenlik açığı bildirimi"' },
  { category: 'Non-English policies', label: 'Russian',    dork: '{scope} inbody:"сообщить об уязвимости" OR inbody:"ответственное раскрытие" OR inbody:"вознаграждение за уязвимость"' },
  { category: 'Non-English policies', label: 'Ukrainian',  dork: '{scope} inbody:"повідомити про вразливість" OR inbody:"відповідальне розкриття" OR inbody:"звіт про вразливість"' },
  { category: 'Non-English policies', label: 'Japanese',   dork: '{scope} inbody:"脆弱性報告" OR inbody:"脆弱性の報告" OR inbody:"報奨金"' },
  { category: 'Non-English policies', label: 'Chinese',    dork: '{scope} inbody:"漏洞报告" OR inbody:"漏洞提交" OR inbody:"安全应急响应中心"' },
  { category: 'Non-English policies', label: 'Korean',     dork: '{scope} inbody:"취약점 신고" OR inbody:"취약점 제보" OR inbody:"보안 취약점"' },
  { category: 'Non-English policies', label: 'Thai',       dork: '{scope} inbody:"รายงานช่องโหว่" OR inbody:"ช่องโหว่ด้านความปลอดภัย"' },
  { category: 'Non-English policies', label: 'Vietnamese', dork: '{scope} inbody:"báo cáo lỗ hổng bảo mật" OR inbody:"tiết lộ có trách nhiệm"' },
  { category: 'Non-English policies', label: 'Indonesian', dork: '{scope} inbody:"laporkan kerentanan" OR inbody:"pengungkapan yang bertanggung jawab"' },
  { category: 'Non-English policies', label: 'Hebrew',     dork: '{scope} inbody:"דיווח על פרצת אבטחה" OR inbody:"חשיפה אחראית"' },
  { category: 'Non-English policies', label: 'Arabic',     dork: '{scope} inbody:"الإبلاغ عن ثغرة أمنية" OR inbody:"الإفصاح المسؤول"' }
];

var DIRECTORIES = [
  { name: 'HackerOne',       url: 'https://hackerone.com/directory/programs' },
  { name: 'Bugcrowd',        url: 'https://bugcrowd.com/engagements' },
  { name: 'Intigriti',       url: 'https://app.intigriti.com/researcher/programs' },
  { name: 'YesWeHack',       url: 'https://yeswehack.com/programs' },
  { name: 'Open Bug Bounty', url: 'https://www.openbugbounty.org/bugbounty-list/' },
  { name: 'disclose.io',     url: 'https://disclose.io/programs/' },
  { name: 'huntr',           url: 'https://huntr.com/bounties' },
  { name: 'Immunefi',        url: 'https://immunefi.com/explore/' },
  { name: 'HackenProof',     url: 'https://hackenproof.com/programs' },
  { name: 'Federacy',        url: 'https://www.federacy.com/' },
  { name: 'Zerocopter',      url: 'https://app.zerocopter.com/programs' },
  { name: 'GoBugFree',       url: 'https://www.gobugfree.com/programs' },
  { name: 'Bug Bounty CH',   url: 'https://www.bugbounty.ch/programs' },
  { name: 'Secuna',          url: 'https://secuna.io/hunters' },
  { name: 'Bugbounty.jp',    url: 'https://bugbounty.jp/' },
  { name: 'securitytxt.org', url: 'https://securitytxt.org/' }
];
