# Runnable cleanup review

## Result

No confirmed P0/P1/P2 findings in the inspected implementation. **Review coverage is incomplete; no LGTM is issued.** The remaining gap is exhaustive reading of retired bodies, not a failing runnable check or an inaccessible file. A focused follow-up can inspect the exact list below.

Scope: standalone milestone 0–2 diff against `9fe933cfa57a1a10e44afcba86719f8d37ef6c1f` in `C:/Users/amogh/.codex/worktrees/saw-stage1/rfc-wt`. Later server, capture, identity, GitHub, packaging and live product gates were not treated as implemented requirements. Accepted retirement choices were preserved.

## Required reading and isolation

Read the EGM Lite SKILL.md in full, including Section 4, and the bundled docs/codex.md in full. The reviewer was launched with native `fork_turns:none`; host instruction-file exclusion is not proven. No conversation or memory/history retrieval was used.

Read intake.md; parsed the full inventory.json; loaded and indexed the complete 1,125,096-byte / 27,513-line tracked.patch. Read the complete approved saw-intent-notes.md and stage1-file-boundary.md. Read root and relevant CLI/directory READMEs, every current cleanup source/test/config/README/LICENSE entry, the unchanged CLI launcher, launch helper and tests, baseline check configs, shared manifest, root ESLint config and ignore files.

The complete lockfile was parsed, its root/workspace/link records inspected, retired dependencies searched, and its installation graph validated in a clean scratch directory. This was a structural/dependency inspection, not a line-by-line reading of every third-party lock record. All 38 existing cleanup inventory entries match their inventory SHA-256 hashes after the checks.

Not every removed historical line from modified files was individually read. Full old/new cli.ts and hooks/io.ts hunks were read; current contents and all added cleanup implementation hunks were read. Full deletion bodies read: commands/join.ts (115 lines), commands/share-relay.ts (59), hooks/pre-tool.ts (20). Other deletion bodies were loaded/indexed and checked structurally but were not exhaustively line-read, as listed below.

## Completed boundary and caller audit

- All 80 cleanup deletions match the approved boundary's explicit Remove section; no cleanup deletion lies outside it.
- Every cleanup deletion is represented as a complete-file deletion hunk in tracked.patch. The 80 deleted files contain 17,605 old lines.
- Remaining runnable source/test callers were searched for retired package, daemon, relay HTTP, MCP, web, command, config, hook and transcript interfaces. The only search hit was a negative assertion that the placeholder contains no retired tool names. No remaining caller importing deleted runtime modules was found.
- CLI index exports load successfully and expose only GITIGNORE_LINES, appendGitignore, launchFor, parseHookInput, quoteForCmd, readStdin, remotesMatch, resolveRepoRemote, resolveRepoRoot and sawDir.
- Retained helper coverage was read: remote matching and ignore updates; changed-file counting; launch quoting; hook parsing; unavailable health/init/install/templates. The new real-process suite exercises help/version, retired commands, unavailable init and all five compatibility hook events with malformed and transcript-path-bearing payloads. It asserts no new directory entries and silent successful hook exits.
- CI declares Windows/Linux jobs, installs from the lockfile, asserts explicit typecheck scripts on live workspaces, checks generated schema/lint/types/tests/help. Vitest discovers only package directories with manifests, preserving the integration workspace while omitting retired empty directories and README files.

## Commands and probes

Host: Windows, Node v22.23.3, npm 10.9.9. Native commands requiring the live checkout ran with authorized sandbox escalation. No application source, test, design document, Git index, commit or remote was changed.

