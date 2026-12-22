// Root Playwright config - e2e is orchestrated from the root (DECISIONS.md #9) so
// `pnpm test:e2e` is one self-contained command. Specs live in the top-level e2e/
// workspace package because a journey crosses app and service boundaries.
//
// Two targets. The default boots the DEV servers (`pnpm dev`), so e2e is zero-config on a
// fresh clone. `pnpm test:e2e:built` runs the same journeys against the production build
// (`pnpm build` first) - the one CI gates on. E2E_BASE_URL skips the local boot entirely.

import { randomBytes } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

const isCI = !!process.env.CI;
const isBuilt = process.env.E2E_TARGET === "built";

export default defineConfig({
  testDir: "./e2e/tests",
  // On CI: deterministic ordering + a retry for transient network flake. Locally: fast,
  // parallel. Flaky tests are quarantined with an owner, never retried to green.
  workers: isCI ? 1 : undefined,
  retries: isCI ? 1 : 0,
  forbidOnly: isCI, // a stray test.only must never pass CI silently
  reporter: isCI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000",
    // Artifacts on failure only - a red run is debuggable without a local repro.
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Skip the local boot when E2E_BASE_URL points at a deployed environment.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: isBuilt ? "pnpm start" : "pnpm dev",
        // Through the web app to the database, so both servers are up before the first test.
        url: "http://127.0.0.1:3000/api/ready",
        // A reused server could be the dev one, and the run would not test the build.
        reuseExistingServer: !isCI && !isBuilt,
        env: isBuilt
          ? {
              // A production boot refuses the development secret and trusts one origin.
              BETTER_AUTH_SECRET: randomBytes(32).toString("base64"),
              BETTER_AUTH_URL: "http://127.0.0.1:3000",
            }
          : {},
        timeout: 180_000,
        // Playwright's default SIGKILL stops turbo alone: turbo runs each dev task in its own
        // process group, so web and api would keep :3000/:4000 and the next local run would
        // reuse them. SIGTERM lets turbo stop them first.
        gracefulShutdown: { signal: "SIGTERM", timeout: 10_000 },
      },
});
