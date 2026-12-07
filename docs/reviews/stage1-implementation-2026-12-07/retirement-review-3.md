# Retirement review 3

## Finding

- **[P2] Restore the existing tests for the retained Git metadata helper.** [Current summary.test.ts:2](../../../packages/cli/tests/summary.test.ts:2) imports only `countChangedFiles`; the rewrite removes all four `gitWhat` tests from baseline lines 82–116 while retaining [gitWhat at summary.ts:70](../../../packages/cli/src/hooks/summary.ts:70). Those tests cover actual Git branch/HEAD extraction, untracked and tracked changes, and exclusion of the SAW footprint. They do not depend on the retired daemon or transcript reader. Reproduction: `rg -n gitWhat packages tests --glob '*.ts'` finds only the implementation, and `npm test -- packages/cli/tests/summary.test.ts tests/integration/e2e.test.ts` runs only five summary assertions, all against handcrafted porcelain text. Consequently the retained Git invocation and its output handling can regress without any retained assertion failing. This contradicts [the approved boundary:101](../../../docs/designs/research/stage1-file-boundary.md:101), which requires retained helper coverage, and the shell/helper test requirement in [the milestone contract:550](../../../docs/designs/saw-intent-notes.md:550). Smallest repair: restore the four existing scratch-repository `gitWhat` tests and their Git/temp-directory fixture while continuing to remove the three retired transcript/count-tool assertions. This finding concerns an actual loss of existing required tests; no new runtime failure is claimed.

## Exact assigned coverage

Baseline: `9fe933cfa57a1a10e44afcba86719f8d37ef6c1f`. Reviewed every baseline body from `baseline/<path>` in `retirement-scope-3.json`: **35/35 files, 6,940/6,940 old lines**. No file was represented only by a diff hunk, filename or search result. The two longest TypeScript bodies were read in bounded chunks: daemon.ts lines 1–420 and 421–824; relay server.ts lines 1–320 and 321–601. All other assigned baseline files were fully emitted in bounded individual or grouped reads. All **11 survivors, 341 current lines**, were read in full from `current/<path>` and compared semantically. Their SHA-256 hashes were then checked against the live checkout; all 11 matched. All **24 assigned deletions** are absent in the live checkout and explicitly listed by the approved file boundary.

| Assigned path | Baseline lines read | Current coverage |
| --- | ---: | --- |
| packages/cli/src/daemon/daemon.ts | 824 | Deleted; all behavior reviewed |
| packages/cli/src/web/static/style.css | 768 | Deleted; all behavior reviewed |
| packages/relay/src/server.ts | 601 | Deleted; all behavior reviewed |
| packages/cli/src/daemon/state.ts | 443 | Deleted; all behavior reviewed |
| tests/integration/local-auth.test.ts | 372 | Deleted; every assertion reviewed |
| tests/integration/companion.test.ts | 355 | Deleted; every assertion reviewed |
| packages/cli/src/commands/thread.ts | 289 | Deleted; all behavior reviewed |
| packages/cli/src/commands/init.ts | 255 | Full current: 5 lines |
| packages/cli/tests/log-spool.test.ts | 241 | Deleted; every assertion reviewed |
| README.md | 222 | Full current: 49 lines |
| packages/cli/tests/config.test.ts | 215 | Full current: 64 lines |
| packages/cli/src/web/server.ts | 206 | Deleted; all behavior reviewed |
| packages/cli/src/cli.ts | 181 | Full current: 27 lines |
| packages/relay/src/messages.ts | 169 | Deleted; all behavior reviewed |
| packages/cli/tests/summary.test.ts | 158 | Full current: 34 lines |
| tests/integration/room.test.ts | 154 | Deleted; every assertion reviewed |
| packages/cli/src/hooks/install.ts | 140 | Full current: 4 lines |
| packages/relay/tests/migration.test.ts | 139 | Deleted; every assertion reviewed |
| packages/cli/src/web/static/index.html | 125 | Deleted; full markup reviewed |
| packages/cli/src/templates/agent-md.ts | 122 | Full current: 4 lines |
| packages/cli/src/hooks/summary.ts | 121 | Full current: 82 lines |
| packages/relay/src/join.ts | 108 | Deleted; all behavior reviewed |
| packages/relay/tests/store-auth.test.ts | 102 | Deleted; every assertion reviewed |
| tests/integration/inject-ack.test.ts | 102 | Deleted; every assertion reviewed |
| tests/integration/threads-cli.test.ts | 92 | Deleted; every assertion reviewed |
| packages/relay/src/log.ts | 80 | Deleted; all behavior reviewed |
| packages/cli/src/hooks/io.ts | 77 | Full current: 29 lines |
| packages/cli/src/daemon/run-context.ts | 61 | Deleted; all behavior reviewed |
| packages/cli/src/mcp/tools/work-log.ts | 49 | Deleted; all behavior reviewed |
| packages/cli/tests/web-plain-speech.test.ts | 43 | Deleted; every assertion reviewed |
| packages/cli/src/daemon/pause.ts | 37 | Deleted; all behavior reviewed |
| packages/cli/package.json | 31 | Full current: 27 lines |
| packages/relay/package.json | 26 | Deleted; all fields reviewed |
| tests/integration/package.json | 17 | Full current: 16 lines |
| packages/relay/src/index.ts | 15 | Deleted; all behavior reviewed |

