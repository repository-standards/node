# Backlog archive

<!-- Where a closed row goes (standard ADR-051). Closing a row is a relocation, not a deletion: a
     closed row is often the only place a finding was ever written down - a control that
     turned out to protect nothing, a design killed by a probe, an answer of "correct as
     built, nothing to change" that produced no commit and so never reached the changelog.

     The row moves here at the release cut, by whoever cuts the release, and its content
     moves first: the finding to a record, a spec or a dossier; what shipped to the CHANGELOG.
     A finding that closes off a design ("we cannot, the platform answers 403") is a decision,
     not behaviour - a record has to name what would reopen it, and a spec line does not.
     `where` names what the content became - that is the whole point of the file, and
     `scripts/backlog-archive-check.mjs` fails a row that arrives without one.

     This archive holds the row and a pointer, never prose of its own. Two copies of a finding
     rot in two places; an index into one copy does not.

     Group by release heading. If it outgrows one file, the headings are where it splits.

     A repo that has closed nothing does not need this file - delete it until the first row
     moves, and the guard skips itself in the meantime. -->

## 0.4.0 - 2026-12-21

| id | title | type | where |
|---|---|---|---|
| `SELF-1` | Decide how a stack repository satisfies its own stack manifest | task | [`standard.manifest.json`](../standard.manifest.json) - the four `kind: "file"` exceptions naming `starter/<path>` |
| `SELF-3` | Name this stack's own prerequisites where a reader will find them | task | [`SHIPPED.md`](../SHIPPED.md) - the prerequisites table |
| `SELF-4` | Decide what a red heartbeat costs | task | [`specs/reference-implementation/spec.md`](../specs/reference-implementation/spec.md) - 14 days, then the claim comes down |
| `SELF-7` | Declare the `check:all` guard's prerequisites once the core supports them | task | [`stack.manifest.json`](../stack.manifest.json) - the `stack-check-all` guard's `requires` |
| `SELF-6` | The summary table and the numbered sections disagree about what the picks are | task | [`docs/facts.json`](facts.json) and the summary table in [`DECISIONS.md`](../DECISIONS.md) |
| `SELF-5` | Say what a partial adoption's resting state is | task | [`specs/adoption-path/spec.md`](../specs/adoption-path/spec.md) and [`ADAPTING.md`](../ADAPTING.md) - finished means drift 0 |
| `SELF-8` | Decide this repository's manifest profile - `core` or `scale` | task | [`docs/adoption-provenance.md`](adoption-provenance.md) - the profile row, `core` confirmed |
| `SELF-9` | Confirm backlog row attribution style | task | [`docs/adoption-provenance.md`](adoption-provenance.md) - the backlog-attribution row |
| `SELF-12` | Cut the first version and publish `@repositorystandards/node` | task | [ADR-002](decision-records/adr/ADR-002-npm-package-is-a-notification-not-an-installer.md), accepted; the cut is [`VERSION`](../VERSION) 0.4.0 |
| `SELF-13` | Hear about new core versions through the core package | architect | [`.github/workflows/spec-guard.yml`](../.github/workflows/spec-guard.yml) runs `repository-standards check` against the exact `@repositorystandards/core` devDependency in [`tools/standards/package.json`](../tools/standards/package.json); [`.github/dependabot.yml`](../.github/dependabot.yml) opens the bump; the tracking row in [`docs/adoption-provenance.md`](adoption-provenance.md) |
