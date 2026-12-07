# Stage 1 shared note-format milestone

Completed on 2026-12-07 in `C:\Users\amogh\.codex\worktrees\saw-stage1\rfc-wt`,
branch `codex/saw-stage1-shell`, building on the fork's uncommitted setup and
runnable cleanup. No commits or pushes were made. Author decision files were
not changed by this milestone.

## Implemented

- Strict version 1 client notes for all ten kinds; Unicode code-point limits,
  complete encoded size checks, reference/anchor shapes and lifecycle restrictions.
- Shared pre-upload checks with finite secret patterns and the ported code-paste
  detector. Unsafe notes are rejected whole; diagnostics carry no submitted text.
- Original-request canonical hashes, stable anchor IDs and conditional patch
  shapes. Original task aliases remain part of request identity.
- Shared task/lookup/association contracts and separate deleted/invalidated
  handoff response stubs. This defines shapes, not server mutation behavior.
- Open-format documentation, generated `spec/note.v1.json`, regeneration commands
  and a CI drift check. Updated current-code README contracts.
- Retired legacy message/run-log schemas and tests after porting the detector;
  the retained CLI Git helper now owns its small metadata type locally.

## Verification

On Windows with Node 22:

| Check | Result |
| --- | --- |
| `npm run spec:build` | Passed |
| `npm run spec:check` | Passed |
| `npm run lint` | Passed |
| `npm run typecheck` | Passed in every live workspace |
| `npm test` | 127 tests passed in 13 files |
| `git diff --check` | Passed |

Fixtures cover Unicode and encoded-byte limits, invalid kinds/fields, nested
unsupported Git formats, path/range rules, canonical replay identities, patch
validation, secret families and negative fixtures, intact/flattened/truncated
code pastes, and content-free deletion/invalidation shapes. The existing process
tests still verify that the runnable CLI shell behaves correctly without capture.

Linux CI has not run. The install reports one existing high-severity dependency
advisory; dependency remediation was not part of this milestone. Pattern checks
still allow ordinary personal prose, as accepted for Stage 1.

## Next

Milestone 3: server storage and note/pickup routes, with access stubs confined to
tests. Then establish actual GitHub App identity/team authorization before the
smallest capture/outbox/pickup slice and early sealed takeover experiment. The
company strategy stays deferred to the next EGM brainstorm.
