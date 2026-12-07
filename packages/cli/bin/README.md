# CLI entry point

## Local interface

`saw.js` registers tsx and imports ../src/cli.ts. The package bin points here.

## Invariants and side effects

This is an executable ESM launcher and requires Node and installed dependencies. It does not start a daemon.

## Verification

From the repository root, run `npm run lint`, `npm run typecheck` and `npm test`.
These commands describe the required checks; see the milestone report for actual results.
