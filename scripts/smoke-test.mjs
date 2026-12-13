import { spawn } from "node:child_process";
import { readdir } from "node:fs/promises";
import http from "node:http";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const viteBin = fileURLToPath(new URL("../node_modules/vite/bin/vite.js", import.meta.url));
const localPort = 43000 + (process.pid % 1000);
const externalBase = process.env.SMOKE_BASE_URL?.replace(/\/$/, "");
const baseUrl = externalBase ?? `http://127.0.0.1:${localPort}`;
let server;

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, stdio: "inherit", ...options });
    child.once("error", reject);
    child.once("exit", (code, signal) => {
      if (signal) reject(new Error(`Command stopped by ${signal}`));
      else resolve(code ?? 1);
    });
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function request(path, init) {
  return fetch(`${baseUrl}${path}`, { redirect: "manual", ...init });
}

async function waitUntilReady() {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    if (server?.exitCode != null) throw new Error(`Server exited with code ${server.exitCode}.`);
    try {
      const response = await request("/healthz");
      if (response.ok) return;
    } catch {
      // The process may still be binding its port.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error("Timed out waiting for the production server.");
}

function localHostRequest(path, host) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { hostname: "127.0.0.1", port: localPort, path, headers: { host } },
      (response) => {
        response.resume();
        response.once("end", () => resolve(response));
      },
    );
    req.once("error", reject);
    req.end();
  });
}

async function verify() {
  const routes = [
    "/",
    "/about",
    "/get-involved",
    "/methodology",
    "/impact",
    "/partners",
    "/contact",
    "/privacy",
    "/admin",
  ];

  for (const path of routes) {
    const response = await request(path);
    assert(response.status === 200, `${path} returned ${response.status}, expected 200.`);
    assert(
      response.headers.get("content-type")?.includes("text/html"),
      `${path} did not return HTML.`,
    );
    const body = await response.text();
    assert(body.includes('<main id="main"'), `${path} did not render its main content.`);
  }

  const missing = await request("/this-page-must-not-exist");
  assert(missing.status === 404, `Unknown route returned ${missing.status}, expected 404.`);

  const health = await request("/healthz");
  assert(health.status === 200, `/healthz returned ${health.status}.`);
  assert(health.headers.get("cache-control") === "no-store", "/healthz must not be cached.");
  const healthBody = await health.json();
  assert(healthBody.status === "ok", "/healthz did not report ok.");

  const rootResponse = await request("/");
  const expectedHeaders = {
    "content-security-policy": "frame-ancestors 'none'",
    "cross-origin-opener-policy": "same-origin",
    "permissions-policy": "camera=()",
    "referrer-policy": "strict-origin-when-cross-origin",
    "strict-transport-security": "max-age=31536000",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "x-request-id": "",
    "server-timing": "app;dur=",
  };
  for (const [name, fragment] of Object.entries(expectedHeaders)) {
    const value = rootResponse.headers.get(name);
    assert(value != null && value.includes(fragment), `${name} is missing or incomplete.`);
  }

  // Impact page, 320 px: the request-access button must be allowed to wrap, or its
  // box is wider than the screen and the page scrolls sideways (BUG-Sophia-02).
  const impactHtml = await (await request("/impact")).text();
  assert(
    /<a[^>]*href="\/contact"[^>]*class="[^"]*whitespace-normal[^"]*"/.test(impactHtml) ||
      /<a[^>]*class="[^"]*whitespace-normal[^"]*"[^>]*href="\/contact"/.test(impactHtml),
    "The Impact page request-access button must wrap (whitespace-normal).",
  );

  const admin = await request("/admin");
  assert(admin.headers.get("cache-control") === "no-store", "/admin must not be cached.");
  assert(admin.headers.get("x-robots-tag")?.includes("noindex"), "/admin must be noindex.");

  for (const path of ["/robots.txt", "/sitemap.xml", "/llms.txt", "/site.webmanifest", "/og.png"]) {
    const response = await request(path);
    assert(response.status === 200, `${path} returned ${response.status}.`);
  }

  if (!externalBase) {
    const files = await readdir(
      fileURLToPath(new URL("../.output/public/assets", import.meta.url)),
    );
    const asset = files.find((name) => /\.(?:js|css)$/.test(name));
    assert(asset, "No built JS or CSS asset was found.");
    const assetResponse = await request(`/assets/${asset}`);
    assert(assetResponse.status === 200, `Built asset ${asset} returned ${assetResponse.status}.`);
    assert(
      assetResponse.headers.get("cache-control")?.includes("immutable"),
      "Hashed assets must use immutable caching.",
    );

    // Follows site.siteUrl in src/data/site.ts. The official address is on www.,
    // so the app must serve it, not redirect it (a redirect would loop with the
    // host's bare-to-www redirect).
    const canonical = await localHostRequest("/about?source=smoke", "www.civicpulse.org.uk");
    assert(
      canonical.statusCode === 200,
      `www.civicpulse.org.uk returned ${canonical.statusCode}; it must not redirect.`,
    );

    const missingPage = await request("/this-page-must-not-exist");
    assert(
      missingPage.headers.get("x-robots-tag")?.includes("noindex"),
      "The 404 page must send X-Robots-Tag: noindex.",
    );
  }
}

try {
  if (!externalBase) {
    const buildCode = await run(process.execPath, [viteBin, "build"], {
      env: { ...process.env, NITRO_PRESET: "node-server" },
    });
    if (buildCode !== 0) process.exit(buildCode);

    server = spawn(
      process.execPath,
      [fileURLToPath(new URL("../.output/server/index.mjs", import.meta.url))],
      {
        cwd: root,
        env: {
          ...process.env,
          NITRO_HOST: "127.0.0.1",
          NITRO_PORT: String(localPort),
        },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    server.stdout.on("data", (chunk) => process.stdout.write(chunk));
    server.stderr.on("data", (chunk) => process.stderr.write(chunk));
    await waitUntilReady();
  }

  await verify();
  console.log(`Smoke tests passed against ${baseUrl}.`);
} finally {
  if (server?.exitCode == null) {
    server.kill("SIGTERM");
    await new Promise((resolve) => server.once("exit", resolve));
  }
}
