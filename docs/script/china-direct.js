// china-direct.js v1.0 — mihomo 覆写脚本（Clash Verge Rev / Clash Party / FlClash）
// 只做一件事：china-direct-domain 国内域名直连，其余走「🐟 漏网之鱼」，默认直连。
// 想让境外流量走代理时，把「🐟 漏网之鱼」切到「🚀 节点选择」即可。
// 规则源：https://github.com/passionsu-su/china-direct-domain （每月更新）
// 保留原订阅节点，替换原分组和规则。

function main(config) {
  const proxies = (config.proxies || []).map(p => p.name);
  const nodes = proxies.length ? proxies : ["DIRECT"];

  config["rule-providers"] = {
    "china-direct": {
      type: "http",
      behavior: "domain",
      format: "yaml",
      url: "https://testingcf.jsdelivr.net/gh/passionsu-su/china-direct-domain@main/rules/clash.yaml",
      path: "./ruleset/china-direct.yaml",
      interval: 86400,
    },
  };

  config["proxy-groups"] = [
    { name: "🐟 漏网之鱼", type: "select", proxies: ["DIRECT", "🚀 节点选择"] },
    { name: "🚀 节点选择", type: "select", proxies: nodes },
  ];

  config.rules = [
    "RULE-SET,china-direct,DIRECT",
    "MATCH,🐟 漏网之鱼",
  ];

  return config;
}
