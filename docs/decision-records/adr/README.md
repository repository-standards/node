# ADR index

Architecture Decision Records - the technical *why*. The record test, the lifecycle and the
altitude hierarchy: [decision records (by reference)](https://github.com/repository-standards/core/blob/main/docs/tree/docs-decision-records.md).

| # | Title | Status |
|---|-------|--------|
| [001](ADR-001-picks-ship-as-one-document-not-one-record-each.md) | The technology picks ship as one document, not one decision record each | Accepted |
| [002](ADR-002-npm-package-is-a-notification-not-an-installer.md) | The stack is published to npm as a notification, not an installer | Accepted |

A row's first cell is the number linked to its file, as in
`[001](ADR-001-postgres-over-dynamo.md)`, and the rest is free text.
`scripts/decision-records-check.mjs` cross-checks this table against the files on disk, so
the **link** is what identifies the record; a bare `001` works too, and either form may
carry the prefix (`[ADR-001](...)`).

Add one row per record. Use [`_template.md`](_template.md). Numbers are gapless and
never reused. The slug after the number says what was decided
(`ADR-012-postgres-over-mongo-for-bookings`, not `ADR-012-database`), so the
folder reads without opening a file.
