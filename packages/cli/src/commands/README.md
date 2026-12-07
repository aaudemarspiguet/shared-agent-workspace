# Commands

## Local interface

init.ts contains the explicit unavailable-setup response. cli.ts registers it as a hidden compatibility command.

## Invariants and side effects

runInit writes an explanation to stderr and returns exit code 2. It creates no files and installs no hooks.

## Verification

From the repository root, run `npm run lint`, `npm run typecheck` and `npm test`.
These commands describe the required checks; see the milestone report for actual results.
