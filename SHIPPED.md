# What ships, and what to do with it

An adopting repository receives these paths. The reference copy of each lives in
[`starter/`](starter/README.md), and the per-entry migration notes - what to do when you
already have your own - are in [adapting](ADAPTING.md).

Two words carry the meaning in the last column. **Copy as-is** means the file is the
decision; changing it is deviating, and deviating is fine if you record it. **Merge into
yours** means the substance is a block inside the file, not the whole file: your globs,
your job names, your paths stay yours.

**Required** means the verifier counts its absence as drift - not that you must take it
today. A repository part-way through one of the migrations in [adapting](ADAPTING.md)
records the entry as an exception naming the step it is on, and deletes the exception when
the step lands; that is the migration's visible state, not a way around the check.

| Path | What it is | How to take it |
|---|---|---|
| `.nvmrc` | the Node version pin - one runtime, no drift between machines | copy as-is &middot; required |
| `biome.json` | lint + format, one tool - the reference copy encodes the strictness the picks assume | merge into yours &middot; required |
| `tsconfig.base.json` | strict TypeScript base every package extends | merge into yours &middot; required |
| `pnpm-workspace.yaml` | workspace globs + the supply-chain policy (release-age cooldown, allowed build scripts, save-exact) - the policy block is the point | merge into yours &middot; required |
| `vitest.config.ts` | unit and integration tiers as separate Vitest projects - at the root, or in a workspace package (`packages/*/`, `apps/*/`) that configures them itself; expected wherever vitest is a dependency | merge into yours &middot; optional |
| `playwright.config.ts` | the e2e tier - real browser journeys against the running app | merge into yours &middot; optional |
| `docker-compose.test.yml` | ephemeral real dependencies for integration/e2e - not mocks | copy as-is &middot; optional |
| `perf/` | local Lighthouse perf-budget runner - report-only, committed baseline + dated history, no external upload; edit config.mjs routes | copy as-is &middot; optional |
| `scripts/perf-budget.sh` | local perf env prep (seed/build/start) - copy, then adapt its SEED/BUILD/START hooks to your stack | copy as-is &middot; optional |
| `renovate.json` | dependency updates as reviewed diffs, riding the same 7-day cooldown - and the pinned `@repositorystandards/*` packages, bumped in a PR of their own | merge into yours &middot; optional |
| `.github/workflows/ci.yml` | hardened least-privilege CI template | merge into yours &middot; optional |
| `.github/workflows/e2e.yml` | the e2e tier in CI, against the docker test stack | merge into yours &middot; optional |

## What gets checked

The same engine that verifies the standard verifies this layer, and reports one drift
number across both. These are what it runs here:

| Runs | Proves |
|---|---|
| `pnpm check:all` | format + types + lint green - the stack's own quality gate counted in the same drift number. While `package.json` has no `check:all` script the guard skips without calling pnpm: a `node_modules` holding nothing but the package below is no reason to run, or reinstall, a toolchain |
| the manifest's `requiredKeys` on `pnpm-workspace.yaml` | the supply-chain policy block (release-age cooldown, save-exact, no unreviewed lifecycle scripts) survived the merge, not just the file - the engine reads the three keys directly, no pnpm on PATH required |

## What has to be installed for those checks to run

Layer 1's [prerequisites page](https://github.com/repository-standards/core/blob/main/docs/method/prerequisites.md)
lists what every guard needs: Node, git, bash and jq. This stack adds two rows to that
table, both for `check:all` alone. The `requiredKeys` check reads the three keys directly
and needs neither.

| Tool | Why | Without it |
|---|---|---|
| **pnpm** on `PATH` | `stack-check-all` runs `pnpm check:all`: format, types and lint against the actual code, a real toolchain run that no config-file read can stand in for | the guard is reported `NOT RUN` ("pnpm is not on PATH"), counted as neither drift nor adoption, and named in the verdict |
| **a completed `pnpm install`** at the repository root - the full tree, network required at least once | every workspace package's dependencies have to be present for the types and lint passes to mean anything, so no partial install satisfies it | the guard is reported `NOT RUN` ("node_modules is absent from this repo"). Only the directory's presence is checked: an install interrupted halfway leaves `node_modules` behind, the guard runs, and its failure counts as drift |

That is a materially larger ask than the core's four tools. The core's set is installed once
per machine; this one is per checkout, and the first run needs the network.

## Staying current

Adopting needs no npm: the agent reads the standard and this layer and adapts your
repository, and that stays true. **Tracking new versions goes through npm, and only through
npm.** The standard is distributed as two packages - `@repositorystandards/core` for the
standard itself and `@repositorystandards/node` for this layer. Each is a **notification, not
an installer**: installing or bumping it changes nothing in your repository, and a new version
is never just a bump - it always means running the update. A repository that adopted without
the packages gets no notification at all; it finds out about a new version by looking.

1. Add both as exact devDependencies, no `^` or `~`: `@repositorystandards/core` at the
   version your `.standards-version` records, `@repositorystandards/node` at the `version`
   in your `stack.manifest.json`.
2. Let your dependency bot (Renovate or Dependabot) cover npm devDependencies, so it opens a
   PR when a newer version of either is published.
3. Run both checks in CI: `npx repository-standards check` (core, against
   `.standards-version`) and `npx repository-standards-node check` (this layer, against
   `stack.manifest.json`). Each fails while the recorded version and the installed package
   differ.
4. A red check on the bot's PR means: run the `update-to-latest` skill on that branch. It
   applies the core's delta and this layer's, adapted to your repository, and records the new
   versions; the checks go green when it has. **Never merge a bare bump** - the version would
   move while nothing it stands for arrived.

The two packages ride separate clocks, so a bump of one does not imply the other. If you
adopted only the core, pin only the core.

### Moving an existing adoption onto the packages

A repository that adopted before the packages existed, and was told about new versions by the
`standards-update-watch` workflow or a `.standards-version` rule in `renovate.json`:

1. If you are behind, run `update-to-latest` first, so the recorded versions are current.
2. Install both packages exactly, at the versions you now record:
   `pnpm add -D --save-exact @repositorystandards/core@<.standards-version> @repositorystandards/node@<stack.manifest.json version>`.
3. Add both `check` commands to CI, as in step 3 above.
4. Delete `.github/workflows/standards-update-watch.yml` and, from `renovate.json`, the
   `customManagers` entry that reads `.standards-version` - both are retired. Point the
   rule that kept standards bumps out of the grouped PR at the two package names instead, as
   the reference copy in [`starter/renovate.json`](starter/renovate.json) does.
5. Make sure the dependency bot is enabled for npm devDependencies. From here on, a bump PR
   plus a red check is the whole signal.

## What is not here

No Dockerfile and no deploy target. That is the least portable decision a repository makes,
and a starter that faked one would boot on nothing. The shape ships instead - standalone
output, plain node process, stdout logging, env-only config - and the target is a decision
you record. [The decisions](DECISIONS.md) says what that record has to cover.
