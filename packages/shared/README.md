# Shared helpers

## Local interface

The package exports messages.ts and log.ts through [src/index.ts](src/index.ts). These reusable validators remain until the milestone 2 note-format port.

## Invariants and side effects

Transport, invite, thread, mode and session exports have been removed. The validators do not read files, capture content or contact a server.

## Verification

From the repository root, run `npm run lint`, `npm run typecheck` and `npm test`.
These commands describe the required checks; see the milestone report for actual results.