| Check | Observed result |
| --- | --- |
| `npm run typecheck` | Passed CLI, shared and integration workspaces |
| `npm test` | 13 test files, 127 tests passed; integration process suite included |
| `npm run lint` | Passed |
| `npm run spec:check` | Passed |
| `node --import tsx --input-type=module` importing `@saw/cli` | Loaded successfully; exports listed above |
| `npm ls --all --omit=optional` | Completed successfully; live workspace dependency graph resolves; absent platform/peer optional packages are not treated as failures |
| Scratch `npm ci --offline --ignore-scripts --no-audit --no-fund` plus `npm ls --depth=0` | Installed 163 cached packages successfully in a new temporary directory containing only copied root/workspace manifests and lockfile; all three workspaces resolved |
| readStdin EOF probe | Parsed object; removed data/end/error listeners; paused stream |
| readStdin timeout probe | Returned empty input in about 45 ms for a 30 ms timer; removed listeners and paused stream |
| readStdin stream error probe | Returned partial input safely; parser returned empty object; removed listeners and paused stream |
| readStdin string-chunk probe | Parsed object and cleaned listeners |
| Real `saw hook stop` with stdin deliberately left open | Exit 0 after about 2.16 seconds, no stdout/stderr |
| Current primary hash check | 38/38 unchanged |

The lockfile retains an `extraneous:true` historical packages/relay metadata record, but no relay workspace link/runtime dependencies are installed by the clean scratch install. This is not reported as a material defect. Git lists bin/saw.js as modified due to mixed worktree line endings; its baseline diff is empty, so there is no missing substantive launcher diff in inventory.

## Limitations

Linux CI was not executed. The scratch installation deliberately skipped lifecycle scripts and used cached packages; it proves manifest/lock consistency on this Windows host, not registry availability or released-package/native integration support. No current security-advisory remediation is claimed. The runtime checks cover the implemented shell and format only. No server, capture, auth, GitHub, distributed package or hosted trial success is claimed.

## Current cleanup inventory coverage

All current entries below were read, with the lockfile structural-inspection qualification above.
- `.github/workflows/tests.yml`
- `README.md`
- `package-lock.json`
- `package.json`
- `packages/cli/README.md`
- `packages/cli/package.json`
- `packages/cli/src/cli.ts`
- `packages/cli/src/commands/init.ts`
- `packages/cli/src/config.ts`
- `packages/cli/src/hooks/health.ts`
- `packages/cli/src/hooks/inject.ts`
- `packages/cli/src/hooks/install.ts`
- `packages/cli/src/hooks/io.ts`
- `packages/cli/src/hooks/stop.ts`
- `packages/cli/src/hooks/summary.ts`
- `packages/cli/src/index.ts`
- `packages/cli/src/templates/agent-md.ts`
- `packages/cli/tests/agent-md-refresh.test.ts`
- `packages/cli/tests/agent-md.test.ts`
- `packages/cli/tests/config.test.ts`
- `packages/cli/tests/hook-health.test.ts`
- `packages/cli/tests/init-guard.test.ts`
- `packages/cli/tests/install.test.ts`
- `packages/cli/tests/summary.test.ts`
- `tests/integration/helpers.ts`
- `tests/integration/package.json`
- `tests/integration/vitest.config.ts`
- `vitest.config.ts`
- `LICENSE`
- `packages/README.md`
- `packages/cli/bin/README.md`
- `packages/cli/src/README.md`
- `packages/cli/src/commands/README.md`
- `packages/cli/src/hooks/README.md`
- `packages/cli/src/templates/README.md`
- `packages/cli/tsconfig.check.json`
- `tests/integration/e2e.test.ts`
- `tests/integration/tsconfig.check.json`

## Deleted bodies not fully inspected

77 files / 17,411 old source lines remain for exhaustive body reading. The line counts below come from each complete deletion hunk, not approximate display output.

