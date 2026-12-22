import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { isEntryPoint } from "./entry-point.ts";

let root: string;
let script: string;

beforeAll(() => {
  root = realpathSync(mkdtempSync(path.join(tmpdir(), "entry-point-")));
  mkdirSync(path.join(root, "with space"));
  script = path.join(root, "with space", "server.ts");
  writeFileSync(script, "");
  symlinkSync(path.join(root, "with space"), path.join(root, "link"));
});

afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("isEntryPoint", () => {
  it("recognises a script whose path contains a space", () => {
    expect(isEntryPoint(pathToFileURL(script).href, script)).toBe(true);
  });

  it("recognises a script started through a symlink", () => {
    const viaLink = path.join(root, "link", "server.ts");
    expect(isEntryPoint(pathToFileURL(script).href, viaLink)).toBe(true);
  });

  it("is false for a module that something else imported", () => {
    expect(isEntryPoint(pathToFileURL(script).href, process.execPath)).toBe(false);
    expect(isEntryPoint(pathToFileURL(script).href, path.join(root, "gone.ts"))).toBe(false);
    expect(isEntryPoint(pathToFileURL(script).href, "")).toBe(false);
  });
});
