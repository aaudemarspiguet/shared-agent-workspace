# Implementation contract review

[✅ LGTM]

## Coverage evidence

Standalone review of milestones 0–2 against baseline `9fe933cfa57a1a10e44afcba86719f8d37ef6c1f`. The reviewer used a fresh conversation context (`fork_turns:none`), retrieved no conversation history or memory, and changed no application files. Host instruction-file exclusion remains unverified.

Read the full EGM Lite skill, including Section 4, and the full bundled Codex integration instructions. Read `intake.md` and parsed the complete `inventory.json`. Audited all 125 tracked-patch file headers against the inventory and inspected complete documentation hunks, including old and new design text. Per the parent's scope clarification, semantic review of unrelated deleted implementation bodies belongs to the cleanup/format reviewers; this report does not claim that coverage.

All 15 primary `contracts` inventory entries were read completely:

- `.specify/memory/constitution.md`
- `docs/designs/research/spikes.md`
- `docs/designs/research/stage1_decisions.md`
- `docs/designs/saw-intent-notes.md`
- `specs/001-saw-shared-workspace/spec.md`
- `docs/designs/research/app-only-access-spike.md`
- `docs/designs/research/claim-spikes/local-results.json`
- `docs/designs/research/claim-spikes/run-local-spikes.mjs`
- `docs/designs/research/claim-spikes/run-windows-hooks.py`
- `docs/designs/research/claim-spikes/spike-package-lock.json`
- `docs/designs/research/claim-spikes/windows-hook-results.json`
- `docs/designs/research/concepts_brief.round2.md`
- `docs/designs/research/next-brainstorm.md`
- `docs/designs/research/stage1-claim-spikes.md`
- `docs/designs/research/stage1-file-boundary.md`

Also read the root README and every changed surviving directory README: `packages/README.md`, `packages/cli/README.md`, `packages/cli/bin/README.md`, `packages/cli/src/README.md`, `packages/cli/src/commands/README.md`, `packages/cli/src/hooks/README.md`, `packages/cli/src/templates/README.md`, `packages/shared/README.md`, and `packages/shared/src/README.md`.

Read `spec/notes-v1.md`; full shared `note.ts`, `note-checks.ts`, `api.ts`, `merge-link.ts`, `redact.ts`; `scripts/build-spec.ts`; the shared API contract test; root/CLI/shared manifests; CI workflow and Vitest configuration. Read current CLI launcher, `cli.ts`, `index.ts`, `config.ts`, `commands/init.ts`, hook input/inject/stop/health/install/summary modules and agent-text template. Compared the implemented format, identity/edit/clear response shapes, original-request hashing, source/revision binding metadata and privacy limitations with the approved design. Future authentication, storage, capture, distribution and product trials were not treated as implemented deliverables.

## Scope and integrity checks

- All 160 inventory entries were parsed. Every existing snapshot file matched its recorded SHA-256; every existing live checkout file matched the same hash. No inventoried deleted path unexpectedly survived.
- All 125 tracked-patch headers matched inventory entries; every tracked inventory entry appeared in the patch.
- Compared every changed non-research path with the exact file-boundary lists: no out-of-bound runtime/config/test path found.
- Compared original author-decision rows with the patch: amendments remain appended and the superseded historical record is preserved. Current-code README claims match the inspected shell and format modules.

## Commands and probes

- `node --import tsx packages/shared/scripts/build-spec.ts --check` — passed; generated JSON Schema exactly matches current Zod generation.
- `node node_modules/vitest/vitest.mjs run packages/shared/tests/api-contract.test.ts` — passed, 6/6 tests. First sandboxed attempt failed because Vitest could not write its temporary bundled configuration; approved unsandboxed retry passed.
- Spawned the actual `node packages/cli/bin/saw.js` launcher with captured status/stdout/stderr and `{}` stdin: `--help` and `--version` returned 0; `init` returned 2 with the unavailable explanation; retired `room` returned 2; `hook session-start`, `prompt-submit`, `pre-tool`, `stop`, and `session-end` each returned 0 with empty stdout/stderr.
- `npm run spec:check` initially hit the sandbox's Git Bash named-object denial; direct Node execution of the same script passed. Sandboxed `git status --short` reported the worktree projection error; `git rev-parse HEAD` returned the supplied baseline. These environment failures were not classified as product defects.

## Limitations

This review did not repeat the full test suite, Linux CI, installation, live cloud secrets, GitHub authorization, issue closure, relay-data export, plugin release or product trials. The supplied research evidence explicitly limits those claims. Historical spike scripts/results were inspected for agreement; their live experiments were not rerun. In particular, the local spike script depends on its historical temporary dependency directory and absolute scratch source path containing the old validator, so replay requires reconstructing that historical fixture. No new external-document or live-service verification was performed. The other reviewers own detailed shared-format algorithm and retired-implementation regression coverage.
