# Retirement review 1

[✅ LGTM]

## Coverage attestation

Fresh-context EGM Section 4 adversarial review of the exact 34 entries in
`retirement-scope-1.json`, relative to baseline
`9fe933cfa57a1a10e44afcba86719f8d37ef6c1f`. No conversation-history or memory
retrieval was used. The EGM Lite skill and its `docs/codex.md` integration
instructions were read before reviewing the implementation.

All 6,936 baseline lines were read semantically, including every deleted file.
Large files were read in explicit bounded, line-numbered chunks. All seven
surviving modified counterparts were read in full. Their artifact SHA-256
hashes match the corresponding live files in
`C:/Users/amogh/.codex/worktrees/saw-stage1/rfc-wt`.

| Assigned path | Baseline lines read, inclusive | Current comparison |
| --- | --- | --- |
| packages/cli/src/web/static/app.js | 1–1634 | Deleted; explicitly authorized |
| packages/cli/src/daemon/local-api.ts | 1–530 | Deleted; explicitly authorized |
| packages/cli/src/daemon/client.ts | 1–448 | Deleted; explicitly authorized |
| packages/cli/src/config.ts | 1–419 | Full current file, 1–124 |
| packages/cli/src/commands/up.ts | 1–341 | Deleted; explicitly authorized |
| tests/integration/log-correctness.test.ts | 1–279 | Deleted; explicitly authorized |
| tests/integration/session-surface.test.ts | 1–257 | Deleted; explicitly authorized |
| packages/cli/src/daemon/log-spool.ts | 1–240 | Deleted; explicitly authorized |
| tests/integration/log-spool.test.ts | 1–228 | Deleted; explicitly authorized |
| tests/integration/steering.test.ts | 1–212 | Deleted; explicitly authorized |
| tests/integration/modes-authority.test.ts | 1–203 | Deleted; explicitly authorized |
| tests/integration/wakes-cli.test.ts | 1–186 | Deleted; explicitly authorized |
| packages/cli/tests/web-surface.test.ts | 1–168 | Deleted; explicitly authorized |
| packages/cli/tests/local-auth.test.ts | 1–156 | Deleted; explicitly authorized |
| packages/cli/src/mcp/tools/thread-open.ts | 1–151 | Deleted; explicitly authorized |
| packages/cli/src/mcp/call.ts | 1–145 | Deleted; explicitly authorized |
| tests/integration/log.test.ts | 1–133 | Deleted; explicitly authorized |
| tests/integration/room-filter.test.ts | 1–131 | Deleted; explicitly authorized |
| packages/cli/src/daemon/companion.ts | 1–121 | Deleted; explicitly authorized |
| packages/cli/tests/install.test.ts | 1–117 | Full current file, 1–12 |
| packages/cli/src/hooks/health.ts | 1–108 | Full current file, 1–4 |
| tests/integration/peer-activity.test.ts | 1–106 | Deleted; explicitly authorized |
| tests/integration/steer-framing.test.ts | 1–99 | Deleted; explicitly authorized |
| packages/relay/README.md | 1–96 | Deleted; explicitly authorized |
| packages/cli/tests/cursor-sessions.test.ts | 1–79 | Deleted; explicitly authorized |
| packages/cli/tests/wake-adapter.test.ts | 1–75 | Deleted; explicitly authorized |
| packages/cli/tests/web-list-lane.test.ts | 1–55 | Deleted; explicitly authorized |
| packages/cli/tests/tunnel.test.ts | 1–53 | Deleted; explicitly authorized |
| .github/workflows/tests.yml | 1–43 | Full current file, 1–38 |
| packages/relay/src/sync.ts | 1–40 | Deleted; explicitly authorized |
| package.json | 1–30 | Full current file, 1–31 |
| packages/cli/src/hooks/stop.ts | 1–24 | Full current file, 1–5 |
| packages/relay/src/pause.ts | 1–19 | Deleted; explicitly authorized |
| tests/integration/vitest.config.ts | 1–10 | Full current file, 1–2 |

