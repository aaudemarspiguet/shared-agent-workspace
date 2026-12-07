# Packages

## Local interface

The live workspaces are [cli](cli/README.md) and [shared](shared/README.md). The integration harness lives under tests/integration. The old relay package is retired.

## Invariants and side effects

CLI depends on shared validators. Neither workspace starts a service in this milestone.

## Verification

From the repository root, run `npm run lint`, `npm run typecheck` and `npm test`.
These commands describe the required checks; see the milestone report for actual results.