| Path | Old lines |
| --- | ---: |
| `packages/cli/src/commands/thread.ts` | 289 |
| `packages/cli/src/commands/up.ts` | 341 |
| `packages/cli/src/daemon/client.ts` | 448 |
| `packages/cli/src/daemon/companion.ts` | 121 |
| `packages/cli/src/daemon/cursor.ts` | 77 |
| `packages/cli/src/daemon/daemon.ts` | 824 |
| `packages/cli/src/daemon/local-api.ts` | 530 |
| `packages/cli/src/daemon/local-auth.ts` | 210 |
| `packages/cli/src/daemon/log-spool.ts` | 240 |
| `packages/cli/src/daemon/pause.ts` | 37 |
| `packages/cli/src/daemon/run-context.ts` | 61 |
| `packages/cli/src/daemon/state.ts` | 443 |
| `packages/cli/src/daemon/wake.ts` | 106 |
| `packages/cli/src/mcp/call.ts` | 145 |
| `packages/cli/src/mcp/server.ts` | 36 |
| `packages/cli/src/mcp/tools/peer-activity.ts` | 44 |
| `packages/cli/src/mcp/tools/room.ts` | 135 |
| `packages/cli/src/mcp/tools/status.ts` | 22 |
| `packages/cli/src/mcp/tools/thread-open.ts` | 151 |
| `packages/cli/src/mcp/tools/work-log.ts` | 49 |
| `packages/cli/src/relay-http.ts` | 105 |
| `packages/cli/src/tunnel.ts` | 264 |
| `packages/cli/src/web/server.ts` | 206 |
| `packages/cli/src/web/static/app.js` | 1634 |
| `packages/cli/src/web/static/index.html` | 125 |
| `packages/cli/src/web/static/style.css` | 768 |
| `packages/cli/tests/cursor-sessions.test.ts` | 79 |
| `packages/cli/tests/local-auth.test.ts` | 156 |
| `packages/cli/tests/log-spool.test.ts` | 241 |
| `packages/cli/tests/tunnel.test.ts` | 53 |
| `packages/cli/tests/up-resolve.test.ts` | 432 |
| `packages/cli/tests/wake-adapter.test.ts` | 75 |
| `packages/cli/tests/web-list-lane.test.ts` | 55 |
| `packages/cli/tests/web-plain-speech.test.ts` | 43 |
| `packages/cli/tests/web-surface.test.ts` | 168 |
| `packages/relay/Dockerfile` | 41 |
| `packages/relay/README.md` | 96 |
| `packages/relay/package.json` | 26 |
| `packages/relay/src/boundary.ts` | 191 |
| `packages/relay/src/claims.ts` | 129 |
| `packages/relay/src/index.ts` | 15 |
| `packages/relay/src/join.ts` | 108 |
| `packages/relay/src/log.ts` | 80 |
| `packages/relay/src/messages.ts` | 169 |
| `packages/relay/src/pause.ts` | 19 |
| `packages/relay/src/presence.ts` | 142 |
| `packages/relay/src/server.ts` | 601 |
| `packages/relay/src/sessions.ts` | 295 |
| `packages/relay/src/store.ts` | 1377 |
| `packages/relay/src/sync.ts` | 40 |
| `packages/relay/src/thread-state.ts` | 75 |
| `packages/relay/tests/migration.test.ts` | 139 |
| `packages/relay/tests/relay.test.ts` | 467 |
| `packages/relay/tests/sessions.test.ts` | 367 |
| `packages/relay/tests/store-auth.test.ts` | 102 |
| `packages/relay/tests/threads.test.ts` | 671 |
| `packages/relay/tsconfig.json` | 8 |
| `tests/integration/claim-race.test.ts` | 120 |
| `tests/integration/companion.test.ts` | 355 |
| `tests/integration/console.test.ts` | 122 |
| `tests/integration/inject-ack.test.ts` | 102 |
| `tests/integration/local-auth.test.ts` | 372 |
| `tests/integration/log-correctness.test.ts` | 279 |
| `tests/integration/log-spool.test.ts` | 228 |
| `tests/integration/log.test.ts` | 133 |
| `tests/integration/modes-authority.test.ts` | 203 |
| `tests/integration/peer-activity.test.ts` | 106 |
| `tests/integration/principle-boundaries.test.ts` | 155 |
| `tests/integration/reconnect.test.ts` | 88 |
| `tests/integration/room-filter.test.ts` | 131 |
| `tests/integration/room.test.ts` | 154 |
| `tests/integration/session-surface.test.ts` | 257 |
| `tests/integration/shutdown.test.ts` | 146 |
| `tests/integration/steer-framing.test.ts` | 99 |
| `tests/integration/steering.test.ts` | 212 |
| `tests/integration/threads-cli.test.ts` | 92 |
| `tests/integration/wakes-cli.test.ts` | 186 |
