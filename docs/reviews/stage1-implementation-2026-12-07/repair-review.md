# Focused repair diff review

## Finding

- **[P1] Reject URL-shaped references when URL parsing fails.** [packages/shared/src/note.ts:82](../../../packages/shared/src/note.ts:82) rejects parser errors only for kind "url"; every other kind returns successfully at line 85. A valid question note with request {kind:"gh_issue", ref:"https://user:pass@example.test:bad/issues/1"} now returns ok:true from the complete checkNote, preserving the plaintext userinfo. new URL throws on the invalid port. The baseline recognized the explicit scheme:// prefix and rejected that parser error, so this is a new bypass of an existing URL/userinfo guard, separate from accepted arbitrary-private-prose risk. Host-space and invalid host percent-escape variants reproduce the regression. The malformed destination does not make its embedded credentials safe to store/upload. Minimal repair: retain rejection of URL-looking references in the parse-error branch, alongside the new parser-based recognition for whitespace/noncanonical valid URLs, without rewriting submitted text. Add whole-note malformed-URL fixtures for non-url kinds and retain ordinary identifier/prose controls.

Concrete reproduction: import checkNote from packages/shared/src/note-checks.ts with Node --import tsx, then call it with this dummy fixture:

    {
      schema_version:1,
      id:"01ARZ3NDEKTSV4RRFFQ69G5FAV",
      task_id:"01ARZ3NDEKTSV4RRFFQ69G5FAW",
      session_id:"01ARZ3NDEKTSV4RRFFQ69G5FAV",
      kind:"question", subject:"Check boundary",
      source:"cli", provenance:"human",
      client_created_at:"2026-12-07T12:00:00Z",
      alternatives:[], payload:{},
      request:{kind:"gh_issue",ref:"https://user:pass@example.test:bad/issues/1"}
    }

Observed: ok:true, with the exact credential-bearing reference in the returned note. Direct RequestSchema.safeParse likewise succeeds. The exact baseline RequestSchema expression was read with git show, evaluated with the same installed Zod/text helper, and compared with current:

| Kind | Baseline accepts malformed credential URL | Current accepts |
| --- | --- | --- |
| jira | false | true |
| linear | false | true |
| gh_issue | false | true |
| url | false | false |
| verbal | false | true |

No other material P0/P1/P2 findings were confirmed in the bounded repair scope.

## Scope and complete required reading

Standalone explicit committed diff: 965f9dadff8813d1f1c50cf3a929845d729c7fb4..b0bd786125d4aadfe6ec99cefcc491cc8a0dc0a4, in C:/Users/amogh/.codex/worktrees/saw-stage1/rfc-wt. Scope is the four repairs and final documentation/evidence. Earlier cleanup was used as contract context; retired bodies were not re-audited. Later storage, authentication, capture, GitHub, distribution and product gates were not demanded.

Read in full:

- Installed egm-lite/SKILL.md, including Section 4 and standalone routing, and bundled docs/codex.md at the supplied openai-curated-remote EGM 0.2.0 paths.
- External intake.md and complete inventory.json.
- Complete repairs.patch: 1,207 lines, all 29 hunks and 17 file headers. An initial truncated combined display was replaced with untruncated ranges 1–340, 341–660, 661–960 and 961–1207. SHA-256: 2986cc97f79b55b964128c6b5aa0ee8c71c886fafce7a64b051ed7ecf6920522.
- Approved docs/designs/saw-intent-notes.md, bounded chunks 1–150, 151–290, 291–415 and 416–end; full docs/designs/research/stage1_decisions.md; full spec/notes-v1.md.
- Full shared/source README contracts, CLI README, hook README and root README.
- Necessary current callers/helpers: packages/shared/src/note-checks.ts, redact.ts, packages/shared/scripts/build-spec.ts, root package.json, packages/cli/src/hooks/summary.ts. Primary note/api reads include RequestSchema's PATCH use and timestamp metadata users. Symbol search confirmed current callers and Git-helper tests.

All 17 current inventory files below were fully read. The generated schema was parsed and its complete whitespace-compacted JSON emitted/read, not represented only by searches or timestamp hunks. Every current SHA-256 matched its inventory value after verification.

| Primary path | Current lines | Full read / hash match |
| --- | ---: | --- |
| README.md | 51 | yes / yes |
| docs/designs/research/stage1-file-boundary.md | 281 | yes / yes |
| docs/implementation/stage1/review-fixes.md | 48 | yes / yes |
| docs/reviews/stage1-implementation-2026-12-07/README.md | 100 | yes / yes |
| docs/reviews/stage1-implementation-2026-12-07/cleanup-review.md | 178 | yes / yes |
| docs/reviews/stage1-implementation-2026-12-07/contracts-review.md | 49 | yes / yes |
| docs/reviews/stage1-implementation-2026-12-07/format-review.md | 77 | yes / yes |
| docs/reviews/stage1-implementation-2026-12-07/retirement-review-1.md | 122 | yes / yes |
| docs/reviews/stage1-implementation-2026-12-07/retirement-review-2.md | 139 | yes / yes |
| docs/reviews/stage1-implementation-2026-12-07/retirement-review-3.md | 73 | yes / yes |
| packages/cli/src/hooks/README.md | 16 | yes / yes |
| packages/cli/tests/summary.test.ts | 103 | yes / yes |
| packages/shared/src/api.ts | 164 | yes / yes |
| packages/shared/src/note.ts | 306 | yes / yes |
| packages/shared/tests/api-contract.test.ts | 191 | yes / yes |
| packages/shared/tests/note.test.ts | 320 | yes / yes |
| spec/note.v1.json | 2,131 | yes, full parsed JSON / yes |

