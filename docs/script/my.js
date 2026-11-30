// 个人设置（来自分享链接，2026-11-30）。修改设置后需重新生成。
// 由 free-nodes 订阅生成器生成 https://passionsu-su.github.io/free-nodes/sub/
// Clash Verge Rev「扩展脚本」/ Clash Party「覆写」/ FlClash「脚本」，仅 mihomo 内核
const CFG = {
  "mixed-port": 7890,
  "allow-lan": true,
  "bind-address": "*",
  "mode": "rule",
  "log-level": "warning",
  "ipv6": false,
  "unified-delay": true,
  "tcp-concurrent": true,
  "find-process-mode": "strict",
  "external-controller": "127.0.0.1:9090",
  "secret": "",
  "profile": {
    "store-selected": true,
    "store-fake-ip": true
  },
  "tun": {
    "enable": true,
    "stack": "mixed",
    "auto-route": true,
    "auto-redirect": true,
    "auto-detect-interface": true,
    "dns-hijack": [
      "any:53",
      "tcp://any:53"
    ],
    "strict-route": true
  },
  "dns": {
    "enable": true,
    "listen": "0.0.0.0:1053",
    "ipv6": false,
    "enhanced-mode": "fake-ip",
    "default-nameserver": [
      "223.5.5.5",
      "119.29.29.29"
    ],
    "use-hosts": true,
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-filter-mode": "rule",
    "fake-ip-filter": [
      "RULE-SET,private,real-ip",
      "DOMAIN-SUFFIX,lan,real-ip",
      "DOMAIN-SUFFIX,local,real-ip",
      "DOMAIN-SUFFIX,home.arpa,real-ip",
      "DOMAIN-SUFFIX,msftconnecttest.com,real-ip",
      "DOMAIN-SUFFIX,msftncsi.com,real-ip",
      "DOMAIN-SUFFIX,ntp.org,real-ip",
      "DOMAIN-SUFFIX,ntp.aliyun.com,real-ip",
      "DOMAIN,time.android.com,real-ip",
      "DOMAIN-SUFFIX,pool.ntp.org,real-ip",
      "DOMAIN-SUFFIX,time.windows.com,real-ip",
      "DOMAIN-SUFFIX,push.apple.com,real-ip",
      "DOMAIN,localhost.ptlogin2.qq.com,real-ip",
      "DOMAIN-SUFFIX,stun.l.google.com,real-ip",
      "MATCH,fake-ip"
    ],
    "respect-rules": true,
    "proxy-server-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],
    "direct-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://doh.pub/dns-query"
    ],
    "nameserver": [
      "https://1.1.1.1/dns-query",
      "https://8.8.8.8/dns-query"
    ],
    "nameserver-policy": {
      "rule-set:private,cn": [
        "https://dns.alidns.com/dns-query",
        "https://doh.pub/dns-query"
      ]
    }
  },
  "sniffer": {
    "enable": true,
    "force-dns-mapping": true,
    "parse-pure-ip": true,
    "override-destination": false,
    "sniff": {
      "HTTP": {
        "ports": [
          80,
          "8080-8880"
        ],
        "override-destination": true
      },
      "TLS": {
        "ports": [
          443,
          8443
        ]
      },
      "QUIC": {
        "ports": [
          443,
          8443
        ]
      }
    },
    "skip-domain": [
      "Mijia Cloud",
      "+.push.apple.com"
    ]
  },
  "proxy-groups": [
    {
      "name": "🚀 节点选择",
      "type": "select",
      "proxies": [
        "♻️ 自动选择",
        "🛟 故障转移",
        "🇭🇰 香港",
        "🇹🇼 台湾",
        "🇯🇵 日本",
        "🇸🇬 新加坡",
        "🇰🇷 韩国",
        "🇺🇸 美国",
        "🇪🇺 欧洲",
        "DIRECT"
      ],
      "include-all": true,
      "exclude-filter": "(?i)剩余|流量|到期|过期|官网|套餐|重置|expire|traffic|reset"
    },
    {
      "name": "♻️ 自动选择",
      "type": "url-test",
      "include-all": true,
      "exclude-filter": "(?i)剩余|流量|到期|过期|官网|套餐|重置|expire|traffic|reset",
      "url": "https://www.gstatic.com/generate_204",
      "interval": 300,
      "tolerance": 50,
      "lazy": true
    },
    {
      "name": "🛟 故障转移",
      "type": "fallback",
      "include-all": true,
      "exclude-filter": "(?i)剩余|流量|到期|过期|官网|套餐|重置|expire|traffic|reset",
      "url": "https://www.gstatic.com/generate_204",
      "interval": 300,
      "lazy": true
    },
    {
      "name": "🤖 AI 服务",
      "type": "select",
      "proxies": [
        "🇺🇸 美国",
        "🚀 节点选择",
        "♻️ 自动选择",
        "🛟 故障转移",
        "🇭🇰 香港",
        "🇹🇼 台湾",
        "🇯🇵 日本",
        "🇸🇬 新加坡",
        "🇰🇷 韩国",
        "🇪🇺 欧洲",
        "DIRECT"
      ],
      "include-all": true,
      "exclude-filter": "(?i)剩余|流量|到期|过期|官网|套餐|重置|expire|traffic|reset"
    },
    {
      "name": "🛑 广告拦截",
      "type": "select",
      "proxies": [
        "REJECT",
        "DIRECT"
      ]
    },
    {
      "name": "🐟 漏网之鱼",
      "type": "select",
      "proxies": [
        "🚀 节点选择",
        "♻️ 自动选择",
        "DIRECT"
      ]
    },
    {
      "name": "🇭🇰 香港",
      "type": "url-test",
      "include-all": true,
      "exclude-filter": "(?i)剩余|流量|到期|过期|官网|套餐|重置|expire|traffic|reset",
      "url": "https://www.gstatic.com/generate_204",
      "interval": 300,
      "tolerance": 50,
      "lazy": true,
      "filter": "(?i)港|HK|Hong ?Kong|🇭🇰"
    },
    {
      "name": "🇹🇼 台湾",
      "type": "url-test",
      "include-all": true,
      "exclude-filter": "(?i)剩余|流量|到期|过期|官网|套餐|重置|expire|traffic|reset",
      "url": "https://www.gstatic.com/generate_204",
      "interval": 300,
      "tolerance": 50,
      "lazy": true,
      "filter": "(?i)台|TW|Taiwan|🇹🇼"
    },
    {
      "name": "🇯🇵 日本",
      "type": "url-test",
      "include-all": true,
      "exclude-filter": "(?i)剩余|流量|到期|过期|官网|套餐|重置|expire|traffic|reset",
      "url": "https://www.gstatic.com/generate_204",
      "interval": 300,
      "tolerance": 50,
      "lazy": true,
      "filter": "(?i)日本|JP|Japan|东京|大阪|🇯🇵"
    },
    {
      "name": "🇸🇬 新加坡",
      "type": "url-test",
      "include-all": true,
      "exclude-filter": "(?i)剩余|流量|到期|过期|官网|套餐|重置|expire|traffic|reset",
      "url": "https://www.gstatic.com/generate_204",
      "interval": 300,
      "tolerance": 50,
      "lazy": true,
      "filter": "(?i)新加坡|狮城|SG|Singapore|🇸🇬"
    },
    {
      "name": "🇰🇷 韩国",
      "type": "url-test",
      "include-all": true,
      "exclude-filter": "(?i)剩余|流量|到期|过期|官网|套餐|重置|expire|traffic|reset",
      "url": "https://www.gstatic.com/generate_204",
      "interval": 300,
      "tolerance": 50,
      "lazy": true,
      "filter": "(?i)韩|KR|Korea|首尔|🇰🇷"
    },
    {
      "name": "🇺🇸 美国",
      "type": "url-test",
      "include-all": true,
      "exclude-filter": "(?i)剩余|流量|到期|过期|官网|套餐|重置|expire|traffic|reset",
      "url": "https://www.gstatic.com/generate_204",
      "interval": 300,
      "tolerance": 50,
      "lazy": true,
      "filter": "(?i)美国|US|United ?States|America|洛杉矶|硅谷|🇺🇸"
    },
    {
      "name": "🇪🇺 欧洲",
      "type": "url-test",
      "include-all": true,
      "exclude-filter": "(?i)剩余|流量|到期|过期|官网|套餐|重置|expire|traffic|reset",
      "url": "https://www.gstatic.com/generate_204",
      "interval": 300,
      "tolerance": 50,
      "lazy": true,
      "filter": "(?i)德国|英国|法国|荷兰|DE|UK|GB|FR|NL|Germany|Britain|France|Netherlands|🇩🇪|🇬🇧|🇫🇷|🇳🇱"
    }
  ],
  "rule-providers": {
    "private": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "proxy": "DIRECT",
      "url": "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/private.mrs",
      "path": "./ruleset/sb-private.mrs"
    },
    "private-ip": {
      "type": "http",
      "behavior": "ipcidr",
      "format": "mrs",
      "interval": 86400,
      "proxy": "DIRECT",
      "url": "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geoip/private.mrs",
      "path": "./ruleset/sb-private-ip.mrs"
    },
    "wechat-ads": {
      "type": "inline",
      "behavior": "domain",
      "format": "yaml",
      "payload": [
        "wxsnsdy.wxs.qq.com",
        "wxsnsdythumb.wxs.qq.com",
        "wxsnsdyvip.wxs.qq.com",
        "wxsnsdy.tc.qq.com",
        "adsmind.gdtimg.com",
        "adsmind.apdcdn.tc.qq.com",
        "+.pgdt.gtimg.cn",
        "+.pgdt.gtimg.com",
        "+.gdt.qq.com",
        "e.qq.com",
        "l.qq.com",
        "adsfile.qq.com",
        "ad.weixin.qq.com",
        "ad.video.qq.com",
        "wa.gtimg.com"
      ]
    },
    "adb-heidai": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "proxy": "DIRECT",
      "url": "https://testingcf.jsdelivr.net/gh/217heidai/adblockfilters@main/rules/adblockmihomo.mrs",
      "path": "./ruleset/sb-adb-heidai.mrs"
    },
    "sukka-reject-domain": {
      "type": "http",
      "behavior": "domain",
      "format": "text",
      "interval": 43200,
      "proxy": "DIRECT",
      "url": "https://ruleset.skk.moe/Clash/domainset/reject.txt",
      "path": "./ruleset/sb-sukka-reject-domain.txt"
    },
    "sukka-reject-nonip": {
      "type": "http",
      "behavior": "classical",
      "format": "text",
      "interval": 43200,
      "proxy": "DIRECT",
      "url": "https://ruleset.skk.moe/Clash/non_ip/reject.txt",
      "path": "./ruleset/sb-sukka-reject-nonip.txt"
    },
    "loyalsoldier-reject": {
      "type": "http",
      "behavior": "domain",
      "format": "yaml",
      "interval": 86400,
      "proxy": "DIRECT",
      "url": "https://testingcf.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/reject.txt",
      "path": "./ruleset/sb-loyalsoldier-reject.yaml"
    },
    "category-ai-cn": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "proxy": "DIRECT",
      "url": "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/category-ai-!cn.mrs",
      "path": "./ruleset/sb-category-ai-cn.mrs"
    },
    "gfw": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "proxy": "DIRECT",
      "url": "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/gfw.mrs",
      "path": "./ruleset/sb-gfw.mrs"
    },
    "china-direct": {
      "type": "http",
      "behavior": "domain",
      "format": "yaml",
      "interval": 86400,
      "proxy": "DIRECT",
      "url": "https://testingcf.jsdelivr.net/gh/passionsu-su/china-direct-domain@main/rules/clash.yaml",
      "path": "./ruleset/sb-china-direct.yaml"
    },
    "geolocation-not-cn": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "proxy": "DIRECT",
      "url": "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/geolocation-!cn.mrs",
      "path": "./ruleset/sb-geolocation-not-cn.mrs"
    },
    "sukka-reject-ip": {
      "type": "http",
      "behavior": "classical",
      "format": "text",
      "interval": 43200,
      "proxy": "DIRECT",
      "url": "https://ruleset.skk.moe/Clash/ip/reject.txt",
      "path": "./ruleset/sb-sukka-reject-ip.txt"
    },
    "cn": {
      "type": "http",
      "behavior": "domain",
      "format": "mrs",
      "interval": 86400,
      "proxy": "DIRECT",
      "url": "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/cn.mrs",
      "path": "./ruleset/sb-cn.mrs"
    }
  },
  "rules": [
    "RULE-SET,private,DIRECT",
    "RULE-SET,private-ip,DIRECT,no-resolve",
    "RULE-SET,wechat-ads,🛑 广告拦截",
    "RULE-SET,adb-heidai,🛑 广告拦截",
    "RULE-SET,sukka-reject-domain,🛑 广告拦截",
    "RULE-SET,sukka-reject-nonip,🛑 广告拦截",
    "RULE-SET,loyalsoldier-reject,🛑 广告拦截",
    "RULE-SET,category-ai-cn,🤖 AI 服务",
    "RULE-SET,gfw,🚀 节点选择",
    "RULE-SET,china-direct,DIRECT",
    "RULE-SET,geolocation-not-cn,🚀 节点选择",
    "RULE-SET,sukka-reject-ip,🛑 广告拦截,no-resolve",
    "MATCH,🐟 漏网之鱼"
  ]
};

function main(config) {
  const keep = { proxies: config.proxies, "proxy-providers": config["proxy-providers"] };
  const out = Object.assign({}, CFG);
  if (keep.proxies) out.proxies = keep.proxies;
  if (keep["proxy-providers"]) out["proxy-providers"] = keep["proxy-providers"];
  return out;
}
