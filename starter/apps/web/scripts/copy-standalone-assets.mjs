// `output: "standalone"` leaves static files out of the server it emits, on the assumption
// that a CDN serves them. Without them every script and stylesheet is a 404, so the build
// puts them where server.js looks and the output directory is complete on its own.

import { cpSync, existsSync } from "node:fs";

const app = new URL("../", import.meta.url);
const standalone = new URL(".next/standalone/apps/web/", app);

for (const dir of [".next/static", "public"]) {
  const from = new URL(dir, app);
  if (existsSync(from)) cpSync(from, new URL(dir, standalone), { recursive: true });
}
