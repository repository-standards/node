# Backlog

The work ledger for this repository. An item earns a row when it has evidence - what was
observed, not what someone suspects. Statuses: `todo` / `doing` / `blocked` / `done`. Drop
`done` rows when a release is cut.

Technology picks do not belong here. A pick that should change is a change to
[`DECISIONS.md`](DECISIONS.md) with its reasoning; this file holds work on the repository.

## Epic: This repository as an adopter of its own standard

| Id | Title | Owner | Why | DoD | Status |
|---|---|---|---|---|---|
| SELF-2 | A stack manifest is invisible until a core manifest arrives | architect | The verifier merges `stack.manifest.json` only inside a branch already guarded by the core manifest being present. Before this alignment, this repository carried a stack manifest with twelve file entries and one guard, and the verifier read none of them - it reported against its five-check built-in skeleton and said so. The published claim is one drift number across both layers; for a repository holding only the technology layer, the count is silently zero of it | either the verifier reads a stack manifest on its own and says what it can and cannot check without the core layer, or the claim is narrowed to adopters of both. Whichever is chosen is recorded, so the next reader does not rediscover it | todo |
| SELF-10 | Read the answers the agent gave in the owner's place | architect | On 2026-12-20 the owner asked the agent to settle the open decisions, so nobody has read the results as their own. Three ledger points rest on it: `adopt.backlog` (each row names the role that must act), `spec.scope` and `spec.acceptance`. For `specs/stack-contract/spec.md`, four of the five acceptance criteria were run against a throwaway adopter and held. The fifth, the update delta, was only read against the update skill, which says the same | a person confirms or changes the rules in the three specs and the row attribution, the `[NEEDS REVIEW]` lines come out, and the ledger rows move to `human` | todo |
| SELF-11 | Give the manifest a way to say "this path, or one per workspace package" | architect | `vitest.config.ts` is now optional because the schema cannot express where a monorepo really configures the test tiers: `required: true` manufactured drift for a repository that satisfies DECISIONS#9 in nineteen places instead of one, and `altPaths` takes literal paths, not globs. Optional is the honest reading of a check the schema cannot make, but it also stops asking - a repository with no tiers anywhere now passes the same way. The expressiveness is the core's (`scripts/self-verify.mjs` and the manifest schema), so this is a request to make there, not a change to make here | the core's manifest can express a per-package satisfying path, or records that it will not; if it can, this entry goes back to required with that spelling | todo |
| SELF-13 | Hear about new core versions through the core package | architect | The 1.0.38 update removed `standards-update-watch.yml`, the only thing that told this repository a newer core existed; the core now announces versions only through `@repositorystandards/core` (standard ADR-068). The `adopt.tracking` answer was taken provisionally by the agent as the recommended one, pin the package. It could not land in the same change: core 1.0.38's npm publish run failed with E404 on 2026-12-21, so npm's latest is 1.0.37 and an exact pin would leave `check` red against `.standards-version` 1.0.38. The devDependency stays out of what consumers of `@repositorystandards/node` install | once 1.0.38 is on npm, `package.json` pins `@repositorystandards/core` exactly as a devDependency with a committed lockfile, a dependency bot watches npm devDependencies at the root, `spec-guard.yml` runs `npx repository-standards check` and it is green, and a person confirms the answer so the `adopt.tracking` ledger row moves to `human` | blocked |

## Alignment scope

The count Gate 5 asks for: what stands between this repository and a complete record of
itself, not how much of the standard it has taken. Recomputed whenever a row above closes or a
new one lands - if this ever disagrees with the table above it, the table is right and this is
stale.

```
architecture decisions ........ 0
process & policy ............... 1
engine gaps ..................... 2
elicitation confirmations ...... 1

4 tasks to full alignment
```

| # | Item | Owner role |
|---|---|---|
| 1 | SELF-2 - make the stack manifest visible without waiting on the core manifest | architect |
| 2 | SELF-10 - read the answers the agent gave in the owner's place | architect |
| 3 | SELF-11 - give the manifest a way to say "this path, or one per workspace package" (the core's to build) | architect |
| 4 | SELF-13 - hear about new core versions through the core package (blocked on core 1.0.38 reaching npm) | architect |
