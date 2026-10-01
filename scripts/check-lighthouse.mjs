import { readFile } from "node:fs/promises";

const reportPath = process.argv[2] ?? "lighthouse-report.json";
const report = JSON.parse(await readFile(reportPath, "utf8"));
const categories = report.categories ?? {};
const audits = report.audits ?? {};

const minimums = {
  performance: 0.85,
  accessibility: 0.95,
  "best-practices": 0.95,
  seo: 0.95,
};

const failures = [];
for (const [name, minimum] of Object.entries(minimums)) {
  const score = categories[name]?.score;
  if (typeof score !== "number" || score < minimum) {
    failures.push(
      `${name}: ${score == null ? "missing" : Math.round(score * 100)} (minimum ${minimum * 100})`,
    );
  }
}

const lcp = audits["largest-contentful-paint"]?.numericValue;
const cls = audits["cumulative-layout-shift"]?.numericValue;
if (typeof lcp !== "number" || lcp > 2500)
  failures.push(`LCP: ${lcp ?? "missing"}ms (maximum 2500ms)`);
if (typeof cls !== "number" || cls > 0.1) failures.push(`CLS: ${cls ?? "missing"} (maximum 0.1)`);

if (failures.length) {
  console.error("Lighthouse budget failed:\n- " + failures.join("\n- "));
  process.exit(1);
}

console.log(
  `Lighthouse passed: performance ${Math.round(categories.performance.score * 100)}, accessibility ${Math.round(categories.accessibility.score * 100)}, best practices ${Math.round(categories["best-practices"].score * 100)}, SEO ${Math.round(categories.seo.score * 100)}, LCP ${Math.round(lcp)}ms, CLS ${cls}.`,
);
