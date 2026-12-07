# Shared source

## Local interface

messages.ts contains the retained identifier/reference schemas and pasted-content checks. log.ts retains historical validation and redaction helpers. index.ts exports only these two modules.

## Invariants and side effects

These are legacy helper implementations, not the Stage 1 note contract. There is no automatic log capture. Content heuristics do not establish that arbitrary prose is private or shareable.

## Verification

From the repository root, run `npm run lint`, `npm run typecheck` and `npm test`.
These commands describe the required checks; see the milestone report for actual results.
