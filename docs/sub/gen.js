/* free-nodes 订阅生成器核心：选项 -> mihomo 配置对象 / YAML / 覆写脚本
 * 浏览器与 Node 通用（window.FNGen / module.exports）。纯前端，不上传任何数据。 */
(function (root) {
  "use strict";
  const CDN = "https://testingcf.jsdelivr.net/gh";
  const GEO = CDN + "/MetaCubeX/meta-rules-dat@meta/geo";
  const TEST_URL = "https://www.gstatic.com/generate_204";
  const RAW = "https://raw.githubusercontent.com/passionsu-su/free-nodes/main/";

  // ---------- 内置订阅 ----------
  const PRESET_SUBS = [
    { id: "fn-all", name: "free-nodes 全部", url: RAW + "clash/all.yaml" },
    { id: "fn-fast", name: "free-nodes 低延迟", url: RAW + "clash/fast.yaml" },
    { id: "fn-cn", name: "free-nodes 国内可连", url: RAW + "clash/cn.yaml" },
  ];

  // ---------- 规则集工厂 ----------
  const geo = (kind, path) => ({ behavior: kind === "geoip" ? "ipcidr" : "domain", format: "mrs", url: `${GEO}/${kind}/${path}.mrs` });
  const skk = (behavior, path) => ({ behavior, format: "text", url: `https://ruleset.skk.moe/Clash/${path}.txt`, interval: 43200 });

  // ---------- 去广告规则源（可选）----------
  const AD_SOURCES = [
    { id: "wechat-ads", name: "微信广告（内置 15 条）", size: "极小", def: true,
      p: { type: "inline", behavior: "domain", format: "yaml", payload: [
        "wxsnsdy.wxs.qq.com", "wxsnsdythumb.wxs.qq.com", "wxsnsdyvip.wxs.qq.com", "wxsnsdy.tc.qq.com",
        "adsmind.gdtimg.com", "adsmind.apdcdn.tc.qq.com", "+.pgdt.gtimg.cn", "+.pgdt.gtimg.com",
        "+.gdt.qq.com", "e.qq.com", "l.qq.com", "adsfile.qq.com", "ad.weixin.qq.com", "ad.video.qq.com", "wa.gtimg.com"] } },
    { id: "metacubex-ads", name: "MetaCubeX category-ads-all", size: "小", def: true, p: geo("geosite", "category-ads-all") },
    { id: "awavenue", name: "秋风广告规则 AWAvenue（App 广告）", size: "小", def: true,
      p: { behavior: "domain", format: "mrs", url: CDN + "/TG-Twilight/AWAvenue-Ads-Rule@main/Filters/AWAvenue-Ads-Rule-Clash.mrs" } },
    { id: "anti-ad", name: "anti-AD（约 10 万条）", size: "中", def: false,
      p: { behavior: "domain", format: "yaml", url: CDN + "/privacy-protection-tools/anti-AD@master/anti-ad-clash.yaml" } },
    { id: "adb-heidai", name: "217heidai adblockfilters（约 24 万条）", size: "大", def: false,
      p: { behavior: "domain", format: "mrs", url: CDN + "/217heidai/adblockfilters@main/rules/adblockmihomo.mrs" } },
    { id: "sukka-reject-domain", name: "Sukka reject 域名集（约 15 万条）", size: "大", def: false, p: skk("domain", "domainset/reject") },
    { id: "sukka-reject-nonip", name: "Sukka reject 非 IP", size: "小", def: false, p: skk("classical", "non_ip/reject") },
    { id: "sukka-reject-ip", name: "Sukka reject IP", size: "小", def: false, ip: true, p: skk("classical", "ip/reject") },
    { id: "loyalsoldier-reject", name: "Loyalsoldier reject（约 5.9MB）", size: "大", def: false,
      p: { behavior: "domain", format: "yaml", url: CDN + "/Loyalsoldier/clash-rules@release/reject.txt" } },
    { id: "fn-v2ray-adblock", name: "passionsu-su v2ray-adblock 合集（约 4MB）", size: "大", def: false,
      p: { behavior: "domain", format: "mrs", url: CDN + "/passionsu-su/v2ray-adblock@geosite/ads.mrs" } },
  ];

  // ---------- v2ray-adblock 全部上游（每个源单独一份 .mrs，由 passionsu-su/v2ray-adblock 每 12 小时生成）----------
  // 分两个分支发布（jsDelivr 单包 50MB 限制），index.json 里 b 字段标明在 up-a 还是 up-b
  const UP_BASE = b => CDN + "/passionsu-su/v2ray-adblock@up-" + (b === "b" ? "b" : "a") + "/";
  const UP_INDEX = UP_BASE("a") + "index.json";
  // 页面会在线读取 index.json 更新此列表；这里是离线兜底 [id, 名称, 域名数]
  let UPSTREAM = [["217heidai-dns-full", "217heidai DNS Full", 241646, "a"], ["217heidai-dns-lite", "217heidai DNS Lite", 8480, "b"], ["anti-ad-adguard", "anti-AD AdGuard", 99900, "b"], ["anti-ad-easylist", "anti-AD EasyList", 94225, "b"], ["hagezi-pro", "HaGeZi Pro", 230523, "b"], ["oisd-big", "OISD Big", 219557, "a"], ["adguard-dns-filter", "AdGuard DNS filter", 195575, "b"], ["adguard-chinese-filter", "AdGuard Chinese filter", 5803, "a"], ["adguard-base-filter", "AdGuard Base filter", 13926, "a"], ["stevenblack-hosts", "StevenBlack hosts", 43537, "a"], ["blackmatrix7-advertising-adguard", "blackmatrix7 Advertising AdGuard", 289003, "a"], ["cats-team-adrules-dns", "Cats-Team AdRules DNS", 216591, "b"], ["cats-team-adrules-abp", "Cats-Team AdRules ABP", 199068, "a"], ["cats-team-adrules-surge", "Cats-Team AdRules Surge", 216591, "b"], ["goodbyeads-dns", "GOODBYEADS DNS", 116743, "a"], ["goodbyeads-abp", "GOODBYEADS ABP", 117987, "b"], ["neo-dev-host", "NEO DEV HOST", 248124, "a"], ["1hosts-lite", "1Hosts Lite", 102241, "b"], ["hblock-hosts", "hBlock hosts", 421434, "b"], ["yhosts", "yhosts", 5995, "a"], ["awavenue-ads-rule", "AWAvenue Ads Rule", 918, "a"], ["reiji007-dns-lite", "REIJI007 DNS Lite", 582999, "a"], ["dandelionsprout-anti-malware", "DandelionSprout Anti-Malware", 11487, "b"], ["nocoin", "NoCoin", 58, "b"], ["easylist-china-easylist", "EasyList China + EasyList", 52500, "b"], ["cjx-annoyance-list", "CJX Annoyance List", 115, "b"], ["adblock-plus-rule", "乘风 Adblock Plus Rule", 129, "b"], ["loyalsoldier-reject-list", "Loyalsoldier reject list", 205156, "b"], ["loyalsoldier-surge-reject", "Loyalsoldier Surge reject", 205156, "b"], ["sukka-non-ip-reject", "Sukka non-IP reject", 160, "a"], ["sukka-domainset-reject", "Sukka domainset reject", 1112, "a"], ["sukka-shadowrocket-domainset", "Sukka Shadowrocket domainset", 146310, "a"], ["sukka-shadowrocket-non-ip-reject", "Sukka Shadowrocket non-IP reject", 160, "b"], ["acl4ssr-banad", "ACL4SSR BanAD", 565, "b"], ["acl4ssr-banprogramad", "ACL4SSR BanProgramAD", 973, "b"], ["acl4ssr-baneasylistchina", "ACL4SSR BanEasyListChina", 5571, "b"], ["surfboard-adblock", "Surfboard AdBlock", 20668, "b"], ["xkww3n-rules-reject", "xkww3n Rules reject", 878, "b"], ["neodevpro-clash", "neodevpro Clash", 248124, "b"], ["metacubex-category-ads-all-text", "MetaCubeX category-ads-all text", 159, "a"], ["217heidai-full-adguard-abp", "217heidai Full AdGuard/ABP", 722, "a"], ["217heidai-surge-full", "217heidai Surge Full", 241646, "a"], ["anti-ad-surge-domain-set", "anti-AD Surge Domain Set", 100537, "b"], ["anti-ad-surge-rules", "anti-AD Surge Rules", 100537, "a"]].map(([id, name, domains, b]) => ({ id, name, domains, b }));
  const setUpstream = list => { if (Array.isArray(list) && list.length) UPSTREAM = list.map(x => ({ id: x.id, name: x.name, domains: x.domains, b: x.b })); return UPSTREAM; };
  const upSize = n => n > 100000 ? "大" : n > 20000 ? "中" : "小";

  // ---------- 国内直连规则源（可选）----------
  const DIRECT_SOURCES = [
    { id: "cn", name: "MetaCubeX geosite cn", size: "中", def: true, p: geo("geosite", "cn") },
    { id: "china-direct", name: "china-direct-domain（约 11 万条）", size: "大", def: false,
      p: { behavior: "domain", format: "yaml", url: CDN + "/passionsu-su/china-direct-domain@main/rules/clash.yaml" } },
    { id: "sukka-domestic", name: "Sukka domestic", size: "小", def: false, p: skk("classical", "non_ip/domestic") },
    { id: "sukka-microsoft-cdn", name: "Sukka 微软国内 CDN", size: "小", def: true, cdn: true, p: skk("classical", "non_ip/microsoft_cdn") },
    { id: "sukka-apple-cdn", name: "Sukka 苹果国内 CDN", size: "小", def: true, cdn: true, p: skk("domain", "domainset/apple_cdn") },
    { id: "chinamax-domain", name: "blackmatrix7 ChinaMax 域名（约 11 万条）", size: "大", def: false,
      p: { behavior: "domain", format: "text", url: CDN + "/blackmatrix7/ios_rule_script@master/rule/Clash/ChinaMax/ChinaMax_Domain_For_Clash.txt" } },
    { id: "games-cn", name: "国区游戏下载 category-games@cn", size: "极小", def: true, p: geo("geosite", "category-games@cn") },
    { id: "geoip-cn", name: "MetaCubeX geoip cn", size: "小", def: true, ip: true, p: geo("geoip", "cn") },
    { id: "sukka-china-ip", name: "Sukka china_ip", size: "小", def: false, ip: true, p: skk("ipcidr", "ip/china_ip") },
    { id: "chinamax-ip", name: "blackmatrix7 ChinaMax IP", size: "小", def: false, ip: true,
      p: { behavior: "ipcidr", format: "text", url: CDN + "/blackmatrix7/ios_rule_script@master/rule/Clash/ChinaMax/ChinaMax_IP.txt" } },
  ];

  // ---------- 分流策略组（可选）----------
  // cnSite / cnIp：该服务的国内部分直连；direct：默认直连
  const SERVICES = [
    { id: "ai", name: "🤖 AI 服务", def: true, prefer: "us", sites: ["category-ai-!cn"] },
    { id: "youtube", name: "📹 YouTube", def: true, sites: ["youtube"] },
    { id: "netflix", name: "🎥 Netflix", def: true, sites: ["netflix"], ips: ["netflix"] },
    { id: "disney", name: "🏰 Disney+", def: false, sites: ["disney"] },
    { id: "tiktok", name: "🎵 TikTok", def: true, sites: ["tiktok"] },
    { id: "spotify", name: "🎧 Spotify", def: false, sites: ["spotify"] },
    { id: "telegram", name: "📲 Telegram", def: true, sites: ["telegram"], ips: ["telegram"] },
    { id: "twitter", name: "🐦 X / Twitter", def: false, sites: ["twitter"], ips: ["twitter"] },
    { id: "facebook", name: "📘 Meta 系", def: false, sites: ["facebook"], ips: ["facebook"] },
    { id: "github", name: "🐱 GitHub", def: true, sites: ["github"] },
    { id: "google", name: "🔍 Google", def: true, sites: ["google"], ips: ["google"] },
    { id: "onedrive", name: "☁️ OneDrive", def: false, sites: ["onedrive"] },
    { id: "microsoft", name: "Ⓜ️ 微软服务", def: true, direct: true, cnSites: ["microsoft@cn"], sites: ["microsoft"] },
    { id: "apple", name: "🍎 苹果服务", def: true, direct: true, cnSites: ["apple-cn"], sites: ["apple"] },
    { id: "steam", name: "🎮 Steam", def: true, cnSites: ["steam@cn"], sites: ["steam"] },
    { id: "bilibili", name: "📺 哔哩哔哩", def: false, direct: true, sites: ["bilibili"] },
    { id: "pt", name: "📥 PT / BT 下载", def: false, direct: true, sites: ["category-pt", "category-public-tracker"] },
  ];

  const REGIONS = [
    { id: "hk", name: "🇭🇰 香港", re: "(?i)港|HK|Hong ?Kong|🇭🇰" },
    { id: "tw", name: "🇹🇼 台湾", re: "(?i)台|TW|Taiwan|🇹🇼" },
    { id: "jp", name: "🇯🇵 日本", re: "(?i)日本|JP|Japan|东京|大阪|🇯🇵" },
    { id: "sg", name: "🇸🇬 新加坡", re: "(?i)新加坡|狮城|SG|Singapore|🇸🇬" },
    { id: "kr", name: "🇰🇷 韩国", re: "(?i)韩|KR|Korea|首尔|🇰🇷" },
    { id: "us", name: "🇺🇸 美国", re: "(?i)美国|US|United ?States|America|洛杉矶|硅谷|🇺🇸" },
    { id: "eu", name: "🇪🇺 欧洲", re: "(?i)德国|英国|法国|荷兰|DE|UK|GB|FR|NL|Germany|Britain|France|Netherlands|🇩🇪|🇬🇧|🇫🇷|🇳🇱" },
  ];
  const INFO_RE = "(?i)剩余|流量|到期|过期|官网|套餐|重置|expire|traffic|reset";

  const DEFAULTS = {
    subs: ["fn-all"], customSubs: [], interval: 3600,
    allowLan: true, mixedPort: 7890, ipv6: false, logLevel: "warning",
    controller: "127.0.0.1:9090", secret: "",
    dnsMode: "fake-ip", dnsLeak: true, sniffer: true, tun: false,
    regions: ["hk", "tw", "jp", "sg", "us"],
    services: SERVICES.filter(s => s.def).map(s => s.id),
    ads: AD_SOURCES.filter(s => s.def).map(s => s.id), customAds: [],
    upstream: [], direct: DIRECT_SOURCES.filter(s => s.def).map(s => s.id), customDirect: [],
    blockQuic: true, final: "proxy", customRules: "",
  };

  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "x";

  function provider(id, p) {
    if (p.type === "inline") return Object.assign({}, p);
    const ext = p.format === "mrs" ? "mrs" : p.format === "yaml" ? "yaml" : "txt";
    return { type: "http", behavior: p.behavior, format: p.format, interval: p.interval || 86400,
      proxy: "DIRECT", url: p.url, path: `./ruleset/sb-${id}.${ext}` };
  }
  function customProvider(c) {
    const fmt = c.format || (/\.mrs(\?|$)/.test(c.url) ? "mrs" : /\.ya?ml(\?|$)/.test(c.url) ? "yaml" : "text");
    return { id: "c-" + slug(c.name || c.url).slice(0, 24), behavior: c.behavior || "domain", format: fmt, url: c.url };
  }

  function build(o) {
    o = Object.assign({}, DEFAULTS, o || {});
    const RP = {}, rules = [], groups = [];
    const addRP = (id, p) => { RP[id] = provider(id, p); return id; };
    const fakeip = o.dnsMode === "fake-ip";

    // --- 订阅 → proxy-providers ---
    const subs = PRESET_SUBS.filter(s => o.subs.includes(s.id)).map(s => ({ name: s.name, url: s.url }))
      .concat((o.customSubs || []).filter(s => s && s.url));
    const PP = {};
    subs.forEach((s, i) => {
      const id = "sub" + (i + 1);
      PP[id] = { type: "http", url: s.url, interval: o.interval, path: `./proxies/${id}.yaml`, proxy: "DIRECT",
        "health-check": { enable: true, url: TEST_URL, interval: 600, lazy: true },
        override: { "additional-prefix": subs.length > 1 ? `[${s.name || id}] ` : "" } };
      if (!PP[id].override["additional-prefix"]) delete PP[id].override;
    });

    // --- 策略组 ---
    const regions = REGIONS.filter(r => o.regions.includes(r.id));
    const ug = (name, extra) => Object.assign({ name, type: "url-test", "include-all": true,
      "exclude-filter": INFO_RE, url: TEST_URL, interval: 300, tolerance: 50, lazy: true }, extra || {});
    const PROXY = "🚀 节点选择", AUTO = "♻️ 自动选择", FB = "🛟 故障转移";
    const pick = [AUTO, FB].concat(regions.map(r => r.name));
    groups.push({ name: PROXY, type: "select", proxies: pick.concat(["DIRECT"]), "include-all": true, "exclude-filter": INFO_RE });
    groups.push(ug(AUTO));
    groups.push({ name: FB, type: "fallback", "include-all": true, "exclude-filter": INFO_RE, url: TEST_URL, interval: 300, lazy: true });
    const svcs = SERVICES.filter(s => o.services.includes(s.id));
    svcs.forEach(s => {
      let list = [PROXY].concat(pick, ["DIRECT"]);
      if (s.prefer) { const r = REGIONS.find(x => x.id === s.prefer); if (r && regions.includes(r)) list = [r.name].concat(list.filter(x => x !== r.name)); }
      if (s.direct) list = ["DIRECT"].concat(list.filter(x => x !== "DIRECT"));
      groups.push({ name: s.name, type: "select", proxies: list, "include-all": true, "exclude-filter": INFO_RE });
    });
    const ADG = "🛑 广告拦截", FISH = "🐟 漏网之鱼";
    const ads = AD_SOURCES.filter(s => o.ads.includes(s.id));
    const cAds = (o.upstream || []).map(id => UPSTREAM.find(x => x.id === id)).filter(Boolean)
      .map(x => ({ id: "up-" + x.id, behavior: "domain", format: "mrs", url: UP_BASE(x.b) + x.id + ".mrs" }))
      .concat((o.customAds || []).filter(c => c && c.url).map(customProvider));
    if (ads.length || cAds.length) groups.push({ name: ADG, type: "select", proxies: ["REJECT", "DIRECT"] });
    groups.push({ name: FISH, type: "select", proxies: o.final === "direct" ? ["DIRECT", PROXY, AUTO] : [PROXY, AUTO, "DIRECT"] });
    regions.forEach(r => groups.push(ug(r.name, { filter: r.re })));

    // --- 规则 ---
    (o.customRules || "").split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith("#")).forEach(l => rules.push(l));
    addRP("private", geo("geosite", "private")); addRP("private-ip", geo("geoip", "private"));
    rules.push("RULE-SET,private,DIRECT", "RULE-SET,private-ip,DIRECT,no-resolve");
    if (o.blockQuic && o.services.includes("youtube")) rules.push("AND,((DST-PORT,443),(NETWORK,UDP),(RULE-SET,youtube)),REJECT");
    ads.filter(a => !a.ip).forEach(a => rules.push(`RULE-SET,${addRP(a.id, a.p)},${ADG}`));
    cAds.filter(c => c.behavior !== "ipcidr").forEach(c => rules.push(`RULE-SET,${addRP(c.id, c)},${ADG}`));
    const direct = DIRECT_SOURCES.filter(s => o.direct.includes(s.id));
    const cDirect = (o.customDirect || []).filter(c => c && c.url).map(customProvider);
    direct.filter(d => d.cdn).forEach(d => rules.push(`RULE-SET,${addRP(d.id, d.p)},DIRECT`));
    svcs.forEach(s => (s.cnSites || []).forEach(x => rules.push(`RULE-SET,${addRP(slug(x), geo("geosite", x))},DIRECT`)));
    svcs.forEach(s => s.sites.forEach(x => rules.push(`RULE-SET,${addRP(slug(x), geo("geosite", x))},${s.name}`)));
    addRP("gfw", geo("geosite", "gfw")); rules.push(`RULE-SET,gfw,${PROXY}`);
    direct.filter(d => !d.cdn && !d.ip).forEach(d => rules.push(`RULE-SET,${addRP(d.id, d.p)},DIRECT`));
    cDirect.filter(c => c.behavior !== "ipcidr").forEach(c => rules.push(`RULE-SET,${addRP(c.id, c)},DIRECT`));
    addRP("geolocation-not-cn", geo("geosite", "geolocation-!cn")); rules.push(`RULE-SET,geolocation-not-cn,${PROXY}`);
    // IP 类
    ads.filter(a => a.ip).forEach(a => rules.push(`RULE-SET,${addRP(a.id, a.p)},${ADG},no-resolve`));
    cAds.filter(c => c.behavior === "ipcidr").forEach(c => rules.push(`RULE-SET,${addRP(c.id, c)},${ADG},no-resolve`));
    svcs.forEach(s => (s.ips || []).forEach(x => rules.push(`RULE-SET,${addRP(slug(x) + "-ip", geo("geoip", x))},${s.name},no-resolve`)));
    direct.filter(d => d.ip).forEach(d => rules.push(`RULE-SET,${addRP(d.id, d.p)},DIRECT`));
    cDirect.filter(c => c.behavior === "ipcidr").forEach(c => rules.push(`RULE-SET,${addRP(c.id, c)},DIRECT`));
    rules.push(`MATCH,${FISH}`);

    // --- DNS ---
    const CN_DOH = ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"];
    const FOREIGN_DOH = ["https://1.1.1.1/dns-query", "https://8.8.8.8/dns-query"];
    if (!RP.cn) addRP("cn", geo("geosite", "cn"));
    const cnSets = ["private", "cn"].concat(svcs.flatMap(s => (s.cnSites || []).map(slug)));
    const dns = { enable: true, listen: "0.0.0.0:1053", ipv6: o.ipv6, "enhanced-mode": o.dnsMode,
      "default-nameserver": ["223.5.5.5", "119.29.29.29"], "use-hosts": true };
    if (fakeip) Object.assign(dns, { "fake-ip-range": "198.18.0.1/16", "fake-ip-filter-mode": "rule", "fake-ip-filter": [
      "RULE-SET,private,real-ip", "DOMAIN-SUFFIX,lan,real-ip", "DOMAIN-SUFFIX,local,real-ip", "DOMAIN-SUFFIX,home.arpa,real-ip",
      "DOMAIN-SUFFIX,msftconnecttest.com,real-ip", "DOMAIN-SUFFIX,msftncsi.com,real-ip", "DOMAIN-SUFFIX,ntp.org,real-ip", "DOMAIN-SUFFIX,ntp.aliyun.com,real-ip", "DOMAIN,time.android.com,real-ip", "DOMAIN-SUFFIX,pool.ntp.org,real-ip",
      "DOMAIN-SUFFIX,time.windows.com,real-ip", "DOMAIN-SUFFIX,push.apple.com,real-ip", "DOMAIN,localhost.ptlogin2.qq.com,real-ip",
      "DOMAIN-SUFFIX,stun.l.google.com,real-ip", "MATCH,fake-ip"] });
    if (o.dnsLeak) Object.assign(dns, { "respect-rules": true, "proxy-server-nameserver": CN_DOH, "direct-nameserver": CN_DOH,
      nameserver: FOREIGN_DOH, "nameserver-policy": { ["rule-set:" + cnSets.join(",")]: CN_DOH } });
    else Object.assign(dns, { nameserver: CN_DOH, "proxy-server-nameserver": CN_DOH });

    const cfg = { "mixed-port": +o.mixedPort || 7890, "allow-lan": !!o.allowLan, "bind-address": "*", mode: "rule",
      "log-level": o.logLevel, ipv6: !!o.ipv6, "unified-delay": true, "tcp-concurrent": true, "find-process-mode": "strict",
      "external-controller": o.controller || "127.0.0.1:9090", secret: o.secret || "",
      profile: { "store-selected": true, "store-fake-ip": fakeip } };
    if (o.tun) cfg.tun = { enable: true, stack: "mixed", "auto-route": true, "auto-redirect": true, "auto-detect-interface": true,
      "dns-hijack": ["any:53", "tcp://any:53"], "strict-route": true };
    cfg.dns = dns;
    if (o.sniffer) cfg.sniffer = { enable: true, "force-dns-mapping": true, "parse-pure-ip": true, "override-destination": false,
      sniff: { HTTP: { ports: [80, "8080-8880"], "override-destination": true }, TLS: { ports: [443, 8443] }, QUIC: { ports: [443, 8443] } },
      "skip-domain": ["Mijia Cloud", "+.push.apple.com"] };
    if (Object.keys(PP).length) cfg["proxy-providers"] = PP;
    cfg["proxy-groups"] = groups;
    cfg["rule-providers"] = RP;
    cfg.rules = rules;
    return cfg;
  }

  // ---------- YAML 输出 ----------
  const needQuote = s => s === "" || /^[\s\-?:,\[\]{}#&*!|>'"%@`]|[:#]\s|\s$|^(true|false|null|yes|no|on|off|~|y|n)$/i.test(s)
    || /^[+-]?(\d[\d_]*(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(s) || /^0x|^0o/i.test(s) || /[\n\t]/.test(s) || s.includes(": ") || s.endsWith(":");
  const scalar = v => typeof v === "string" ? (needQuote(v) ? JSON.stringify(v) : v) : v === null ? "null" : String(v);
  function toYAML(v, ind) {
    ind = ind || "";
    if (Array.isArray(v)) {
      if (!v.length) return " []";
      return v.map(x => {
        if (x && typeof x === "object" && !Array.isArray(x)) {
          const body = toYAML(x, ind + "  ").replace(/^\n/, "");
          return "\n" + ind + "- " + body.slice(ind.length + 2);
        }
        return "\n" + ind + "- " + scalar(x);
      }).join("");
    }
    if (v && typeof v === "object") {
      const ks = Object.keys(v); if (!ks.length) return " {}";
      return ks.map(k => {
        const x = v[k], key = needQuote(k) ? JSON.stringify(k) : k;
        if (x && typeof x === "object") return "\n" + ind + key + ":" + (Array.isArray(x) && x.length ? toYAML(x, ind) : toYAML(x, ind + "  "));
        return "\n" + ind + key + ": " + scalar(x);
      }).join("");
    }
    return " " + scalar(v);
  }
  function yaml(cfg, o) {
    const head = "# 由 free-nodes 订阅生成器生成 https://passionsu-su.github.io/free-nodes/sub/\n# " + new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC，仅适用 mihomo（Clash Meta）内核\n";
    return head + toYAML(cfg).replace(/^\n/, "") + "\n";
  }

  // 覆写脚本：保留原订阅的 proxies / proxy-providers，其余替换为生成的设置
  function overrideJS(o) {
    const cfg = build(Object.assign({}, o, { subs: [], customSubs: [] }));
    delete cfg["proxy-providers"];
    return "// 由 free-nodes 订阅生成器生成 https://passionsu-su.github.io/free-nodes/sub/\n" +
      "// Clash Verge Rev「扩展脚本」/ Clash Party「覆写」/ FlClash「脚本」，仅 mihomo 内核\n" +
      "const CFG = " + JSON.stringify(cfg, null, 2) + ";\n\n" +
      "function main(config) {\n  const keep = { proxies: config.proxies, \"proxy-providers\": config[\"proxy-providers\"] };\n" +
      "  const out = Object.assign({}, CFG);\n  if (keep.proxies) out.proxies = keep.proxies;\n" +
      "  if (keep[\"proxy-providers\"]) out[\"proxy-providers\"] = keep[\"proxy-providers\"];\n  return out;\n}\n";
  }

  const api = { PRESET_SUBS, AD_SOURCES, get UPSTREAM() { return UPSTREAM; }, setUpstream, upSize, UP_INDEX, DIRECT_SOURCES, SERVICES, REGIONS, DEFAULTS, build, yaml, toYAML, overrideJS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.FNGen = api;
})(typeof window !== "undefined" ? window : this);
