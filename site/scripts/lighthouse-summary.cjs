// Résumé des rapports Lighthouse : score, métriques, élément LCP et ses phases.
const fs = require("fs");
const dir = process.argv[2] || ".lighthouseci";
for (const f of fs.readdirSync(dir).filter((n) => n.startsWith("lhr-") && n.endsWith(".json"))) {
  const r = JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8"));
  const a = r.audits;
  const v = (k) => (a[k] ? a[k].displayValue : "");
  console.log(r.finalDisplayedUrl || r.finalUrl, "perf", r.categories.performance.score,
    "| FCP", v("first-contentful-paint"), "| LCP", v("largest-contentful-paint"), "| TBT", v("total-blocking-time"),
    "| CLS", v("cumulative-layout-shift"), "| SI", v("speed-index"), "| bench", r.environment && r.environment.benchmarkIndex);
  const lcp = a["largest-contentful-paint-element"];
  const items = lcp && lcp.details && lcp.details.items;
  if (items) {
    const node = items[0] && (items[0].items ? items[0].items[0].node : items[0].node);
    if (node) console.log("  LCP element:", (node.snippet || "").slice(0, 140));
    const phases = items[1] && items[1].items;
    if (phases) console.log("  LCP phases:", phases.map((p) => `${p.phase} ${Math.round(p.timing)}ms`).join(", "));
  }
  for (const k of ["mainthread-work-breakdown", "non-composited-animations", "long-tasks"]) {
    if (a[k] && a[k].score !== null && a[k].score < 1) console.log(`  ${k}: ${a[k].displayValue || ""}`);
  }
}
