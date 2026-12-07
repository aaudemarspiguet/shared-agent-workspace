# SAW notes, version 1

Status: format milestone implemented. The CLI and server capture paths are later milestones.
The approved product decisions remain in [the Stage 1 design](../docs/designs/saw-intent-notes.md).

## Write contract

Send UTF-8 JSON with `schema_version: 1`. The complete encoded note must fit in
32 KiB. Use [note.v1.json](note.v1.json) for structural validation and the shared
`checkNote` / `parseNoteJson` functions for the complete local checks. Writers and
the server reject unknown versions and fields. JSON Schema alone cannot enforce
byte limits, code/secret patterns, range comparisons, self-reference or commit
subject comparisons. It does not establish authorization or check database state.

IDs are uppercase Crockford ULIDs, with the first character between 0 and 7.
Git SHAs are exactly 40 lowercase hexadecimal characters. A SHA-256 Git object
identifier produces `unsupported_git_format`; it is never truncated. Hash fields
are 64 lowercase hexadecimal characters. Timestamps are UTC RFC3339 with `Z`.
Free-text lengths count Unicode code points, including supplementary characters
as one character. No trimming or text normalization changes the submitted note.

Every note requires `id`, `task_id`, `session_id`, `kind`, `subject`, `source`,
`provenance`, `client_created_at`, `alternatives` and `payload`. The version is
also required. Only `anchors` and `supersedes` default to empty arrays. Sources
are `cli` and `hook`; provenance is `agent`, `human` or `agent-approved` and grants
no authority. Subjects contain 1–120 code points; reasons contain 1–280.

| Kind | Exact payload | Other requirements |
| --- | --- | --- |
| `decision` | `{}` | Required reason; 1–3 rejected alternatives, each 1–280 code points |
| `dropped` | `{}` | Required reason; empty alternatives |
| `done` | `{commit_subject?: string}` | Empty alternatives; subject must differ from the declared commit subject after whitespace/case normalization |
| `question`, `next_step`, `take`, `release` | `{}` | Empty alternatives |
| `handoff` | Reviewed flag, checked-at HEAD, coverage and five sections below | Empty alternatives |
| `session_start` | `{started_head: sha|null}` | Subject `Session started`; empty alternatives, anchors and supersedes |
| `session_end` | `{ended_head: sha|null}` | Subject `Session ended`; empty alternatives, anchors and supersedes |

Outcome notes may include a reason, a request reference, `commit_sha`, and
`entire_checkpoint` (1–200 code points). Lifecycle notes have no arbitrary prose,
request reference or checkpoint field. Optional capture-time `commit_sha` remains
metadata, not proof of what code changed. A commit subject is a declared value;
the noise check is not semantic verification.

Requests are `{kind,ref}`. Kinds are `jira`, `linear`, `gh_issue`, `url`, `verbal`;
references contain 1–300 code points. URL references require HTTPS and forbid
userinfo and nonempty credential query parameters. Secret scanning also applies.
References are pointers, never prompt text.

Anchors are limited to eight. Each has `path`, positive integer `line_start` and
`line_end` (end at least start), `revision`, and optional `snippet_hash`. Paths
are repository-relative POSIX paths of 1–512 code points: no absolute/drive paths,
backslashes, NUL, empty components, `.` or `..` components. Revision is exactly
`{commit_sha}` or `{pending_head,worktree_fingerprint}`. A null pending HEAD
represents an unborn repository. The worktree fingerprint and optional snippet
hash are SHA-256 values; no snippet text is stored. At most eight distinct
`supersedes` IDs are allowed, excluding the note's own ID. The server must also
verify that targets exist, belong to this project and are outcome notes.

Handoff payloads require `reviewed`, `checked_at_head` (SHA or null), `covered`
and `sections`. Coverage has up to 30 distinct `{id,revision}` entries with
positive safe-integer revisions. Sections `done`, `decided`, `dropped`, `open`
and `next` are all required arrays, up to 30 entries each, each 1–280 code
points. Optional `to` and `scope` are future metadata, not delivery instructions.
Unspecified text limits such as these metadata fields and declared commit
subjects remain bounded by the complete encoded note limit.

## Privacy and errors

Reject an unsafe note as a whole before upload or local outbox publication;
repeat the same checks on the server. Never remove a few fields and upload the
rest. `redact.ts` contains diagnostic counts, not a partial-upload transformer.
Every string in a structurally valid note is scanned, including nested handoff
sections, references and alternatives. Structural failures are already rejected.