All 27 deleted paths were checked with `Test-Path` against the live checkout;
all are absent. Each exact path occurs in the approved removal list in
`docs/designs/research/stage1-file-boundary.md`.

## Contract and caller checks

Read in full: `intake.md`, `retirement-scope-1.json`, the approved file boundary,
all 582 lines of `docs/designs/saw-intent-notes.md`, root `README.md`,
`packages/cli/README.md`, `packages/shared/README.md`,
`packages/cli/src/README.md`, and `packages/cli/src/hooks/README.md`.

Additional full current-file reads used to trace retained behavior and callers:

- `packages/cli/src/hooks/summary.ts`
- `packages/cli/tests/summary.test.ts`
- `packages/cli/tests/config.test.ts`
- `packages/cli/src/hooks/install.ts`
- `packages/cli/src/hooks/io.ts`
- `packages/cli/src/index.ts`
- `packages/cli/src/cli.ts`
- `packages/cli/bin/saw.js`
- `tests/integration/helpers.ts`
- `tests/integration/e2e.test.ts`
- `packages/cli/tests/hook-health.test.ts`

The semantic comparison distinguished retired room/thread/relay/local-auth,
run-spool, wake, companion and browser functionality from required milestones
0–2. Configuration discovery, remote comparison and private-file ignore helpers
remain; removed configuration/state/token functions belong to the retired
runtime. The run-log correctness suite's retained Git-count behavior remains in
`hooks/summary.ts` with direct count-helper tests. The active shell imports no
daemon, MCP, browser or transcript runtime. Installation and health now report
their explicit unavailable status; compatibility hooks only consume input.
The replacement integration harness invokes real CLI processes without removed
services. Both CI platforms retain gating and now include schema, lint,
typecheck, test and help checks.

## Commands and limitations

Used read-only PowerShell commands through `exec_command`:

- `Get-Content -LiteralPath` and indexed line-number loops for full bounded reads.
  Browser `app.js` chunks were 1–420, 421–840, 841–1260 and 1261–1634;
  `local-api.ts` was 1–280 and 281–530; `client.ts` was 1–250 and 251–448.
  The approved design was reread in untruncated chunks 1–180, 181–340,
  341–450 and 451–582 after a combined documentation read exceeded output limits.
- `rg --files packages/cli tests/integration packages/shared` to inventory the
  live code and tests.
- `rg -n --glob '*.{ts,js,json,yml}'` over `packages`, `tests`, `.github`,
  `package.json` and `vitest.config.ts`, searching removed import paths and
  symbols: `daemon/`, `mcp/`, `web/`, `@saw/relay`, `readConfig`, `writeConfig`,
  `readSharedConfig`, `readMemberConfig`, `readCredential`, `writeCredential`,
  `DaemonInfo`, `readDaemonInfo`, `writeDaemonInfo`, `readState`, `writeState`,
  `logSpool`, `RelayClient`, `handleSync`, `handlePauseSet`, `companionPrompt`,
  `registerMcp`, `parseMcpListStatus`, `runUp`, `renderContext`, `agentGate`,
  `tokensMatch`, `isOwnOrigin` and `generateLocalToken`. No matches; rg exit 1
  represents the expected empty result.
- `ConvertFrom-Json`, `Get-Content` line counts, `Test-Path`, literal boundary
  membership checks and `Get-FileHash -Algorithm SHA256` for all assigned entries.
  Observed 34 files / 6,936 old lines, 27 authorized absent paths, and seven
  matching current/live hashes.

No assigned read-coverage gaps remain. No package installation, network access,
application/test/design edits, Git mutations or runtime test runs were performed.
The only written file is this review artifact. This scoped retirement review
does not claim new-format review coverage, Linux CI execution, dependency-advisory
remediation, or completion of later server/authentication/capture milestones.
