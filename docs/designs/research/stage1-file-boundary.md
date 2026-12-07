# Stage 1 implementation file boundary

Status: approved implementation boundary, based on 9fe933c plus the README bootstrap. Milestones 0, 1 and 2 are implemented in codex/saw-stage1-shell; server and capture paths remain future work. Windows schema regeneration checks, lint, workspace typechecks and all 170 tests pass after the milestone 2 review fixes; Linux CI is pending. The lists retain phase ownership and historical scope.

## Remove in the strip milestone

Export existing relay data outside the repo before removal; do not enumerate or remove untracked databases or personal files automatically. Newly generated README contracts inside retired directories are documentation cleanup, recorded explicitly when known.

- `packages/cli/src/commands/join.ts`
- `packages/cli/src/commands/share-relay.ts`
- `packages/cli/src/commands/thread.ts`
- `packages/cli/src/commands/up.ts`
- `packages/cli/src/daemon/client.ts`
- `packages/cli/src/daemon/companion.ts`
- `packages/cli/src/daemon/cursor.ts`
- `packages/cli/src/daemon/daemon.ts`
- `packages/cli/src/daemon/local-api.ts`
- `packages/cli/src/daemon/local-auth.ts`
- `packages/cli/src/daemon/log-spool.ts`
- `packages/cli/src/daemon/pause.ts`
- `packages/cli/src/daemon/run-context.ts`
- `packages/cli/src/daemon/state.ts`
- `packages/cli/src/daemon/wake.ts`
- `packages/cli/src/hooks/pre-tool.ts`
- `packages/cli/src/mcp/call.ts`
- `packages/cli/src/mcp/server.ts`
- `packages/cli/src/mcp/tools/peer-activity.ts`
- `packages/cli/src/mcp/tools/room.ts`
- `packages/cli/src/mcp/tools/status.ts`
- `packages/cli/src/mcp/tools/thread-open.ts`
- `packages/cli/src/mcp/tools/work-log.ts`
- `packages/cli/src/relay-http.ts`
- `packages/cli/src/tunnel.ts`
- `packages/cli/src/web/server.ts`
- `packages/cli/src/web/static/app.js`
- `packages/cli/src/web/static/index.html`
- `packages/cli/src/web/static/style.css`
- `packages/cli/tests/cursor-sessions.test.ts`
- `packages/cli/tests/local-auth.test.ts`
- `packages/cli/tests/log-spool.test.ts`
- `packages/cli/tests/tunnel.test.ts`
- `packages/cli/tests/up-resolve.test.ts`
- `packages/cli/tests/wake-adapter.test.ts`
- `packages/cli/tests/web-list-lane.test.ts`
- `packages/cli/tests/web-plain-speech.test.ts`
- `packages/cli/tests/web-surface.test.ts`
- `packages/relay/Dockerfile`
- `packages/relay/README.md`
- `packages/relay/package.json`
- `packages/relay/src/boundary.ts`
- `packages/relay/src/claims.ts`
- `packages/relay/src/index.ts`
- `packages/relay/src/join.ts`
- `packages/relay/src/log.ts`
- `packages/relay/src/messages.ts`
- `packages/relay/src/pause.ts`
- `packages/relay/src/presence.ts`
- `packages/relay/src/server.ts`
- `packages/relay/src/sessions.ts`
- `packages/relay/src/store.ts`
- `packages/relay/src/sync.ts`
- `packages/relay/src/thread-state.ts`
- `packages/relay/tests/migration.test.ts`
- `packages/relay/tests/relay.test.ts`
- `packages/relay/tests/sessions.test.ts`
- `packages/relay/tests/store-auth.test.ts`
- `packages/relay/tests/threads.test.ts`
- `packages/relay/tsconfig.json`
- `packages/shared/src/frames.ts`
- `packages/shared/src/invite.ts`
- `packages/shared/src/modes.ts`
- `packages/shared/src/sessions.ts`
- `packages/shared/src/threads.ts`
- `packages/shared/tests/sessions.test.ts`
- `packages/shared/tests/threads-modes.test.ts`
- `tests/integration/claim-race.test.ts`
- `tests/integration/companion.test.ts`
- `tests/integration/console.test.ts`
- `tests/integration/inject-ack.test.ts`
- `tests/integration/local-auth.test.ts`
- `tests/integration/log-correctness.test.ts`
- `tests/integration/log-spool.test.ts`
- `tests/integration/log.test.ts`
- `tests/integration/modes-authority.test.ts`
- `tests/integration/peer-activity.test.ts`
- `tests/integration/principle-boundaries.test.ts`
- `tests/integration/reconnect.test.ts`
- `tests/integration/room-filter.test.ts`
- `tests/integration/room.test.ts`
- `tests/integration/session-surface.test.ts`
- `tests/integration/shutdown.test.ts`
- `tests/integration/steer-framing.test.ts`
- `tests/integration/steering.test.ts`
- `tests/integration/threads-cli.test.ts`
- `tests/integration/wakes-cli.test.ts`

