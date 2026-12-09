// china-direct.js v2.0 — mihomo 覆写脚本（Clash Verge Rev / Clash Party / FlClash）
// 只做一件事：在原订阅上追加 china-direct-domain 国内域名直连。
// 不改原订阅的节点、策略组、规则集和其他规则，只新增一个规则集和一条规则。
// 新规则插在原订阅开头的广告拦截（REJECT）规则之后，其余原规则顺序不变。
// 规则源：https://github.com/passionsu-su/china-direct-domain （每月更新）

function main(config) {
  if (!config || typeof config !== "object") return config;

  // 规则集名称避开原订阅已有的名字
  const providers = config["rule-providers"] || {};
  let name = "china-direct-domain";
  for (let i = 2; Object.prototype.hasOwnProperty.call(providers, name); i++) {
    name = "china-direct-domain-" + i;
  }

  providers[name] = {
    type: "http",
    behavior: "domain",
    format: "yaml",
    url: "https://testingcf.jsdelivr.net/gh/passionsu-su/china-direct-domain@main/rules/clash.yaml",
    path: "./ruleset/" + name + ".yaml",
    interval: 86400,
  };
  config["rule-providers"] = providers;

  const rules = Array.isArray(config.rules) ? config.rules.slice() : [];
  const rule = "RULE-SET," + name + ",DIRECT";

  // 跳过开头连续的拦截规则，保证原订阅的去广告仍然优先
  const target = r => {
    const parts = String(r).split(",").map(s => s.trim());
    const last = parts[parts.length - 1];
    const t = /^(no-resolve|src)$/i.test(last) ? parts[parts.length - 2] : last;
    return (t || "").toUpperCase();
  };
  let at = 0;
  while (at < rules.length && target(rules[at]).startsWith("REJECT")) at++;

  rules.splice(at, 0, rule);
  config.rules = rules;

  return config;
}
