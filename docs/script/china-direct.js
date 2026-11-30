// china-direct.js v1.1 — mihomo 覆写脚本（Clash Verge Rev / Clash Party / FlClash）
// 只做一件事：china-direct-domain 国内域名直连，其余走「🐟 漏网之鱼」，默认直连。
// 想让境外流量走代理时，把「🐟 漏网之鱼」切到「♻️ 自动选择」（测速选最快）或「🚀 节点选择」（手动）。
// 规则源：https://github.com/passionsu-su/china-direct-domain （每月更新）
// 保留原订阅节点，替换原分组和规则。

function main(config) {
  const proxies = (config.proxies || []).map(p => p.name);
  // 剔除「剩余流量 / 到期 / 官网」之类的信息假节点，不参与自动选择
  const info = /剩余|流量|到期|过期|官网|套餐|重置|expire|traffic/i;
  const real = proxies.filter(n => !info.test(n));
  const nodes = real.length ? real : proxies.length ? proxies : ["DIRECT"];

  config["allow-lan"] = true;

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
    { name: "🐟 漏网之鱼", type: "select", proxies: ["DIRECT", "🚀 节点选择", "♻️ 自动选择"] },
    { name: "🚀 节点选择", type: "select", proxies: ["♻️ 自动选择", ...proxies] },
    {
      name: "♻️ 自动选择", type: "url-test", proxies: nodes,
      url: "https://www.gstatic.com/generate_204", interval: 300, tolerance: 50, lazy: true,
    },
  ];

  config.rules = [
    "RULE-SET,china-direct,DIRECT",
    "MATCH,🐟 漏网之鱼",
  ];

  return config;
}
