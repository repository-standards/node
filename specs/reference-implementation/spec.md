# Reference implementation

**Spec tier:** behavioral
**Serves:** `Greenfield starter`, `Reader deciding`, `Stack maintainer`
**Success metric:** the weekly boot run is green, and its last green run is recent enough
that "it works" is a result rather than a claim.
**Status:** in-refinement

<!-- Tier justification (R9): the deliverable is a whole application, and its own three test
     tiers plus the boot workflow are the acceptance criteria a buildable spec would restate.
     Restating them here would create a second source of truth that rots against the first.
     What this spec owns is why the tree exists and what it must keep proving. -->

> [NEEDS REVIEW] heartbeat rule, job stories and acceptance criteria drafted by the agent on 2026-12-20, at the owner's request. Backlog: SELF-10.

## Purpose

Turn the picks from an argument into a running thing, so that every claim in
[stack-decisions](../stack-decisions/spec.md) has a working demonstration a reader can boot
rather than a description they must believe.

## Job stories

- **JS-1.** When I start a repository from this tree, I want proof that it still boots, so I can
  build on it without testing the picks myself.
  - GIVEN a change or the weekly schedule WHEN the boot workflow runs THEN the marquee journey
    passes against real dependencies. (AC: Boots on every run)
- **JS-2.** When the weekly run goes red, I want to know how long I have and what it costs, so I
  can fix it before the claim is false.
  - GIVEN a heartbeat red for more than 14 days WHEN the maintainer acts THEN the claim comes
    down and the core is asked to delist the stack. (AC: Red heartbeat)

## Scope

[`starter/`](../../starter) - a pnpm workspace holding `apps/web` (Next.js), `apps/api`
(Fastify) and `packages/auth`, behind one proxy, with sign-up reaching a dashboard; three
test tiers (unit and integration under Vitest, end to end under Playwright); real
dependencies in Docker rather than mocks; and a local Lighthouse perf budget.

The boot workflow [`.github/workflows/starter-boot.yml`](../../.github/workflows/starter-boot.yml)
is in scope because it is what makes the tree evidence: a run on every change, plus the weekly
heartbeat [`starter-boot-weekly.yml`](../../.github/workflows/starter-boot-weekly.yml) that
calls the same job, exercising the supply-chain policy, the integration tier against the real test
stack, and the marquee journey end to end.

## Out of scope

- **Being a template to copy.** Copying the tree is how a repository ends up carrying
  decisions nobody made for it. Reading it is invited; adopting it goes through
  [adoption-path](../adoption-path/spec.md).
- **A Dockerfile or a deploy target.** Deliberately absent: a starter that faked one would
  boot on nothing. The shape ships - standalone output, plain node process, stdout logging,
  env-only config - and the target is a decision the adopter records.
- **A datastore or query layer.** Same reasoning, recorded in the picks.

## Core concepts

- **The marquee journey** - sign-up through to a dashboard. It is the one path that must work
  end to end for the tree to count as booting.
- **The heartbeat** - the scheduled weekly run. A reference implementation that only builds
  when someone touches it is a claim with no pulse, and the core's stack policy makes a live
  boot CI a condition of staying listed.
- **Real dependencies** - the integration tier runs against a Docker test stack rather than
  mocks, because a mock proves the mock.

## Behaviour

- The marquee journey passes on every change and on the weekly schedule. A red heartbeat is a
  claim this repository can no longer make, not a flaky test to re-run.
- The `Stack maintainer` acts on a red heartbeat, and has 14 days from the first failed
  scheduled run - long enough to see the next weekly run. A scheduled run that did not happen
  counts as failed: GitHub switches off schedules in a quiet repository, and it had switched
  this one off by 2026-12-20 without turning anything red.
- The schedule lives in its own workflow file. GitHub disables the whole file that carries it,
  and `boot` is a required check: in one file, a quiet repository could merge nothing.
- A heartbeat still red after 14 days costs the claim. The maintainer removes "boot-verified"
  from the pages that say it and opens an issue in the core asking for this stack to be
  delisted. Delisting itself is the core's decision, because the registry is the core's file.
  Both are undone by the first green scheduled run.
- The journey runs twice: against the dev servers, and against the production build started
  the way a deployment starts it (`pnpm start`: schema migration, then the standalone web
  server and the API). A build that compiles and does not serve is a red boot.
- The production start refuses to run on the public development secret, and outside a workspace
  it refuses to run without an absolute `AUTH_DB_PATH`. Both apps resolve the database to the
  same file whatever directory they start from.
- `/api/ready` answers 503 until the database answers and holds the schema; `/api/health` says
  only that the process is up.
- The rate limit is per client. The client's address comes from `X-Forwarded-For`, believed only
  from the proxies in `TRUST_PROXY`.
- A mistake the tree can catch early fails early: syntax Node cannot strip fails the typecheck,
  a type error in `e2e/` or a root config fails `check:all`, a taken API port fails `pnpm dev`,
  and a build is never served from cache for a different `API_ORIGIN`.
- A pick that changes in [`DECISIONS.md`](../../DECISIONS.md) changes here in the same change,
  or the two disagree and the argument stops being evidence.
- The supply-chain policy is exercised rather than declared - the run checks that the cooldown
  and the exact-save survived, not merely that the file exists.
- The starter's `renovate.json` puts bumps of `@repositorystandards/core` and
  `@repositorystandards/node` in a PR of their own, never in the grouped minor/patch one. It
  carries no rule for `.standards-version`: the npm packages are the only tracking path. The
  boot workflow does not exercise Renovate, so a change to that rule is proven by a local dry
  run, not by the boot.
- The tree stays small enough that a framework major is a contained change. Growth that makes
  the reference implementation expensive to keep green is the failure mode, not a milestone.

## Acceptance criteria

- **Boots on every run** - Given the starter as committed, when `starter-boot.yml` runs on a
  change or `starter-boot-weekly.yml` calls it on the schedule, then sign-up through to the dashboard passes end to end.
- **The build boots** - Given `pnpm build`, when `pnpm start` runs with a private
  `BETTER_AUTH_SECRET`, then the same journey passes and static files are served.
- **No public secret in production** - Given `BETTER_AUTH_SECRET` unset or equal to the
  development value, when a production server starts, then it exits non-zero naming the variable.
- **Not ready without a schema** - Given a fresh database, when `/api/ready` is called, then it
  answers 503, and 200 after `pnpm db:init`.
- **One client cannot lock out another** - Given a client over the rate limit, when a client with
  another address calls through the web app, then it is served, and the first gets 429 with
  `RATE_LIMITED`.
- **Red heartbeat** - Given a scheduled run that failed or did not happen, when 14 days pass
  without a green scheduled run, then no page here says "boot-verified" and an issue in the core
  asks for delisting.

## Open questions

- Nothing alerts anyone when the scheduled run stops happening. A failed run sends GitHub's own
  notification; a missing one is only noticed by looking at the workflow's page.

## Not doing

- Multiple reference implementations per adoption mode. Backend-only and friends are
  subtractive adoption modes over this one tree, never sibling trees.
