import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const viteBin = fileURLToPath(new URL("../node_modules/vite/bin/vite.js", import.meta.url));

if (!existsSync(viteBin)) {
  console.error("Dependencies are missing. Run npm install (or bun install) first.");
  process.exit(1);
}

function run(command, args, env = process.env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, env, stdio: "inherit" });
    child.once("error", reject);
    child.once("exit", (code, signal) => {
      if (signal) reject(new Error(`Command stopped by ${signal}`));
      else resolve(code ?? 1);
    });
  });
}

const buildCode = await run(process.execPath, [viteBin, "build"], {
  ...process.env,
  NITRO_PRESET: "node-server",
});
if (buildCode !== 0) process.exit(buildCode);

const serverEntry = fileURLToPath(new URL("../.output/server/index.mjs", import.meta.url));
const server = spawn(process.execPath, [serverEntry], {
  cwd: root,
  env: {
    ...process.env,
    NITRO_HOST: process.env.NITRO_HOST ?? "127.0.0.1",
    NITRO_PORT: process.env.NITRO_PORT ?? "4173",
  },
  stdio: "inherit",
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.kill(signal));
}

server.once("error", (error) => {
  console.error(error);
  process.exit(1);
});
server.once("exit", (code, signal) => {
  if (signal && signal !== "SIGINT" && signal !== "SIGTERM") {
    console.error(`Preview server stopped by ${signal}.`);
  }
  process.exit(code ?? (signal ? 1 : 0));
});
