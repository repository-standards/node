import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resolveDbPath, resolveSecret, resolveTrustedOrigins } from "./env.ts";

const PUBLIC_SECRET = "starter-dev-only-secret-do-not-deploy-me";

describe("resolveSecret", () => {
  it("falls back outside production, so a fresh clone boots", () => {
    expect(resolveSecret({})).toBe(PUBLIC_SECRET);
  });

  it("refuses production without a private secret", () => {
    const production = { NODE_ENV: "production" };
    expect(() => resolveSecret(production)).toThrow(/BETTER_AUTH_SECRET/);
    expect(() => resolveSecret({ ...production, BETTER_AUTH_SECRET: "" })).toThrow();
    expect(() => resolveSecret({ ...production, BETTER_AUTH_SECRET: PUBLIC_SECRET })).toThrow();
    expect(resolveSecret({ ...production, BETTER_AUTH_SECRET: "private" })).toBe("private");
  });
});

describe("resolveDbPath", () => {
  let root: string;
  let nested: string;

  beforeAll(() => {
    root = realpathSync(mkdtempSync(path.join(tmpdir(), "auth-env-")));
    nested = path.join(root, "workspace/apps/web/.next/standalone/packages/auth/src");
    mkdirSync(nested, { recursive: true });
    writeFileSync(path.join(root, "workspace/pnpm-workspace.yaml"), "");
  });

  afterAll(() => rmSync(root, { recursive: true, force: true }));

  it("is the same file from any depth of the workspace, the standalone build included", () => {
    const expected = path.join(root, "workspace/data/starter.db");
    expect(resolveDbPath({}, nested)).toBe(expected);
    expect(resolveDbPath({}, path.join(root, "workspace/packages/auth/src"))).toBe(expected);
  });

  it("anchors a relative AUTH_DB_PATH at the workspace root, not the working directory", () => {
    expect(resolveDbPath({ AUTH_DB_PATH: "data/other.db" }, nested)).toBe(
      path.join(root, "workspace/data/other.db"),
    );
  });

  it("requires an absolute path outside a workspace instead of creating an empty database", () => {
    expect(() => resolveDbPath({}, root)).toThrow(/AUTH_DB_PATH/);
    expect(() => resolveDbPath({ AUTH_DB_PATH: "data/x.db" }, root)).toThrow(/AUTH_DB_PATH/);
    expect(resolveDbPath({ AUTH_DB_PATH: "/srv/x.db" }, root)).toBe("/srv/x.db");
  });
});

describe("resolveTrustedOrigins", () => {
  it("trusts localhost only outside production", () => {
    expect(resolveTrustedOrigins({})).toContain("http://localhost:3000");
    expect(resolveTrustedOrigins({ NODE_ENV: "production" })).toEqual([]);
  });

  it("takes a comma-separated list", () => {
    const env = { AUTH_TRUSTED_ORIGINS: "https://a.example, https://b.example" };
    expect(resolveTrustedOrigins(env)).toEqual(["https://a.example", "https://b.example"]);
  });
});
