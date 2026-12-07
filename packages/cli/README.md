# Command-line tool

## Local interface

The CLI is a runnable Stage 1 shell. `--help` and `--version` work. Product commands are unavailable. See [source](src/README.md) and [entry point](bin/README.md).

## Invariants and side effects

Retired commands return 2. Compatibility hooks parse and discard input, return 0, and emit nothing. No network, transcript access or automatic capture occurs.

## Verification

From the repository root, run `npm run lint`, `npm run typecheck` and `npm test`.
These commands describe the required checks; see the milestone report for actual results.
