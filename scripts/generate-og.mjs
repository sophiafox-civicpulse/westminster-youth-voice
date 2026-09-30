// Regenerates public/og.png (1200x630): a navy field, the reversed mark on the
// left, the project name in paper Barlow Condensed on the right, and a thin
// orange rule. Uses a locally installed Chrome or Edge in headless mode, so no
// extra dependency is needed.
//
//   node scripts/generate-og.mjs
//   CHROME_PATH="/path/to/chrome" node scripts/generate-og.mjs

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const mark = readFileSync(join(root, "public/brand/wcpi-mark-reversed.svg"), "utf8");
const out = join(root, "public/og.png");

const html = `<!doctype html>
<html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700&display=block">
<style>
  html, body { margin: 0; width: 1200px; height: 630px; background: #1B3A5C; overflow: hidden; }
  .wrap { display: flex; align-items: center; gap: 72px; height: 100%; padding: 0 96px; box-sizing: border-box; }
  .mark svg { width: 300px; height: 300px; display: block; }
  h1 { margin: 0; font-family: "Barlow Condensed", sans-serif; font-weight: 700; text-transform: uppercase;
       color: #F7F5F0; font-size: 104px; line-height: 0.92; letter-spacing: -0.01em; }
  .rule { width: 120px; height: 6px; background: #D9633B; margin-top: 36px; }
</style></head>
<body><div class="wrap"><div class="mark">${mark}</div>
<div><h1>Westminster<br>Civic<br>Participation<br>Index</h1><div class="rule"></div></div></div></body></html>`;

const candidates = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const chrome = candidates.find((p) => existsSync(p));
if (!chrome) throw new Error("No Chrome found. Set CHROME_PATH.");

const dir = mkdtempSync(join(tmpdir(), "wcpi-og-"));
const file = join(dir, "og.html");
writeFileSync(file, html);
execFileSync(chrome, [
  "--headless=new",
  "--hide-scrollbars",
  "--force-device-scale-factor=1",
  "--virtual-time-budget=8000",
  "--window-size=1200,630",
  `--screenshot=${out}`,
  pathToFileURL(file).href,
]);
console.log(`Wrote ${out}`);
