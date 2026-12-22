// Readiness against a real database file. Needs no test-stack, but it is I/O, so it lives in
// this tier.

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const migrate = fileURLToPath(new URL("../../../../packages/auth/src/migrate.ts", import.meta.url));

let dir: string;
let app: FastifyInstance;

// The auth instance is a module singleton that keeps its database open, so every boot
// imports a fresh copy pointed at its own file.
async function boot(dbPath: string): Promise<void> {
  vi.resetModules();
  vi.stubEnv("AUTH_DB_PATH", dbPath);
  vi.stubEnv("LOG_LEVEL", "fatal");
  const { buildServer } = await import("../server.ts");
  app = await buildServer();
}

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "starter-api-"));
});

afterEach(async () => {
  await app.close();
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

describe("GET /api/ready", () => {
  it("is 503 while the schema is missing and 200 once it is migrated", async () => {
    const dbPath = path.join(dir, "starter.db");
    await boot(dbPath);

    const before = await app.inject("/api/ready");
    expect(before.statusCode).toBe(503);
    expect(before.json()).toEqual({ status: "unavailable" });

    execFileSync(process.execPath, [migrate], {
      env: { ...process.env, AUTH_DB_PATH: dbPath },
    });
    expect((await app.inject("/api/ready")).statusCode).toBe(200);
  });

  it("is 503 when the database cannot be opened, while liveness stays 200", async () => {
    await boot("/dev/null/nope/starter.db");

    expect((await app.inject("/api/ready")).statusCode).toBe(503);
    expect((await app.inject("/api/health")).statusCode).toBe(200);

    const me = await app.inject("/api/me");
    expect(me.statusCode).toBe(500);
    expect(me.json().errorCode).toBe("INTERNAL_ERROR"); // not ENOTDIR
  });
});
