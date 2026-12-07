# Shared source

## Local interface

`note.ts` defines strict notes, conditional patch shapes, canonical hashes and
an opaque future-export reader. `note-checks.ts` combines schema/byte checks,
secret rules and the ported code-paste detector. `redact.ts` counts rejections;
it never constructs a partially redacted note. `api.ts` distinguishes live,
deleted and invalidated handoff records and defines task/lookup responses.
`merge-link.ts` defines revision-bound bindings and merge evidence labels.
`index.ts` exports these modules.

## Invariants and side effects

The shared code reads no transcript, file, environment credential or network.
Request checks reject URL-shaped references even when URL parsing fails, across
all request kinds. Pasted prose labels remain ordinary references, including
leading non-breaking/em spaces. Detection does not rewrite submitted values.
Writers must use the complete checks before storage/upload. JSON Schema and Zod
structure checks alone cannot establish privacy, authorization, database
relationships or the truth of a code association. Hash original requests before
default expansion or task normalization. Do not serialize raw Zod exceptions
into an API error or log. Cleared stubs cannot contain normal note prose.

## Verification

From the repository root run `npm run spec:check`, `npm run lint`,
`npm run typecheck` and `npm test`.
