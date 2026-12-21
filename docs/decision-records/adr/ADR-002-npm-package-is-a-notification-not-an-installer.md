# ADR-002: The stack is published to npm as a notification, not an installer

| | |
| --- | --- |
| **Status** | Accepted (2026-12-21, by the author - drafted by the agent while the work was delegated, then confirmed) |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka |
| **Decided by** | the author |
| **Tags** | distribution, staying-current, stack-contract |

## Context

An adopter learns about a new version of this layer only if someone reads this repository.
Applying one is never mechanical: `update-to-latest` merges each entry's delta three-way into
files the adopter has adapted, so there is no installer that could do it. What was missing is
the signal, in the channel adopters already watch - their dependency bot. The core makes the
same move for the standard (`@repositorystandards/core`), and this layer rides its own clock
(standard ADR-022), so it needs its own package.

## Options considered

- **A - No package; adopters watch the repository.** Nothing to build, and nothing tells
  anyone.
- **B - A package that installs or applies the stack.** Rejected: a bump that rewrites
  adapted files is the blind re-scaffold `update-to-latest` forbids.
- **C - A package that only notifies (chosen).**

## Decision

1. `@repositorystandards/node` is published from this repository. Its version is `VERSION`,
   stamped into a `0.0.0` placeholder at publish time by `.github/workflows/npm-publish.yml`,
   which runs on every push to `main` and publishes only a version npm does not have yet.
2. Adopters pin it exactly as a devDependency. Its `repository-standards-node check` bin
   compares the `version` in the adopter's node stack manifest with the installed package and
   fails while they differ, so the bot's bump PR stays red until `update-to-latest` has run
   on that branch. It never writes. **A new version is never just a bump** - the package
   description, the check's message and [`SHIPPED.md`](../../../SHIPPED.md) all say so.
3. `stack.manifest.json`'s `version` restates `VERSION` on purpose, since it is the copy an
   adopter carries; the publish job refuses to publish while the two differ.
4. The package ships the bin, the manifest and the documents an agent reads to apply a
   release (`DECISIONS.md`, `ADAPTING.md`, `SHIPPED.md`, `CHANGELOG.md`), not `starter/`:
   npm does not carry a `.gitignore` through a tarball as-is, so the copy would be silently
   incomplete, and the update reads the reference copies from this repository at the
   recorded commit anyway.
5. `stack-check-all` skips with a printed reason, and never calls pnpm, while `package.json`
   has no `check:all` script. Without that, installing this package created the
   `node_modules` the guard's `requires` waits for, and the guard then failed and let pnpm
   reinstall the tree and write a `pnpm-lock.yaml` in a repository that never asked for one.
   The core's verifier, which this repository may not edit, counts the skip as a pass; a
   `requires` kind for a missing script would make it `NOT RUN` instead, and belongs in the
   core.
6. Adopting needs no npm, and stays possible without it. **Tracking** new versions goes
   only through the packages: pinning both `@repositorystandards/core` and this one, with
   both `check` bins in CI, is the one path every adopter-facing document names. The older
   notifications - the `standards-update-watch` workflow and the `.standards-version` regex
   manager in `starter/renovate.json` - are removed, so a repository without the packages
   gets no notification and checks for new versions by hand.

## Consequences

- Positive: an adopter hears about each release where they already review dependencies, and
  the red check carries the instruction.
- Negative: every release now has to move `VERSION` and the manifest's `version` together,
  and the first publish is manual - npm accepts a trusted publisher only for a package that
  already exists. A pull request here never bumps the version, so the maintainer cuts one
  before that first publish: `main` holds changes since 0.3.1 that were never released.
- Follow-ups: a `requires` kind in the core that turns the skip into `NOT RUN`.

## Confirmation

The publish job's version-equality step, the `stack-contract` spec's acceptance criteria "A
bump is not the update" and "No toolchain, no pnpm", and the check's own exit codes.

## Revisit when

npm stops being where Node adopters' dependency bots look, or the core changes how
`update-to-latest` records a stack's version - the check reads that field.

## Related

Standard ADR-022 (a stack rides its own clock), standard ADR-025 (staying current is a
notification, never a lock), ADR-001.