Version 1 recognizes PEM private-key headers; token-shaped GitHub prefixes
`ghp_`, `gho_`, `ghu_`, `ghs_`, `ghr_`, `github_pat_`; AWS AKIA/ASIA identifiers;
`sk-` service keys; and credential-shaped assignments to api_key/secret/token/
password. SAW's token shape is `saw_` followed by 43 base64url characters,
representing 32 random bytes. Literal rules and positive/negative fixtures live
in `note-checks.ts` and `note-checks.test.ts`; future token issuance must match.
The ported code detector handles long fences, flattened/truncated fences, unified
diff markers and long base64 runs. Short snippets can pass the existing detector.

This finite pattern set does not classify arbitrary personal prose or detect all
secrets. It performs no transcript access or prompt comparison. Instructions
against copying private context remain necessary under the accepted Stage 1 policy.
Rejections return a fixed error code, field paths, rule names and counts
`{rejected_fields,secret_matches,code_matches}`. Values, snippets, unknown input
keys and raw validation exceptions must not enter API errors or logs.

## Identity, editing and clearing

Canonical JSON recursively sorts object keys, preserves array order and exact
strings, and omits insignificant whitespace. Numeric fields are finite safe
integers. SHA-256 hashes use UTF-8 canonical bytes. Hash the original create
request before defaults or task-alias normalization. Reordered keys hash the same;
omitted arrays and explicit empty arrays are distinct original requests. Persist
that original hash separately from the mutable stored note.

An identical PUT replay returns the current representation, preserving edits.
A different body/author conflicts; deleted IDs cannot be reused. The server adds
project/author IDs, created/updated/edited/deleted times, revision and team
visibility. A normal record has `deleted_at: null`; an initial revision is one.

PATCH requires `If-Match` equal to the current revision. Only subject, reason,
alternatives, request, anchors, supersedes, payload and checkpoint can change.
Merge supplied fields at the top level; a supplied payload replaces the payload.
Only optional fields can be removed through explicit null. Validate the whole
merged result through `checkNote` before saving; a patch object alone is not a
valid note. IDs, kind and capture timestamps never change. Successful edits
increment revision; a stale condition returns 412.

Deleted records retain only identity, author, timestamps, original hash and
revision. Invalidated handoffs retain identity, kind, author, timestamps, coverage,
incremented revision, `invalidated_at` and `invalidation_reason` (`source_changed`
or `source_deleted`). Both are separate response types without normal note prose
or payload. Invalidated handoffs cannot be selected for pickup or PR projection.
Server transactions, ownership enforcement, source-revision checks, cascade
invalidation and deletion are implementation work for the storage milestone.

## Shared API and association types

`api.ts` defines strict task-resolution, note-record, page, by-commit and pickup
shapes. Offline task resolution accepts a branch and optional proposed task ID;
the response returns the canonical task ID and optional accepted alias. Outbox
requests retain their original proposed task ID and hash. GitHub repository IDs
are decimal strings; they must not be converted to JavaScript numbers.

Bindings require the source note revision and `anchor_id` (SHA-256 of the canonical
anchor), original/landed SHAs, path/range, optional snippet hash, source and
verification. The server must match the source revision and actual anchor under
`If-Match`; a successful note edit retires older bindings. Merge links carry
original-to-landed pairs, target tip, task, source and verification. Wire source
labels are `github-webhook`, `github-catch-up`, `cli-sync`. Verification labels
are `provider-reported`, `client-verified`, `unverifiable`; locally verified
associations remain client-reported evidence to the server. These labels do not
verify the truth of note prose. Schema-valid claims still require authorization
and the Git/transaction checks in the design.

## Reading and regeneration

Strict version 1 API readers and writers use the current schemas. Future exported
notes can be retained with `ExportedNoteSchema`, preserving unknown fields,
versions, kinds and source strings as attributed opaque data. Render with a JSON
encoder or escaped boundaries, separate from trusted instructions. Unknown kinds
never gain execution or instruction authority.

Run `npm run spec:build` to regenerate the JSON Schema from the shared Zod schema.
Run `npm run spec:check` to detect drift without changing files. CI runs this
check alongside lint, workspace typechecks and tests on Windows and Linux.