## Change

- `.specify/memory/constitution.md` (approved Stage 1 applicability note; preserve historical text)

The shell/milestone details in the Stage 1 design assign phase ownership. Tests retained here are rewritten to retain helper coverage and remove retired-feature assertions; they are not silently deleted.
- `vitest.config.ts` (milestone 1 verification fix: discover only live workspace directories; directory README files must not be loaded as Vitest configurations)
- `.github/workflows/tests.yml`
- `README.md`
- `package-lock.json`
- `package.json`
- `packages/cli/bin/saw.js`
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
- `packages/cli/tests/launch.test.ts`
- `packages/cli/tests/summary.test.ts`
- `packages/shared/package.json`
- `packages/shared/src/index.ts`
- `packages/shared/src/log.ts`
- `packages/shared/src/messages.ts`
- `packages/shared/tests/boundary.test.ts`
- `specs/001-saw-shared-workspace/spec.md`
- `tests/integration/helpers.ts`
- `tests/integration/package.json`
- `tests/integration/vitest.config.ts`

`packages/shared/src/messages.ts` and `log.ts` survive milestone 1 as reusable helper implementations and are deleted only after their tests and exports move to note-checks/redact in milestone 2. Root README bootstrap additions must be preserved when later rewriting the product overview.

## Create

Consumer-repo `.saw/hooks/*.cjs` and `.claude/settings.json` are outputs of init, not functional files silently added to this source checkout during resolution. The source templates, tests and plugin assets that generate/package them are listed.
- `.agents/plugins/marketplace.json`
- `.claude-plugin/marketplace.json`
- `.github/workflows/release.yml`
- `LICENSE`
- `deploy/docker-compose.yml`
- `deploy/github-app-manifest.json`
- `deploy/litestream.yml`
- `docs/cloud-sessions.md`
- `docs/self-hosting.md`
- `packages/cli/src/api-client.ts`
- `packages/cli/src/commands/doctor.ts`
- `packages/cli/src/commands/handoff.ts`
- `packages/cli/src/commands/login.ts`
- `packages/cli/src/commands/logout.ts`
- `packages/cli/src/commands/note.ts`
- `packages/cli/src/commands/notes.ts`
- `packages/cli/src/commands/off.ts`
- `packages/cli/src/commands/pickup.ts`
- `packages/cli/src/commands/status.ts`
- `packages/cli/src/commands/sync.ts`
- `packages/cli/src/entire.ts`
- `packages/cli/src/git.ts`
- `packages/cli/src/hooks/session-end.ts`
- `packages/cli/src/merge-detect.ts`
- `packages/cli/src/outbox.ts`
- `packages/cli/src/session-state.ts`
- `packages/cli/src/templates/handoff-skill.ts`
- `packages/cli/src/templates/hook-launcher.ts`
- `packages/cli/src/token-store.ts`
- `packages/cli/tests/api-client.test.ts`
- `packages/cli/tests/init.test.ts`
- `packages/cli/tests/merge-detect.test.ts`
- `packages/cli/tests/note-command.test.ts`
- `packages/cli/tests/notes-command.test.ts`
- `packages/cli/tests/off.test.ts`
- `packages/cli/tests/outbox.test.ts`
- `packages/cli/tests/pickup.test.ts`
- `packages/cli/tests/session-state.test.ts`
- `packages/cli/tests/sync.test.ts`
- `packages/cli/tsconfig.check.json`
- `packages/entire-saw/tsconfig.check.json`
- `packages/entire-saw/bin/entire-saw.js`
- `packages/entire-saw/package.json`
- `packages/server/Dockerfile`
- `packages/server/package.json`
- `packages/server/src/access.ts`
- `packages/server/src/auth.ts`
- `packages/server/src/config.ts`
- `packages/server/src/db.ts`
- `packages/server/src/github/app-access.ts`
- `packages/server/src/github/pr-summary.ts`
- `packages/server/src/github/webhook.ts`
- `packages/server/src/index.ts`
- `packages/server/src/jobs/catchup.ts`
- `packages/server/src/migrations/001_initial.ts`
- `packages/server/src/rate-limit.ts`
- `packages/server/src/routes/auth.ts`
- `packages/server/src/routes/health.ts`
- `packages/server/src/routes/merge-links.ts`
- `packages/server/src/routes/notes.ts`
- `packages/server/src/routes/pickup.ts`
- `packages/server/src/routes/settings.ts`
- `packages/server/src/routes/tokens.ts`
- `packages/server/src/web/layout.tsx`
- `packages/server/src/web/project.tsx`
- `packages/server/src/web/projects.tsx`
- `packages/server/src/web/style.css`
- `packages/server/src/web/task.tsx`
- `packages/server/src/web/tokens.tsx`
- `packages/server/tests/access.test.ts`
- `packages/server/tests/auth.test.ts`
- `packages/server/tests/deletion-restore.test.ts`
- `packages/server/tests/migrations.test.ts`
- `packages/server/tests/notes.test.ts`
- `packages/server/tests/pickup.test.ts`
- `packages/server/tests/pr-summary.test.ts`
- `packages/server/tests/settings.test.ts`
- `packages/server/tests/webhook.test.ts`
- `packages/server/tsconfig.check.json`
- `packages/server/tsconfig.json`
- `packages/shared/scripts/build-spec.ts`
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
- `plugins/claude/.claude-plugin/plugin.json`
- `plugins/claude/hooks/hooks.json`
- `plugins/claude/skills/handoff/SKILL.md`
- `plugins/codex/.codex-plugin/plugin.json`
- `plugins/codex/README.md`
- `plugins/codex/skills/handoff/SKILL.md`
- `scripts/package-integrations.mjs`
- `spec/note.v1.json`
- `spec/notes-v1.md`
- `tests/integration/e2e.test.ts`
- `tests/integration/tsconfig.check.json`

