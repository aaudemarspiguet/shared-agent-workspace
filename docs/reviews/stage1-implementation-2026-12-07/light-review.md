# Light URL parse-error diff review

## Finding

- **[P2] Preserve pasted non-URL prose when applying the parse-error fallback.** [packages/shared/src/note.ts:87](../../../packages/shared/src/note.ts:87) rejects every scheme-shaped prefix after stripping Unicode whitespace, even prefixes that the successful-parse branch deliberately treats as ordinary metadata. A complete valid question note with request `{kind:"verbal",ref:"\u00a0Meeting: discuss retries"}` or the same reference prefixed with `\u2003` now returns `invalid_note` / `request_url`; the exact parent RequestSchema accepts both. The unprefixed `Meeting: discuss retries` still passes. Nonbreaking spaces are a concrete pasted-text case, and the reference contains neither a URL nor credentials. This newly blocks ordinary references despite the preservation requirement and the explicit non-URL prose example in the adjacent implementation. Align fallback recognition with the successful branch's HTTP(S)/hierarchical-URL distinction, preserving original strings, and add a complete-note preservation fixture for the Unicode-whitespace prose case alongside the malformed credential-URL regressions.

## Seven-file and diff coverage

Reviewed only b0bd786125d4aadfe6ec99cefcc491cc8a0dc0a4..5c5dbe0c5c83fe8fa3a79716163ccb803595120a in C:/Users/amogh/.codex/worktrees/saw-stage1/rfc-wt.

Read the supplied complete inventory.json and fix.patch, including all seven file diffs, plus all seven current files in full. All seven current SHA-256 hashes match inventory. Native HEAD equals the requested head; native diff inventory matches exactly (191 insertions, 5 deletions).

| File | Current lines | Full read / hash match |
| --- | ---: | --- |
| docs/designs/research/stage1-file-boundary.md | 281 | yes / yes |
| docs/implementation/stage1/review-fixes.md | 64 | yes / yes |
| docs/reviews/stage1-implementation-2026-12-07/README.md | 111 | yes / yes |
| docs/reviews/stage1-implementation-2026-12-07/repair-review.md | 116 | yes / yes |
| packages/shared/src/README.md | 27 | yes / yes |
| packages/shared/src/note.ts | 310 | yes / yes |
| packages/shared/tests/note.test.ts | 357 | yes / yes |

Required EGM-lite SKILL.md (including Section 4) and bundled docs/codex.md were read. Direct RequestSchema uses in NoteSchema/NotePatchSchema, applyNotePatch and request hashing were read with note.ts; checkNote and parseNoteJson were read in full. Symbol search located current callers; API NoteSchema use was inspected. The complete spec/notes-v1.md request/privacy/write contract was read. One combined source display truncated; note.test.ts ranges and note-checks.ts were subsequently reread without truncation. No missing primary reads remain.

The new malformed-URL fixtures exercise all five request kinds through checkNote and verify content-free failures; exact value preservation is checked for ordinary IDs/prose and safe pasted HTTPS links. Historical review records were treated as dated snapshots, not current executions. Their earlier execution provenance and the claimed full-suite/lint/type/schema runs were not independently replayed in this light review.

## Command results

| Check | Result |
| --- | --- |
| node node_modules/vitest/vitest.mjs run packages/shared/tests/note.test.ts | Native retry passed: 1 file, 83 tests, exit 0. Initial sandbox invocation failed before tests with EPERM writing Vite temporary config; environmental only. |
| git rev-parse HEAD | Exact requested 5c5dbe0c5c83fe8fa3a79716163ccb803595120a. |
| git diff --numstat BASE HEAD | Seven expected files, 191 insertions and 5 deletions. |
| git diff --check BASE HEAD | Exit 0, no diagnostics. |
| Get-FileHash -Algorithm SHA256 on inventory files | 7/7 match. |
| Read-only Node/tsx complete-note probes | NBSP/em-space-prefixed verbal Meeting prose rejects; plain Meeting prose and NBSP-prefixed SAW-12 pass. Malformed credential URL with leading CR/LF rejects with only fixed diagnostics; safe pasted HTTPS text passes unchanged. |
| Exact parent RequestSchema expression evaluated with installed Zod/text helper | NBSP and em-space Meeting prose: parent accepts, current rejects. Malformed credential URL with invalid port: parent accepts, current rejects. |

No full suite, installs, broad fuzzing, network, application/Git mutations or push were performed. Only this external report was written; Vitest generated its normal transient cache. Review stayed within the URL follow-up and added documentation. Earlier cleanup/schema choices and later milestones were not re-audited.

## Isolation

Dispatched as a native fresh-context reviewer with fork_turns:none. No conversation-history or memory retrieval occurred. Host instruction-file exclusion remains unverified under the EGM Codex integration guidance.

## Accepted resolution

The author approved exec for this compatibility finding. The fallback now detects
known web/file schemes or explicit authority-style prefixes rather than every
colon label. Pasted non-breaking/em-space prose references retain their exact
values. Existing malformed credential-URL fixtures still reject across all five
request kinds; additional controls cover malformed websocket/custom authority
references alongside the pasted prose controls.

All 176 Windows tests pass, with lint, workspace types and schema drift checks
passing. This repair is recorded in one atomic local commit. No author decisions
changed and no push occurred. The new patch has not had an independent review.
