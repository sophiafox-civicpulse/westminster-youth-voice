// Regenerates public/og.png (1200x630): Sophia's reversed Civic Pulse logo
// (public/brand/civic-pulse-logo-reversed.png) centred on its own navy.
// Uses a locally installed Chrome or Edge in headless mode, so no extra
// dependency is needed.
//
//   node scripts/generate-og.mjs
//   CHROME_PATH="/path/to/chrome" node scripts/generate-og.mjs

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const logo = readFileSync(join(root, "public/brand/civic-pulse-logo-reversed.png")).toString(
  "base64",
);
const out = join(root, "public/og.png");

const html = `<!doctype html>
<html><head><meta charset="utf-8">
<style>
  html, body { margin: 0; width: 1200px; height: 630px; background: #23395A; overflow: hidden; }
  .wrap { display: flex; align-items: center; justify-content: center; height: 100%; }
  img { width: 960px; height: auto; display: block; }
</style></head>
<body><div class="wrap"><img alt="" src="data:image/png;base64,${logo}"></div></body></html>`;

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

const dir = mkdtempSync(join(tmpdir(), "civic-pulse-og-"));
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
