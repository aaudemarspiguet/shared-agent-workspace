# Hooks

## Local interface

io.ts parses JSON input with a bounded stdin wait. inject.ts and stop.ts consume input without action. summary.ts retains local Git metadata helpers; nothing calls them from hooks.

## Invariants and side effects

Hooks do not open transcripts, send requests or persist state. installHooks throws because installation is unavailable. readIntegrationHealth reports unavailable, never healthy.

## Verification

From the repository root, run `npm run lint`, `npm run typecheck` and `npm test`.
The summary tests cover status parsing and use scratch Git repositories to check
branch/HEAD metadata, tracked/untracked changes and exclusion of SAW files.
See the milestone report for actual results.
