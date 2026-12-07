# Shared note contract

## Local interface

[src/index.ts](src/index.ts) exports version 1 note and API schemas, association
types, canonical hashing and privacy checks. The public wire contract is
[notes-v1.md](../../spec/notes-v1.md); its JSON Schema is generated from Zod.
The legacy message and automatic run-log schemas have been retired.

## Invariants and side effects

`checkNote` and `parseNoteJson` reject whole unsafe notes. Use them before upload
or outbox publication; schema parsing alone does not run privacy or byte checks.
Diagnostics contain only paths, fixed rules and counts. The patterns are finite
and do not classify arbitrary personal prose. The library performs no capture,
file I/O or network calls. The separate build script writes only the generated
schema, or checks its exact bytes with `--check`.

Request hashes preserve the original client JSON, including offline task aliases;
they are distinct from mutable stored note bodies. Server authorization and
database/Git relationships must be enforced by their later implementations.

## Verification

From the repository root run `npm run spec:check`, `npm run lint`,
`npm run typecheck` and `npm test`. Run `npm run spec:build` to regenerate.
These commands describe required checks; see the milestone report for results.