## Required milestone verification

Every live workspace gets an explicit typecheck script/config. Install with the regenerated npm lockfile; run lint, typecheck, tests and CLI help independently at milestone 1. Later stages additionally assert schema regeneration, route contracts, isolated SQLite migration and the cases named in the Stage 1 designs. No check result is implied by listing a command.

## Generated directory-guide cleanup

These guides describe the current proof of concept. If retained in the implementation baseline, remove them with their retired modules and update the surviving guides in the same milestone as the code they describe. This resolution does not delete any current code or guides.

### Additional Remove paths

- `packages/cli/src/daemon/README.md`
- `packages/cli/src/mcp/README.md`
- `packages/cli/src/mcp/tools/README.md`
- `packages/cli/src/web/README.md`
- `packages/cli/src/web/static/README.md`
- `packages/relay/src/README.md`

### Additional Change paths

- `packages/cli/bin/README.md`
- `packages/cli/README.md`
- `packages/cli/src/commands/README.md`
- `packages/cli/src/hooks/README.md`
- `packages/cli/src/README.md`
- `packages/cli/src/templates/README.md`
- `packages/README.md`
- `packages/shared/README.md`
- `packages/shared/src/README.md`

## Documentation already applied during resolution

The predecessor copy, approved amendments, follow-up spike evidence and next-brainstorm notes are already present under `docs/designs/research/`. The constitution applicability note is also applied; preserve it when updating that historical document. This described resolution-time status. Milestone 1 has since applied the strip list, rewritten the shell and added its check configurations and process tests; later additions remain unimplemented.

## Approved re-audit contract clarifications

Accepted by the author on 2026-12-07: task aliases and revision-bound bindings use the existing shared API, server route and migration files; lifecycle event persistence uses the existing session-state/outbox/handoff files; handoff suppression uses existing note/pickup/PR handlers. Packaging uses the listed manifests, hook template/installer, packaging script and release workflow. The one added handwritten file above is the alias JavaScript check configuration. No additional package or service is proposed.
