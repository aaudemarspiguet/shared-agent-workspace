# Shared note format review

- [P1] Detect normalized URLs before skipping request credential checks — [note.ts:75](../../../packages/shared/src/note.ts:75). A valid question note with `request: {kind: "gh_issue", ref: " https://user:pass@example.test"}` returns `ok: true` from `checkNote`; the same reference without the leading space returns `invalid_note`. `new URL` accepts the whitespace-prefixed reference as a URL, but the raw anchored `scheme://` guard returns before userinfo, HTTPS and credential-query validation. The secret scanner does not catch this userinfo. Consequently an ordinary pasted issue link can publish credentials despite the format's explicit URL-userinfo prohibition. This is a bypass of an implemented supported check, distinct from accepted arbitrary-private-prose risk. Detect URL references with parser-consistent normalization (without changing the submitted value), then run the same URL checks for non-`url` request kinds. Add whole-note fixtures for leading whitespace and equivalent parser-recognized URL spellings.

- [P2] Require seconds in UTC RFC3339 timestamps — [note.ts:21](../../../packages/shared/src/note.ts:21). `checkNote({...validQuestion, client_created_at: "2026-12-07T12:00Z"})` returns `ok: true`. Zod 3.25.76's default `datetime()` permits omitted seconds, while the approved format explicitly requires RFC3339 and the generated schema publishes `format: "date-time"`. A note accepted by the complete shared checker can therefore fail an independent conforming format reader. The shared timestamp schema also validates server metadata. Add an explicit seconds requirement while retaining UTC-only and optional fractional seconds; cover the minute-only rejection and valid fractional-second forms.

- [P2] Permit dots at the end of intermediate branch components — [api.ts:30](../../../packages/shared/src/api.ts:30). `git check-ref-format --branch feature./work` succeeds, but `ResolveTaskRequestSchema.safeParse({branch: "feature./work"}).success` is false because every slash component is forbidden from ending in a dot. Git prohibits the complete ref from ending in a dot; it permits an intermediate component to do so. Task resolution therefore rejects an existing valid branch, preventing its task/offline proposal from using the shared API contract. Apply the trailing-dot check to the whole name, while retaining component-specific leading-dot and `.lock` checks; add valid `feature./work` and invalid `feature/work.` controls.

## Coverage evidence

Read the complete EGM Lite skill, including Section 4, and `docs/codex.md` at the supplied installed paths. This reviewer was dispatched with native `fork_turns: "none"`; exclusion of host instruction files is not proven. No conversation history or memory was retrieved.

Read `intake.md`, the complete `inventory.json`, every tracked-patch header, and the complete format-owned tracked hunks/deletion bodies. Per the parent's scope clarification, unrelated cleanup deletion bodies and design/research diff bodies are assigned to the other reviewers; semantic coverage of those bodies is not claimed here. Read the current approved `docs/designs/saw-intent-notes.md` in full, `docs/designs/research/stage1_decisions.md`, `docs/designs/research/stage1-file-boundary.md`, root `README.md`, `packages/README.md`, and both shared README contracts. A truncated initial bulk read was replaced with smaller/full or whitespace-compacted reads.

All 27 primary inventory entries were read. The 17 current files were:

- `packages/shared/package.json`
- `packages/shared/src/index.ts`
- `packages/shared/README.md`
- `packages/shared/scripts/build-spec.ts`
- `packages/shared/src/README.md`
- `packages/shared/src/api.ts`
- `packages/shared/src/merge-link.ts`
- `packages/shared/src/note-checks.ts`
- `packages/shared/src/note.ts`
- `packages/shared/src/redact.ts`
- `packages/shared/tests/api-contract.test.ts`
- `packages/shared/tests/note-checks.test.ts`
- `packages/shared/tests/note.test.ts`
- `packages/shared/tests/redact.test.ts`
- `packages/shared/tsconfig.check.json`
- `spec/note.v1.json` (complete parsed/whitespace-compacted JSON)
- `spec/notes-v1.md`