## Commands and focused checks

Host: Windows, Node v22.23.3, Vitest 3.2.7. Commands ran from the checkout above.

| Command / probe | Observed result |
| --- | --- |
| node node_modules/vitest/vitest.mjs run packages/shared/tests packages/cli/tests/summary.test.ts | Passed 5 files / 129 tests: redact 1, note-checks 41, note 65, API 13, summary 9. Four real-Git tests passed. |
| node --import tsx packages/shared/scripts/build-spec.ts --check | Exit 0; exact schema matches generation, no schema write. |
| node node_modules/typescript/bin/tsc --noEmit -p packages/shared/tsconfig.check.json | Exit 0. |
| node node_modules/typescript/bin/tsc --noEmit -p packages/cli/tsconfig.check.json | Exit 0. |
| node node_modules/eslint/bin/eslint.js packages/shared/src/note.ts packages/shared/src/api.ts packages/shared/tests/note.test.ts packages/shared/tests/api-contract.test.ts packages/cli/tests/summary.test.ts | Exit 0. |
| git rev-parse HEAD | Exact supplied head b0bd786125d4aadfe6ec99cefcc491cc8a0dc0a4. |
| git diff --stat BASE HEAD | 17 files, 960 insertions, 24 deletions; matches inventory. |
| git log --format='%h %s' BASE..HEAD | Four named repairs and final documentation commit. |
| Native git status --short; git diff --check BASE HEAD | Both exit 0, empty output; checkout remains clean. |
| Get-FileHash -Algorithm SHA256 for inventory files | 17/17 match. |

Additional read-only Node/tsx probes:

- Malformed credential URLs with invalid port, host space, or invalid host percent escape: complete checker accepts all three for gh_issue. Exact baseline/current schema comparison confirms the introduced regression across four non-url kinds.
- Leading CR/LF userinfo URL, HTTP(S) backslash spelling, percent-encoded access_token query key, uppercase AUTHORIZATION query key: rejected. Empty authorization query value: accepted as the nonempty-credential contract allows. Meeting: discuss retries and SAW-12: accepted. Existing repair tests verify exact preservation of safe pasted HTTPS text.
- Timestamp results: minute-only false; whole seconds true; six fractional digits true; invalid 2026-02-29 false; leap-day 2024-02-29 true; hour 24 false. Existing tests additionally reject +00:00 and retain a one-digit fraction. All ten generated variants contain the UTC-seconds pattern.
- Eighteen git check-ref-format --branch comparisons agreed with BranchSchema. Valid: feature./work, feature./work./topic, main, foo.bar/baz, foo@bar/a, foo/@, foo.locked/work, feature./-topic. Invalid: feature/work., feature/.hidden, feature/topic.lock, feature.lock/work, feature..topic/work, -feature/foo, foo//bar, foo/bar/, foo/@{bar, and a backslash path.
- State/YAGNI audit: repairs add no asynchronous shared state or unnecessary abstraction. Timestamp/branch/test restorations have adequate focused checks for their repair scope. The confirmed material issue is the URL parser-error boundary.

## Environment, limits and isolation

First sandboxed Vitest invocation failed before tests with EPERM writing Vite's temporary config under the read-only projected checkout; approved native retry passed. Sandboxed git status reported that the command must run in a worktree; native retry returned clean. These are environmental failures, not product findings. An exploratory read used the nonexistent scripts/generate-note-schema.ts path; the actual packages/shared/scripts/build-spec.ts was subsequently read and checked successfully. Truncated initial displays were reread and are not counted as completed coverage.

No missing primary reads remain. No Linux execution, full 152-test rerun, install, live service, release or historical experiment replay was performed. Historical reports were checked for documentary consistency; their prior execution provenance was not independently recreated. Existing dependency advisories remain outside this repair scope. No implementation, test, specification, staging, commit, push, install, network or external-message mutation occurred. Only this external report was authored; tests generated normal transient cache and scratch-Git fixtures.

A first report-writing command failed with a PowerShell here-string parsing error before writing; the corrected encoded-text write created this report.

Reviewer was dispatched as a fresh native subagent with fork_turns:none. No parent conversation, chat history or memory was retrieved. Host instruction-file exclusion remains unverified, per the bundled integration guidance.


## Accepted resolution

The author approved the proposed repair with exec. On 2026-12-07 the parse-error
branch was changed to reject URL-shaped references for every request kind. Prefix
detection tolerates pasted whitespace/control variants without changing stored
reference text. Ordinary identifiers and prose remain valid. Complete-note tests
cover invalid ports, host whitespace, malformed host escapes, noncanonical web
links and all five request kinds; diagnostics do not echo the reference.

The full Windows suite passes 170 tests. Lint, workspace types and schema drift
checks pass. This repair is committed atomically with its tests and this record;
it has not received a fresh-context review after implementation. No push or author
decision change occurred.
