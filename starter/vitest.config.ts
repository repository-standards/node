// Root Vitest config - the unit/integration split lives here so both tiers share one
// coverage and env setup, and `pnpm test:unit` / `pnpm test:integration` are one command
// each. See ../DECISIONS.md #9.

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Two named projects so the file-name convention is the tier boundary:
    // *.integration.test.ts needs the Docker test-stack; everything else is pure unit.
    projects: [
      {
        test: {
          name: "unit",
          environment: "node",
          include: ["**/*.test.ts"],
          exclude: ["**/*.integration.test.ts", "**/node_modules/**", "**/dist/**", "**/.next/**"],
        },
      },
      {
        test: {
          name: "integration",
          environment: "node",
          include: ["**/*.integration.test.ts"],
          exclude: ["**/node_modules/**", "**/dist/**", "**/.next/**"],
          // Real dependencies are stateful - keep integration files serial within a file
          // and let the test-stack (per-run, disposable) absorb cross-file parallelism.
          fileParallelism: false,
        },
      },
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      // Without `include` only files a test happened to import are counted, and the number
      // flatters itself. These are the modules the unit tier owns; pages, route handlers and
      // the database are proven by the integration and e2e tiers.
      include: ["apps/api/src/**/*.ts", "apps/web/src/lib/**/*.ts", "packages/auth/src/env.ts"],
      // Just under what the suite measured when this was set. Raise it as the suite grows.
      thresholds: { statements: 55, branches: 60, functions: 65, lines: 55 },
    },
  },
});
