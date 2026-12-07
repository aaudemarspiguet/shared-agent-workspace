# Retirement review 2

[✅ LGTM]

No P0/P1/P2 deletion or regression finding in the assigned scope.

## Coverage attestation

Fresh-context EGM adversarial diff review against baseline
`9fe933cfa57a1a10e44afcba86719f8d37ef6c1f`. Read EGM Lite Section 4 and
the plugin's `docs/codex.md`, `intake.md`, `retirement-scope-2.json`, and the
complete inventory through parsed metadata and all 160 path/status entries.
No conversation-history or memory retrieval occurred.

Read all **35 assigned baseline files, 6,942 old lines, in full**. Read all
**nine surviving current counterparts, 90 lines, in full**. Verified each of
the 26 assigned deleted paths is explicitly named in the approved removal
boundary and absent in the live checkout. Verified all nine current
counterparts have identical SHA-256 hashes in the artifact snapshot and live
checkout.

| Assigned path | Baseline lines fully read | Current disposition |
| --- | ---: | --- |
| packages/relay/src/store.ts | 1,377 | Authorized deletion; absent |
| packages/relay/tests/threads.test.ts | 671 | Authorized deletion; absent |
| packages/relay/tests/relay.test.ts | 467 | Authorized deletion; absent |
| packages/cli/tests/up-resolve.test.ts | 432 | Authorized deletion; absent |
| packages/relay/tests/sessions.test.ts | 367 | Authorized deletion; absent |
| packages/relay/src/sessions.ts | 295 | Authorized deletion; absent |
| packages/cli/src/tunnel.ts | 264 | Authorized deletion; absent |
| tests/integration/helpers.ts | 251 | Full current counterpart: 21 lines |
| packages/cli/README.md | 229 | Full current counterpart: 14 lines |
| packages/cli/tests/init-guard.test.ts | 217 | Full current counterpart: 16 lines |
| packages/cli/src/daemon/local-auth.ts | 210 | Authorized deletion; absent |
| packages/relay/src/boundary.ts | 191 | Authorized deletion; absent |
| packages/cli/src/hooks/inject.ts | 181 | Full current counterpart: 5 lines |
| tests/integration/principle-boundaries.test.ts | 155 | Authorized deletion; absent |
| tests/integration/shutdown.test.ts | 146 | Authorized deletion; absent |
| packages/relay/src/presence.ts | 142 | Authorized deletion; absent |
| packages/cli/src/mcp/tools/room.ts | 135 | Authorized deletion; absent |
| packages/relay/src/claims.ts | 129 | Authorized deletion; absent |
| tests/integration/console.test.ts | 122 | Authorized deletion; absent |
| tests/integration/claim-race.test.ts | 120 | Authorized deletion; absent |
| packages/cli/src/daemon/wake.ts | 106 | Authorized deletion; absent |
| packages/cli/src/relay-http.ts | 105 | Authorized deletion; absent |
| packages/cli/tests/hook-health.test.ts | 101 | Full current counterpart: 5 lines |
| tests/integration/reconnect.test.ts | 88 | Authorized deletion; absent |
| packages/cli/tests/agent-md.test.ts | 82 | Full current counterpart: 7 lines |
| packages/cli/src/daemon/cursor.ts | 77 | Authorized deletion; absent |
| packages/relay/src/thread-state.ts | 75 | Authorized deletion; absent |
| packages/cli/src/mcp/tools/peer-activity.ts | 44 | Authorized deletion; absent |
| packages/relay/Dockerfile | 41 | Authorized deletion; absent |
| packages/cli/src/mcp/server.ts | 36 | Authorized deletion; absent |
| packages/cli/tests/agent-md-refresh.test.ts | 28 | Full current counterpart: 9 lines |
| packages/cli/src/mcp/tools/status.ts | 22 | Authorized deletion; absent |
| packages/cli/src/index.ts | 20 | Full current counterpart: 4 lines |
| packages/relay/tsconfig.json | 8 | Authorized deletion; absent |
| vitest.config.ts | 8 | Full current counterpart: 9 lines |

