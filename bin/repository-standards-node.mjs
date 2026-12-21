#!/usr/bin/env node
// `repository-standards-node check` - fails while the version recorded in the repo's node
// stack manifest lags the installed package, so the dependency bot's bump PR stays red until
// `update-to-latest` has applied this stack's delta on that branch. It only reads: installing
// or checking never edits the repo (standard ADR-025, staying current is a notification,
// never a lock).
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const installed = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8")).version;
const [command] = process.argv.slice(2);

if (command !== "check") {
  console.log("usage: repository-standards-node check");
  process.exit(command === undefined || command === "--help" ? 0 : 2);
}

// The same filename rule the core's self-verify uses: `stack.manifest.json`, or one
// `stack.<technology>.manifest.json` per stack where several coexist.
const STACK_MANIFEST = /^stack(?:\.[A-Za-z0-9][A-Za-z0-9._-]*)?\.manifest\.json$/;
let manifest;
for (const name of readdirSync(process.cwd()).filter((f) => STACK_MANIFEST.test(f)).sort()) {
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(join(process.cwd(), name), "utf8"));
  } catch (e) {
    console.error(`repository-standards-node: ${name} is present but unparseable: ${e.message}`);
    process.exit(1);
  }
  if (parsed?.technology === "node") {
    manifest = { name, version: String(parsed.version ?? "").trim() };
    break;
  }
}

if (!manifest) {
  console.error(
    `repository-standards-node: no node stack manifest here - this repo never adopted the node stack. Have the agent take it onto repositorystandards.com with the node stack (package ${installed}).`,
  );
  process.exit(1);
}

if (manifest.version !== installed) {
  console.error(
    `repository-standards-node: ${manifest.name} records the node stack at ${manifest.version || "(no version)"}, the installed package is ${installed}. Bumping the package is not the update: have the agent run the update-to-latest skill on this branch - it applies the stack layer's delta too - then check again.`,
  );
  process.exit(1);
}

console.log(`repository-standards-node: node stack aligned to ${installed}`);
