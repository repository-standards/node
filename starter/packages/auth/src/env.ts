// What the auth package reads from the environment, resolved in one place so both apps
// agree on it and a bad deployment stops at boot rather than on the first sign-in.

import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

type Env = Record<string, string | undefined>;

// Public: it is in this repository, so anyone can sign a cookie with it.
const DEV_SECRET = "starter-dev-only-secret-do-not-deploy-me";

export function resolveSecret(env: Env = process.env): string {
  const secret = env.BETTER_AUTH_SECRET;
  if (env.NODE_ENV === "production" && (!secret || secret === DEV_SECRET)) {
    throw new Error(
      "BETTER_AUTH_SECRET is unset or is the public development value. Set a private one, e.g. `openssl rand -base64 32`.",
    );
  }
  return secret || DEV_SECRET;
}

function findWorkspaceRoot(from: string): string | undefined {
  for (let dir = from; ; dir = path.dirname(dir)) {
    if (existsSync(path.join(dir, "pnpm-workspace.yaml"))) return dir;
    if (dir === path.dirname(dir)) return undefined;
  }
}

// Never relative to the working directory: the web app, the API and the standalone server
// each run from a different one, and SQLite answers a wrong path with a new empty database.
export function resolveDbPath(
  env: Env = process.env,
  // Not import.meta.dirname: Turbopack leaves it undefined in the server bundle.
  from: string = path.dirname(fileURLToPath(import.meta.url)),
): string {
  const configured = env.AUTH_DB_PATH;
  if (configured && path.isAbsolute(configured)) return configured;

  const root = findWorkspaceRoot(from);
  if (!root) {
    throw new Error(
      "AUTH_DB_PATH must be an absolute path when the app runs outside its workspace (a container, a copied build).",
    );
  }
  return path.resolve(root, configured || "data/starter.db");
}

export function resolveTrustedOrigins(env: Env = process.env): string[] {
  // Better Auth always trusts the origin of BETTER_AUTH_URL, so a deployment needs no entry
  // here unless it serves more than one.
  const configured = env.AUTH_TRUSTED_ORIGINS?.split(",").map((origin) => origin.trim());
  if (configured) return configured.filter(Boolean);
  return env.NODE_ENV === "production" ? [] : ["http://localhost:3000", "http://127.0.0.1:3000"];
}

/** Throws on a configuration no request could be served with. Call it before listening. */
export function assertAuthEnv(): void {
  resolveSecret();
  resolveDbPath();
}