The ten deleted entries were read completely in `tracked.patch`: `packages/shared/src/{frames,invite,log,messages,modes,sessions,threads}.ts`, and `packages/shared/tests/{boundary,sessions,threads-modes}.test.ts`. Current primary file SHA-256 values were rechecked against the inventory and all matched. There are no unread primary entries.

Cross-scope context included root and CLI manifests; the relevant lockfile workspace and Zod/generator records; root/base/shared TypeScript configuration; root Vitest and CI configuration; CLI exports and retained configuration/Git-metadata helpers. A repository search confirmed no current production caller invokes the newly added note checks; capture/server callers are later milestones. Review did not demand future storage, capture, authorization, GitHub or release behavior.

## Checks and probes

- `node node_modules/vitest/vitest.mjs run packages/shared/tests`: **passed**, four files / 99 tests. Escalated execution was needed for Vitest's temporary configuration cache in this read-only checkout.
- `node --import tsx packages/shared/scripts/build-spec.ts --check`: **passed**, no output or schema writes.
- `node node_modules/typescript/bin/tsc --noEmit -p packages/shared/tsconfig.check.json`: **passed**, no output.
- Read-only Node/tsx probes exercised UTC minute/second/fractional timestamps, an invalid leap date, request URL userinfo/credential query handling, percent-encoded query keys, leading-space/noncanonical URL forms, and Git-valid versus rejected branch names. They reproduced the three findings above. HTTPS links without unsafe components and the ordinary branch control passed; reversed branch trailing-dot and `.lock` controls failed as expected.
- Initial npm script attempts failed in sandboxed Git Bash with `NtCreateDirectoryObject ... 0xC0000022`; direct Node commands avoided that environmental failure. A first Vitest `--project packages/shared` filter matched no project (actual name is `@saw/shared`); the file-filter invocation above ran the intended tests. A Python JSON-Schema differential check was not run because `jsonschema` is not installed; no dependency was installed. The timestamp finding is grounded in the declared RFC3339/generated `date-time` contract and actual shared-validator acceptance, not a claimed third-party validator run.

Limitations: no Linux execution or CI result was observed, and no future native package installation/server/capture/GitHub flow was exercised. Residual private-prose risk is accepted and was not reported as a defect. Only this review artifact was written; application files, tests, design documents and Git state were not changed.

## Reproduction command

Run from `C:/Users/amogh/.codex/worktrees/saw-stage1/rfc-wt` in PowerShell. This reads schemas and runs Git's format checker; it changes no application files.

```powershell
@'
import { checkNote } from './packages/shared/src/note-checks.ts';
import { ResolveTaskRequestSchema } from './packages/shared/src/api.ts';
import { execFileSync } from 'node:child_process';
const n = {
  schema_version: 1,
  id: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
  task_id: '01ARZ3NDEKTSV4RRFFQ69G5FAW',
  session_id: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
  kind: 'question', subject: 'Check boundaries',
  source: 'cli', provenance: 'human',
  client_created_at: '2026-12-07T12:00:00Z',
  alternatives: [], payload: {}
};
for (const ref of ['https://user:pass@example.test', ' https://user:pass@example.test']) {
  console.log('userinfo', JSON.stringify(ref), checkNote({...n, request: {kind: 'gh_issue', ref}}).ok);
}
console.log('minute timestamp', checkNote({...n, client_created_at: '2026-12-07T12:00Z'}).ok);
console.log('git branch', execFileSync('git', ['check-ref-format', '--branch', 'feature./work'], {encoding: 'utf8'}).trim());
console.log('task branch', ResolveTaskRequestSchema.safeParse({branch: 'feature./work'}).success);
'@ | node --import tsx --input-type=module
```

Observed results: unprefixed userinfo URL `false`, whitespace-prefixed userinfo URL `true`, minute timestamp `true`, Git branch `feature./work`, task branch `false`. Credentials above are dummy fixture text.
