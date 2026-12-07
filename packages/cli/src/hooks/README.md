# Hooks

## Local interface

io.ts parses JSON input with a bounded stdin wait. inject.ts and stop.ts consume input without action. summary.ts retains local Git metadata helpers; nothing calls them from hooks.

## Invariants and side effects

Hooks do not open transcripts, send requests or persist state. installHooks throws because installation is unavailable. readIntegrationHealth reports unavailable, never healthy.

## Verification

From the repository root, run `npm run lint`, `npm run typecheck` and `npm test`.
These commands describe the required checks; see the milestone report for actual results.