## Context and caller checks

Read the required EGM Lite SKILL.md (including Section 4), its bundled docs/codex.md, intake.md, retirement-scope-3.json, and the entire inventory.json. The initial combined intent/inventory read exceeded output limits; both were re-read completely in bounded form. The approved intent document was read through lines 1–582 in four chunks; the complete approved file boundary was read. Read root, packages, CLI/bin/source/commands/hooks/templates and shared/source README contracts. Read current CLI index.ts, config.ts, bin/saw.js, root package.json, integration helpers/e2e, hook input tests, and retained inject/stop/health implementations as direct caller/context evidence.

Focused source scan:

```powershell
rg -n --glob '*.{ts,js,json,yml}' --glob '!package-lock.json' --glob '!docs/**' --glob '!specs/**' --glob '!node_modules/**' '(daemon/|mcp/|web/server|relay-http|@saw/relay|RoomState|PauseMirror|RunContext|LogSpool|startRelay|runThread|writeMemberFiles|resolveSawCommand|sawCommandLine|sawHookCommandBase|daemonRequest)' packages tests .github package.json vitest.config.ts
```

Result: exit 1, no matches. Thus no live caller/import was found for these retired paths/symbols. A separate `rg -n '(gitWhat|resolveRepoRoot|resolveRepoRemote|countChangedFiles|readStdin|parseHookInput)' packages tests --glob '*.{ts,js}'` established current helper/test callers. `Get-Content`, numbered bounded loops and `Get-FileHash -Algorithm SHA256` were used for full-body reading, exact line counts, deletion checks, boundary membership and snapshot/live equality. All 35 baseline line counts matched the supplied scope manifest.

## Focused runnable verification

Command, run from `C:\Users\amogh\.codex\worktrees\saw-stage1\rfc-wt`:

```text
npm test -- packages/cli/tests/summary.test.ts tests/integration/e2e.test.ts
```

The first sandboxed invocation returned exit 1 with only the npm banner, an environmental projection limitation. The identical native invocation with `sandbox_permissions: require_escalated` completed successfully: **2 test files passed; 8 tests passed; exit 0** (Vitest 3.2.7, 2026-12-07 08:40:09 local). It covered help/version, all listed retired commands and unavailable init returning 2 without repository writes, all five compatibility hook events accepting malformed/private-path payloads silently with exit 0, and the five surviving summary tests.

## Limits and isolation

This is the assigned retirement semantic review, not a review of every new shared-format/API implementation or the entire 160-file change set. No future server, authorization, capture, packaging, deployment or trial gate is demanded here. Windows focused tests were run; Linux CI, full-suite re-execution and live service/distribution probes were not run. Existing untracked databases and personal data were neither enumerated nor touched. No history or memory retrieval, network, installs, application edits, Git mutations, staging, commits or pushes occurred. The unrelated tracked.patch was not read in full. The only authored file is this review artifact.