Read the full current approved `docs/designs/saw-intent-notes.md` (582 lines)
and `docs/designs/research/stage1-file-boundary.md`. Read current root,
packages, CLI, CLI source, CLI hooks and shared README contracts. Supporting
full reads covered the root/CLI/integration manifests, CLI parser, init,
hook input/health/install/stop helpers, agent template, retained Git metadata
helper, integration e2e and Vitest config, real CLI bin shim, retained
`launch.ts`, and its test.

## Semantic retirement assessment

The old store, migrations, token/connection handling, claims, sessions,
thread authority, wake adapters, tunnel, HTTP relay client and MCP tools
implement the expressly retired coordination product. Their deleted tests
exercise those retired services. Their removal does not orphan a required
milestone 0–2 path.

The retained CLI entry point exports configuration, hook input and launch
helpers without importing the removed services. The replacement integration
harness runs real CLI processes in scratch repositories and imports no old
relay/daemon helper. The compatibility hook parses and discards input without
using the old message renderer or acknowledgment cursor. Pickup and
acknowledgment replacement behavior remains explicitly owned by later
milestones. The old command-resolution/MCP-registration tests do not establish
a current obligation to retain active installation or registration; installation
is explicitly unavailable. The reusable process-launch helper and its direct
tests remain present.

The surviving rewritten tests correspond to the approved shell contracts:
unavailable init without state creation, unavailable integration health,
inactive agent instructions, and object-only hook parsing. No assigned test
deletion removes coverage for an active required legacy behavior.

## Commands and observed checks

All source reads used PowerShell `Get-Content -LiteralPath`. Large baseline
reads were bounded as follows (1-based inclusive ranges): `store.ts`
1–350, 351–700, 701–1050, 1051–1377; `threads.test.ts` 1–340 and
341–671. All other assigned baseline files were read whole in bounded batches
whose returned output was not truncated. The design was read in explicit
chunks 1–160, 161–320, 321–420, 421–502, 503–582 after an initially
truncated combined context read. The boundary's tail was reread with
`Select-Object -Skip 245` to complete that combined read. Truncation was not
counted as coverage.

The coverage probe loaded the scope JSON, counted each baseline with
`(Get-Content -LiteralPath $p).Count`, checked removal authorization with
`$boundary.Contains('`' + $f.path + '`')`, checked deleted live paths with
`Test-Path -LiteralPath`, and compared survivor snapshots/live files with
`Get-FileHash`. It reported 35 files and 6,942 old lines, 26 authorized absent
paths, and nine matching survivor hashes.

Focused live caller scan, from
`C:\Users\amogh\.codex\worktrees\saw-stage1\rfc-wt`:

```powershell
rg -n -g '*.{ts,js,json,yml}' -g '!package-lock.json' -g '!node_modules/**' -g '!docs/**' '(@saw/relay|daemon/|mcp/|web/server|relay-http|\.\/tunnel|twoMemberWorkspace|startWebServer|RelayStore|ReadCursor|registerWorkspace|sawCommandLine|resolveSawCommand|renderContext|countToolUses|composeRunWhat)' packages tests .github package.json vitest.config.ts
```

No matching active references were returned. Full current entry-point and
harness reads separately verified their imports and calls.

Direct read-only process checks ran on Node **v22.23.3**:

| Command | Observed result |
| --- | --- |
| `node packages/cli/bin/saw.js --help` | Help rendered; successful exit |
| `node packages/cli/bin/saw.js --version` | `0.1.0`; successful exit |
| Pipe JSON containing dummy prompt/transcript path into `node packages/cli/bin/saw.js hook session-start` | No output; exit 0 |
| `node packages/cli/bin/saw.js up` | Unknown-command error; exit 2 |
| `node packages/cli/bin/saw.js init` | Setup unavailable message; exit 2 |

## Gaps and limits

No assigned-file reading or comparison gaps remain. This is a scoped
retirement/regression review, not a second general review of the new note
schema. No full test suite, package installation, Linux CI, or network check
was run by this reviewer. No application, specification, test, Git, staging,
commit or push mutation occurred; the only written artifact is this report.
The unperformed Linux CI and known dependency advisory recorded in intake
are not claimed resolved. `tracked.patch` was not read in full.
