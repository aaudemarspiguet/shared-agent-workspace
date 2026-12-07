# SAW Stage 1: shared notes for coding agents

*   **Author:** Amogh Paruvelli
*   **Status:** Revised after author resolution; implementation and live verification gates remain
*   **Date:** 2026-12-07
*   **Predecessor:** [`research/concepts_brief.round2.md`](research/concepts_brief.round2.md) (exact copy of `C:/Users/amogh/saw/concepts_brief.md`, captured 2026-12-07), [`research/stage1_decisions.md`](research/stage1_decisions.md) (historical author decisions A1–A19 and approved amendments A20–A26), [`research/spikes.md`](research/spikes.md). Follow-ups: [App access](research/app-only-access-spike.md), [claim checks](research/stage1-claim-spikes.md), [implementation file boundary](research/stage1-file-boundary.md).
*   **Mockups:** Stage 1 page of the SAW canvas (https://claude.ai/artifact/MUWMD3mhfXGfx9xt7GnQNy#page-s1). Several boards still show notes as repo files and predate A5; they will be redrawn after the Technical Plan.

--------------------------------------------------------------------------------

## Overview

SAW has your coding agent leave short notes about what it decided, why, and what it gave up on. SAW stores and serves those notes, so the next person's agent picks up where you left off, and anyone on the team can see what was decided across all their projects. Your code stays where it is, on GitHub; only the notes go to SAW.

Stage 1 is the smallest version that can be tested:

*   **An open note format.** A short spec and a JSON Schema. Any agent or tool can write and read notes in this format without depending on SAW's own service.
*   **Writing notes.** The developer’s own agent writes a note while it works, at the moment it makes a decision, drops an attempt, or takes a task. Notes go to the SAW server; only the temporary A12 outbox is retained locally until delivery.
*   **Visible on upload to teammates.** Notes are shared with authorized project teammates, including when the code repository is public. Schema, code-paste and supported secret-pattern checks run before upload; the agent must not copy private prompt text. Arbitrary private prose can still pass these checks (G6, A20). Authors can edit or delete their own notes afterward.
*   **Pickup.** When a session opens a task, SAW gives the agent the last handoff, checked against the commits made since. The agent can also ask SAW for notes mid-task, when it needs context for a decision.
*   **Handoff.** `/handoff` turns a session's notes into a short handoff the developer can edit. If the developer closes the session without it, a shorter draft is built from the notes alone.
*   **`saw` CLI.** `saw init` connects a repo to a SAW project. `saw status` shows where a task stands.
*   **A web view.** Sign in for read-only note/handoff browsing, personal token management and the project’s PR-summary control.

Agents write and fetch notes through the `saw` CLI (TP1); the Technical Plan defines the commands.

**Open core with a hosted option.** The core (format, CLI, hooks, server and web view) is open source under MIT or Apache 2.0, and anyone can run their own server. Author's team and testers use a hosted instance in Stage 1. Some later features will be closed and offered only in the hosted version; the format and everything needed to write, store, serve and read notes always stays open. There is no billing in Stage 1.

Stage 1 is built by stripping the proof-of-concept repo (`aaudemarspiguet/shared-agent-workspace`) in place, in a git worktree, after this design is approved (author decision A1).

## The Problem

When one developer picks up work another developer (or their own earlier session) started, the code and the git log say *what* changed, not *why*. These are lost:

*   **Decisions and their reasons**, including the options that were rejected.
*   **Dropped attempts**, so the next agent tries the same dead end again.
*   **Open questions** the previous person meant to raise.
*   **Who is working on what.**

In the proof of concept, Amogh and Shrey worked around this by switching between their coding agent and a separate chat room, and telling the agent to "read the room". Pickup worked when the context was rich, but it depended on a second app and on remembering to pull updates by hand.

The tools available today miss in specific ways:

*   **Commit messages and PR text** are written for reviewers, at the end, and rarely record rejected options or dropped attempts. T3 measures how much they already capture.
*   **A hand-written `HANDOFF.md`** depends on the developer remembering to write it, and goes stale with no warning.
*   **Captured conversations** preserve source context but need privacy and sharing controls. SAW tests whether concise outcome notes improve pickup without ingesting transcripts. [Entire now advertises shared memory and cross-repository search](https://entire.com/); transcript capture alone is not the limit of its current offering, and SAW’s usefulness advantage remains a hypothesis.

**The proposed solution:** the agent writes short, typed notes *while it works*, when it still knows why it made each choice. SAW serves them back to the next agent at the moment they are useful, and shows them to the team in one place. Nobody writes a handoff from scratch or switches apps to stay informed.

## Goals

Stage 1 succeeds when all of the following hold. G3 to G7 use the thresholds the brief wrote down in advance (section 2.7).

*   **G1. Agents can write and read notes where developers work.** Claude Code on a laptop, Claude Code on the web with SAW allowed in its network settings, and Codex write a note that passes validation and is stored by the SAW server. They also get notes back from it. Spike S8 records the tested cloud setups; current secret delivery and other surfaces retain explicit gates.
*   **G2. Pickup is automatic and honest.** Opening a task in Claude Code loads the last handoff with a correct "N commits since". It marks notes whose code changed since as stale instead of dropping them. It says plainly when the last session ended without a handoff, when notes may be missing, or when SAW could not be reached.
*   **G3. Notes beat the alternatives for pickup.** In the T2 replay benchmark, a fresh agent given SAW notes scores at least 25 points (of 100) above git log alone and at least 10 above a `HANDOFF.md`. It retries dropped approaches at most half as often as with git log alone.
*   **G4. Agents capture what matters, without noise.** In the T3 capture week, notes reach at least 70% recall of the decisions and dropped attempts the author lists at day end, with commit messages alone at least 25 points lower. At least 80% of notes are rated useful by their author.
*   **G5. Capture stays cheap and quiet.** Note-writing adds under 5% of session tokens and fewer than one nudge per three edit turns.
*   **G6. Private content is prohibited, and the pre-upload controls are tested.** Every note passes schema, length, code-paste and supported secret-pattern checks before upload and before entering the local outbox. Agents are instructed never to copy private prompts. SAW does not read transcripts or user prompts and cannot mechanically recognize arbitrary private prose copied or paraphrased from them. Test fixtures must reject all supported secret/code-paste cases; the T3 stored-note audit must find no private prompt text or secrets. A clean audit is evidence about that test, not a universal detection guarantee. A detected leak stops the capture pilot until its cause and remediation are recorded.
*   **G7. People keep using it.** Both developers' agents are still writing notes in week 2 (SAW is on by default once signed in, so staying signed in doesn't count), and at least 3 live takeovers occur where notes answered something git could not.
*   **G8. The web view answers "what was decided" across projects.** A signed-in member sees every project they belong to and each task's notes and latest handoff, without opening a terminal.
*   **G9. Anyone can run their own server.** Following the README, someone outside the team runs the open-source server and web view and connects a repo to it.

If G3 or G4 fails, the brief's written fallbacks apply: ship as a convention only (spec plus instruction snippet), narrow to commit trailers, or build on Entire.

## Non-Goals

Out of scope for Stage 1:

*   **Billing, paid plans and closed features.** The open-core line is drawn later.
*   **A feed across people, Ask why, and comments on notes.** These wait for the stakeholder test (T5). The Stage 1 web view only lists notes and handoffs; reviewers discuss the reasoning in the PR, where the GitHub App posts a summary (A18).
*   **A desktop app.** It may wrap the web view later.
*   **Storing notes in the repo or keeping them on the device.** Notes live on the SAW server (author decision A5). Any temporary copy kept while SAW is unreachable is deleted once uploaded.
*   **Capturing or storing transcripts or prompt text.** Agents must not copy prompt text into notes; SAW implements no transcript reader or prompt comparison input. The limits of mechanical detection are explicit in G6 and A20.
*   **Blocking or controlling the agent.** SAW nudges and informs; it never blocks tool calls.
*   **Monitoring and productivity measurement.** Shared session records expose timing for capture debugging. They do not reliably establish effort or productivity. No scores, rankings or per-person duration dashboard are built; see A21.
*   **Chat or messaging**, and **replacing Slack, Git, a forge or the coding agent.**
*   **Ingesting Entire transcripts.** Stage 1 may link to an Entire checkpoint by id; it never reads or copies its content.
*   **Decision lineage views, directed or partial handoffs, and IntentDiff.** These are Stage 2 or later. The note format keeps the fields they need (`supersedes`, `anchors`, `to`, `scope`).
*   **The product name.** Stage 1 ships as `saw`; renaming waits.

## Open Questions

*   **Will agents write notes worth reading?** The toy-task runs that assessed note quality produced trivial decisions; this is not a representative quality benchmark. The structural noise rules help; the one-week note test decides.
*   **Does Codex pickup work through `AGENTS.md` alone?** Codex does not run Claude Code hooks (S8), so pickup there depends on the agent following an instruction.
*   **Does the Stop-hook nudge work on Windows?** The Claude Code 2.1.337 synthetic local CLI fixture passed in the follow-up spike. SAW’s threshold/reset logic and packaged integration still need their own checks.
*   **How do SAW's hooks coexist with Entire's?** Spike S6, not started.
*   **Is a handoff built from notes alone readable enough to approve?** Spike S7, not started.

*   **MIT or Apache 2.0.** Picked at repo setup.

## Technical Plan (Architecture)

*Decisions TP1 to TP6 were made by the author on 2026-12-07; each is marked where it appears. The spikes behind them are in `research/spikes.md`.*

**Where agents run.** Most work is local: Claude Code in the desktop app, VS Code or a terminal; Codex, Cursor and other agents in an editor. There the agent runs on the developer's machine and SAW needs nothing beyond `saw login`. Some work runs in cloud sessions: Claude Code cloud sessions started from the app, phone or claude.ai, and Codex in ChatGPT. Only those need the cloud setup below. Dev containers, WSL and SSH remotes count as local, but the CLI and token must be inside them.

### Components

Stage 1 has five parts. Everything except the hosted instance is in the open core.

| Part | What it is | Runs where |
| --- | --- | --- |
| Note format | Spec (`spec/notes-v1.md`) plus JSON Schema (`spec/note.v1.json`). Defines kinds, fields, length caps and privacy rules | Published with the repo; any tool can use it |
| SAW server | Stores notes, checks them again, serves them by project, task and commit, and runs sign-in | SAW's hosted instance, or self-hosted |
| `saw` CLI | `init`, `status`, `login`, the hook commands, and the commands agents use to write and fetch notes (`saw note`, `saw notes`) | Developer's machine and cloud sessions (installed with `npx`) |
| Agent integration | Claude Code hooks (SessionStart, Stop, SessionEnd), the `/handoff` skill, and the `AGENTS.md` / `CLAUDE.md` section | Committed into each repo by `saw init`, and in the Claude Code plugin |
| Web view | Read-only note/handoff browsing, personal tokens and project administration | Served by the SAW server |

```text
 Developer's machine or cloud session                     SAW server (hosted or self-hosted)
 ┌─────────────────────────────────────────┐            ┌──────────────────────────────────┐
 │ Coding agent (Claude Code, Codex, ...)   │            │ API: notes, handoffs, projects   │
 │   │  writes a note at a decision          │  HTTPS    │   - validates again              │
 │   ├─ saw note --json '{...}' ────────────┼──────────▶ │   - stores in SQLite (TP2)       │
 │   ├─ saw notes --file path:line (TP6)     │           │   - serves by project/task/commit│
 │ Hooks (call the saw CLI):                 │◀──────────┼─ pickup text, notes on request  │
 │   SessionStart → fetch handoff + notes    │            │                                  │
 │   Stop         → nudge once if no note    │            │ GitHub sign-in, tokens (TP5)     │
 │   SessionEnd   → upload deterministic     │            │                                  │
 │                  handoff draft            │            │ Web view + account controls ◀── browser │
 │ Local check: schema, code-paste, secrets │            └──────────────▲───────────────────┘
 │ Outbox if SAW is unreachable (TP3)        │                           │ merge webhooks,
 └─────────────────────────────────────────┘                           │ repo access (TP4, TP5)
                                                              GitHub (code stays here)
```

### Settled parts

*   **Agents write and fetch notes through the `saw` CLI only (TP1, author's choice).** The agent runs `saw note --json '<note>'`; the CLI checks the JSON against `spec/note.v1.json`, runs the local checks below, uploads it, and prints either the stored id or the reason it was rejected. `saw notes` (by task, file or commit) returns notes as JSON for the agent to read mid-task. Hooks call the same commands. The instruction snippet in `AGENTS.md` / `CLAUDE.md` tells the agent when to run them. Reasons: one write path and one sign-in; it works in every agent that has a shell; S8 Run 5 did not load the repository MCP server in that tested Codex cloud setup. It does not establish universal current MCP behavior; CLI-only remains the author’s selected Stage 1 interface. A remote MCP connector on the SAW server is planned for later; the server API is shaped so the connector is a thin layer over the same calls.
*   **Cloud sessions (spike S8 and current documentation).** S8 demonstrated direct environment-token delivery and reachability after configuring the tested environments. The CLI explicitly honors `HTTPS_PROXY`, `HTTP_PROXY` and `NO_PROXY`; do not rely on every runtime honoring proxy variables automatically. An explicit `host_not_allowed` response identifies a policy denial. DNS/proxy connection failures say “SAW is unreachable; check allowed domains, proxy and service status,” rather than proving the allowlist is the cause or reporting “no notes.” Current network-secret setup can allow its destination as well; the host-specific delivery contract and real CLI test apply. Repository hooks in Claude cloud are supported only on the documented surfaces (including single-repository, non-project-thread restrictions); setup must disclose unsupported surfaces. Verify that a new cloud task actually contains the installed integration; the historical setup-snapshot incident is not a universal claim about current refresh behavior.
*   **Server: a new small service on SQLite (TP2, author's choice).** HTTP only. Nothing is reused from `packages/relay` except the hashed-token approach; the note checks are ported from `packages/shared`. One instance in Stage 1. The database is streamed to object storage (for example Litestream) and a restore is tested before testers' notes go in. All queries go through Kysely with a deliberately portable text/integer subset. A future Postgres move still needs actual migrations, driver checks, data transfer and an operational cutover; the representative spike does not measure that cost.
*   **Unreachable server: local outbox (TP3, A12).** Checked notes wait in immutable per-note envelopes under the user’s private config directory, never in the repo. Eligible enabled network commands retry bounded batches; off/logout never trigger delivery. Retries are idempotent and preserve original origin/project/author. Valid unsent notes expire after 14 days with a warning. This is A12’s temporary exception to A5. An ephemeral cloud environment can lose undelivered state if destroyed; saved-state behavior differs by host, so the CLI discloses the risk rather than assuming every session end deletes it. See the exact outbox contract below.
*   **Linking notes to code after merges (TP4).** Retain provider-neutral original-to-landed commit pairs from the GitHub webhook, CLI sync and scheduled catch-up. Local code verifies mappings where possible; ambiguous, shallow or rewritten histories remain explicitly unresolved. Capture-time SHAs do not prove uncommitted work belongs to that commit. The detailed association contract below defines pending anchors and merge-mode limits.
*   **Sign-in and tokens (TP5, A23).** Verify identity through GitHub, then use the App’s own installation credentials for later team-access checks. Do not retain reusable personal GitHub grants. Agents continue to use their own revocable SAW tokens (A14). Keychain locally, host-specific proxy-secret delivery in supported cloud environments, direct environment-token fallback. Minimal-App access and real proxy-delivery tests remain gates.
*   **Looking up past decisions: agents in Stage 1, people later (TP6, author's choice).** `saw notes --file path:line` (and `--commit`) runs `git blame` locally, maps each commit to notes through the server (branch commits directly, merged commits through merge links), and returns JSON. The `AGENTS.md` / `CLAUDE.md` section tells the agent to run it before changing code that has notes, and to set `supersedes` when its new decision replaces one. The human-readable `saw why` and its web view page are Stage 2. This keeps the brief's Stage 2 placement for the human command.
*   **Reasoning in the pull request (A18, A25).** Keep one managed comment per PR, updated after relevant note and project changes. Private PRs receive decisions, dropped attempts, the selected handoff and authenticated links. Public PRs receive only a generic link to the team-only SAW page; no note-derived content or session metadata. Unknown visibility publishes no note text. Repo admins can turn the comment off. Pull-request permissions can expose patches even without Contents permission, so restrict operations/fields and never upload code. See the projection contract below.
*   **Entire (A19).** When a note's commit carries Entire's checkpoint trailer, the CLI copies the checkpoint id into the note's `entire_checkpoint` field and the web view shows it as a link. SAW never reads or uploads Entire's transcripts. `@saw/cli` is also published as `entire-saw`. Both are reverted if spike S6 shows the hooks or trailers don't coexist. Confirm the current documented trailer name and compatibility in S6 rather than assuming the format remains undocumented.
*   **Signing in is the opt-in (A17).** Committed hooks run for everyone who pulls the repo. With no token they do nothing except print, once per repo per machine, that SAW is set up and `saw login` turns it on. With a token, SAW is on in every session in repos that have it. `saw off` (or `SAW_OFF=1`) turns it off for one session, and `"enabled": false` in `.saw/config.json` turns it off for the repo. The pickup text always starts with one line saying SAW is on, so nobody forgets. Replaces brief D6 (`SAW_SESSION=1`). G7 is measured as active note-writing in week 2, not as switching on.
*   **Pickup on Codex.** Codex does not run Claude Code's committed hooks, so `AGENTS.md` tells the agent to run `saw pickup` at the start of a task. Pickup there depends on the agent following the instruction. A Codex hook is not tested.

*   **Notes are checked before storage.** The CLI validates the complete note, applies the caps and structural rules, scans every free-text field for the supported secret patterns, and applies the existing code-smuggling detector. The server repeats these checks for note creation and editing. Unsafe content is rejected as a whole, never silently redacted and uploaded. Diagnostics contain only error code, field path and counts. `findSmuggledContent` is a code-paste detector, not a prompt-overlap detector. The instruction snippet prohibits copying prompts; no transcript reader, prompt comparison input or prompt retention is implemented in Stage 1. This leaves residual private-prose risk, explicitly accepted by the author in A20.

The version-1 secret fixtures and checks cover PEM private-key headers; GitHub `ghp_`/`gho_`/`ghu_`/`ghs_`/`ghr_` and `github_pat_` token-shaped strings; AWS AKIA/ASIA identifiers; `sk-` service-key-shaped strings; SAW's own token format; and assignments to api_key/secret/token/password with a nonempty credential-shaped value. Store literal expressions and their positive/negative fixtures in `note-checks.ts` and its test, version them with the format, and name the matched rule in the content-free error. This is a finite supported pattern set, not a general claim that all secrets or private prose can be recognized.
*   **Structural noise rules (from the brief, section 2.4).** A `decision` needs at least one rejected alternative and a reason. A `dropped` needs a reason. A `done` that only repeats a commit subject is rejected. About 3 notes per turn and 30 per session; over the cap the agent is told to merge or skip.
*   **Pickup.** Select the newest reviewed handoff, otherwise a labeled unreviewed draft, with uncovered note revisions. Compute commit distance locally; unavailable history stays unknown and changed anchors stay visible as stale. Print before acknowledging locally. The detailed session contract covers repeated starts and interruptions.
*   **Session boundaries and history.** Keep shared start/end records for missing-capture debugging. Timing is exposed but is not a reliable productivity measurement. Automatic history expiration and retention settings are deferred after the pilot (A21); author edit/delete remains. A start without an end warns that notes may be missing.
*   **Stop nudge.** A qualifying first Stop callback may request a note at the detailed threshold; `stop_hook_active` prevents recursive nudges. The hook never vetoes a coding tool call. Local counters are not uploaded as productivity telemetry.
*   **Handoff.** `/handoff` assembles done / decided / dropped / open / next from notes for developer review. SessionEnd can make a deterministic, unreviewed draft with no model call, but cannot displace a reviewed handoff. Coverage includes note IDs and revisions.
*   **Visible right away, editable after.** Notes are visible to project members on upload. Authors can edit or delete their own notes; an edit keeps the original id and records `edited_at`.
*   **Hooks never break the coding tool.** Every hook exits 0 on any SAW failure, emits no continuation request on failure, and logs a content-free line locally for `saw doctor` (keeps the rule from `packages/cli/src/hooks/io.ts`).
*   **Field names follow the settled terms.** `project_id` and `task_id` replace the brief's `workspace_id` and `thread_id`. A task maps to one branch by default.
*   **Team-only permission boundary (A24).** Repository ownership or actual collaborator/team membership is required as well as effective repo access. Being able to read public code alone never authorizes SAW notes or session history. Admin controls need a fresh admin check.

### Verification gates before relying on each path

| Gate | Earliest usable slice | Required evidence / failure action |
| --- | --- | --- |
| Schema/CLI privacy fixtures | Milestone 2 | All stated schema/code/secret cases pass; the approved A20/A21 policies are enforced before live capture |
| App-only authorization | Milestone 4, before depending on the access path | Dedicated SAW installation token proves minimal-permission collaborator/effective-role checks, public/private membership separation, admin identity and access removal; connector results alone do not pass this gate |
| Proxy-injected credentials | Milestone 3 test endpoint plus CLI HTTP prototype | Real Claude and Codex runs prove their respective header-insertion / placeholder-substitution modes; until then advertise env-token fallback as demonstrated and proxy mode as unverified; failure requires author decision before changing A14 |
| Cloud hooks from desktop-started sessions | Milestone 5 hook slice | Record SessionStart output reaching the agent for that surface; otherwise label surface unsupported pending author decision, not silently working |
| Windows Stop decision (S5) | Milestone 5 Stop slice | Local Claude 2.1.337 synthetic fixture passed on Windows in the follow-up spike; still verify SAW threshold/reset behavior and the packaged hooks |
| Entire coexistence (S6) | Before publishing A19 integration/alias in milestone 5 | Confirm trailer name/hooks; apply A19's already-authorized revert contingency on demonstrated conflict and record the result |
| Deterministic draft readability (S7) | Milestone 5 note/pickup slice | Author reviews sample draft and records problems before live pilot |
| Public-repository privacy | Milestone 4 comment slice | Public PR gets only the approved generic link; private PR gets the authorized summary; visibility-change reconciliation and denied-link access pass |
| PR comment in agent review views | Milestone 4 comment slice | Record what each tested review surface displays/uses; do not generalize to untested applications |
| T2 replay | Start at 5A after format/server core and 4A identity/access, before 4B projection or the full web/deploy work | 8–10 sealed takeover points, answer keys before arm runs, 3 fresh runs per arm; git, HANDOFF, SAW, transcript/Entire where available; retain brief thresholds and fallback decision record |
| T3 capture pilot/week | Minimal write/pickup, then hosted pilot after tested restore | Daily author list; recall/precision/usefulness, commit/PR control, tokens/nudges, privacy audit; record threshold pass/fail and fallback |
| T4 / G7 | Week 2 of pilot | Alternate handoff and SAW arms, ≥3 useful live takeovers, actual continued note-writing by both people |

The [claim checks](research/stage1-claim-spikes.md) distinguish current documentation, observed local results and unrun target-environment checks. Historical S1–S8 observations remain traceable rather than being silently promoted to universal guarantees.

## Changes from the Concept Brief

This design reverses or amends these brief decisions on purpose (author, 2026-12-07). Decision ids refer to `research/stage1_decisions.md`.

| Brief | This design | Why |
| --- | --- | --- |
| D2: notes as in-tree files | Notes on the SAW server (A5) | Notes shouldn't pile up in repos; the cross-project view needs a server |
| D3: shared when you commit and push | Visible right away (A7) | Follows from hosting; the secret check moves before upload |
| D4: the file format is the API; tools are conveniences | Agents write through `saw note` (A10); the format stays an open spec | With hosted notes there is no file to write |
| D6: on per session with `SAW_SESSION=1` | Signing in is the opt-in (A17) | Least friction across local and cloud surfaces |
| D7: nothing hosted in v0 | Hosted server and web view with read-only note browsing (A5, A6) | As D2 |
| D9: comments on note files in the PR | GitHub App summary comment in the PR (A18) | Notes are no longer in the PR |
| D12: twelve kinds plus `summary_plain` | Ten kinds; `request` as a field; `gap` computed (A16) | Fewer choices for agents |
| D13: archive the PoC, new repo | Strip in place (A1) | Keeps issues and CI |
| Stage 1: `saw check` linter, pre-commit and CI | CLI checks before upload; the server checks again | Nothing is committed |
| Stage 2: `saw why` | Agent lookup in Stage 1, human command in Stage 2 (A15) | Agents can see decisions before revising them |
| Stage 1 acceptance: notes survive squash merge | Notes resolve to the merged commit through merge links (A13) | Notes are not in git history |
| Open risk 4: leaks are permanent after push | Notes can be deleted | Notes never enter git history |

Approved resolution amendments: A20 narrows the mechanically enforceable privacy promise; A21 preserves shared history and defers automatic expiry; A22 defines the read/trust boundary; A23 selects App-only access checks; A24 makes public-repo notes team-only; A25 limits public PRs to a generic link; A26 clears/inactivates dependent handoff prose after source-note changes. These author-approved changes supplement the historical decisions.

Kept from the brief: D1 (open source), D5 (stored handoff, deterministic draft, `/handoff`), D8 (reader after T5), D10 (terms), D11 (Entire trailer link and alias, A19), D14 (tests T1 to T5), D15 (open standard).

## Alternatives Considered

Alternatives come from two places: the concept brief (section 4, round 2) and the decisions taken while drafting this design (A5 to A15, TP1 to TP6). Where drafting reversed a brief decision, both are listed.

### Where notes are stored

| Alternative | Outcome and reason |
| --- | --- |
| **SAW server, hosted or self-hosted (A5)** | **Chosen.** Notes don't pile up in repos or on devices; the cross-project web view needs a server anyway; a leaked secret can be deleted, because notes never enter git history. Cost: a server, accounts and auth move into Stage 1, and cloud sessions need SAW's domain allowed (S8). |
| In-tree note files, one per note (brief D2) | Rejected by author (A5): notes should be served, not accumulate in every repo. Spike S3 showed in-tree files survive every merge mode, so this was the strongest git-only option. S8 Run 2 observed repeated warnings from a tracked Stop-hook log. The follow-up Git fixture showed ignored untracked state leaves status clean; cloud UI behavior for ignored/external state is untested. |
| A single `.saw/log.jsonl` | Rejected in the brief: concurrent appends conflict. |
| Git notes | Rejected in the brief: lost on squash, hidden on GitHub, need a custom refspec. |
| Custom refs (Entire's model) or an orphan branch | Rejected in the brief: not fetched by default and invisible on GitHub. Current official Claude documentation says its cloud git proxy rejects non-branch pushes; no such push was exercised in this follow-up. |
| Commit trailers only | Rejected as a store in the brief; S3 showed trailers stop parsing after a squash merge. |
| Building on Entire's refs | Rejected in the brief: needs transcripts and an undocumented format. |

### How agents write and read notes

| Alternative | Outcome and reason |
| --- | --- |
| **`saw` CLI only, JSON checked against the schema (TP1, A10)** | **Chosen.** One write path and one sign-in; works in any agent with a shell, locally or in the cloud. |
| Agent writes the note file directly from instructions (brief D4, author's earlier A3) | Superseded by A5: with notes on a server there is no file to write. |
| Local MCP tool (stdio, committed `.mcp.json` / `.codex/config.toml`) | Rejected by author: S8 Run 5 showed Codex cloud does not load a repo's MCP server, so it would reach Claude Code only, as a second interface to maintain. |
| Remote MCP connector on the SAW server | Deferred by author: needs OAuth and a second path; its possible benefit (no allowed-domain step in Claude Code cloud sessions) is untested and would not cover pickup, which runs in a hook. The server API is shaped so it can be added as a thin layer. |
| LLM extraction from transcripts | Rejected in round 1: reads prompts. |
| Git only, no notes | The control arm of the note test, not a product option. |

### Server storage

| Alternative | Outcome and reason |
| --- | --- |
| **New small service on SQLite (TP2, A11)** | **Chosen.** Smallest server that meets Stage 1; one process and one file to self-host. Kysely provides both dialects. The representative follow-up transfer passed, but production migration cost is unmeasured and dialect-specific features still differ. |
| Grow the PoC relay (`packages/relay`) | Rejected by author: most of its 3,241 lines serve the dropped live-coordination model (threads, claims, presence), and A1 deletes it. |
| New service on Postgres from the start | Rejected by author for Stage 1: Stage 1 is a test with few users; Postgres becomes worthwhile when the hosted service needs more than one instance. |

### Sessions that can't reach SAW

| Alternative | Outcome and reason |
| --- | --- |
| **Local outbox, sent on the next successful call (TP3, A12)** | **Chosen.** Covers offline laptops with no new infrastructure. Accepted gap: cloud sandboxes deleted before the queue is sent lose it. |
| Ride along in the git push on a `saw/outbox/*` branch | Rejected by author: branch clutter whenever the server or app is down, and it ties delivery to the GitHub App. |
| No notes without network | Rejected by author: every session in an unconfigured environment would lose its notes. |

### Linking notes to code after merges, and git hosts

| Alternative | Outcome and reason |
| --- | --- |
| **GitHub with fallbacks: webhook, CLI detection, catch-up job (TP4, A13)** | **Chosen.** Immediate in the normal case and self-repairing when a webhook is missed; the merge-link record is provider-neutral, so other hosts plug in later. |
| Ask GitHub only when someone reads | Rejected by author: rate limits, slow first lookups, and the web view can't list merged notes until someone asks. |
| CLI reporting only | Rejected by author as the only source: merges stay unlinked until someone runs `saw` with the branch; kept as a fallback. It also gives no repo-access check. |
| GitHub and GitLab in Stage 1 | Rejected by author: about twice the provider work (sign-in, permission lookups, webhooks) before the note test. |

### Credentials

| Alternative | Outcome and reason |
| --- | --- |
| **The person's own token everywhere; keychain locally, network or HTTP secret in the cloud (TP5, A14)** | **Chosen.** One kind of token and exact attribution. Accepted risk: a leaked token can do anything its owner can until revoked. |
| Project-scoped agent tokens | Rejected by author: attribution blurs in shared cloud environments, and more tokens to manage. |
| Short-lived tokens from the cloud's own identity (OIDC) | Rejected by author: Codex has OIDC, Claude Code cloud sessions don't document any, and host-specific proxy-secret delivery remains subject to the live integration gate (documented mechanisms, environment-variable delivery demonstrated). |
| Leave cloud sessions out of Stage 1 | Rejected by author: excludes people who work through Codex in ChatGPT or Claude Code background sessions. |

### Looking up past decisions

| Alternative | Outcome and reason |
| --- | --- |
| **Agents in Stage 1 (`saw notes --file`), people in Stage 2 (TP6, A15)** | **Chosen.** Agents can check earlier decisions before changing code; the human command keeps the brief's Stage 2 placement. |
| `saw why` for people and agents in Stage 1 | Rejected by author: during the one-week test there are few merged notes, so it would mostly answer "no notes". |
| Everything in Stage 2 | Rejected by author: agents would revise decisions without seeing them. |

### Surfaces, visibility and product model

| Alternative | Outcome and reason |
| --- | --- |
| **CLI plus a web view with read-only note browsing (A6)** | **Chosen.** The server already exists; the author wants notes across projects. |
| CLI only, no app (brief) | Rejected by author (A6) once notes were hosted. |
| Desktop app | Deferred: can wrap the web view later. |
| **Visible right away (A7)** | **Chosen.** Replaces brief D3 ("shared when you commit and push"); the secret check moves before upload, and authors can edit or delete. |
| **Open core with a hosted option, MIT or Apache 2.0 (A8, A9)** | **Chosen by the author to encourage adoption** (not a measured outcome); the note format and everything needed to write, store, serve and read notes stays open. |
| Source-available licence (FSL or BSL) | Rejected by the author to avoid source-available restrictions and licensing ambiguity; a relative adoption effect was not measured. |
| Entire plugin only; format spec only | Rejected in the brief: ties SAW to Entire, or ships no product. |

### Reader and feed (brief, after T5)

| Alternative | Outcome |
| --- | --- |
| Local `saw ask` on the asker's key; GitHub Action on `/why`; hosted reader | All after the stakeholder test T5; Stage 1 has no Ask why. |
| Static feed page; hosted feed via webhooks; answers posted back to the tracker | After T5. A6's web view shows notes per project and task, not a feed. |

## Detailed Implementation

All paths are relative to the root of `aaudemarspiguet/shared-agent-workspace`, which is stripped in place (A1) on a branch in a git worktree. Work follows the explicit milestone dependency order below; each milestone ends green in CI.

### Choices made here (one defensible answer each)

| Need | Choice | Why |
| --- | --- | --- |
| Language and runtime | TypeScript on Node 22 LTS, npm workspaces | Already the repo's toolchain (`package.json`, `tsconfig.base.json`, vitest, eslint) |
| HTTP framework (server) | Hono on `@hono/node-server` | Small, typed routes, built-in JSX for server-rendered pages, runs the same on any host |
| Database access | Kysely with `better-sqlite3` | Typed queries and a Postgres dialect permit reuse of the abstraction; production migration cost is unmeasured. The spike tests a selected portable subset, not all migrations |
| Migrations | Kysely's migrator, numbered files | Same tool for SQLite now and Postgres later |
| Schema validation | zod (shared), exported to JSON Schema for `spec/note.v1.json` | Already used in `packages/cli`; one source of truth for the CLI, the server and the published schema |
| GitHub integration | `@octokit/app` and `@octokit/webhooks` | Official libraries for App auth, installation tokens and webhook signature checks |
| CLI proxy support | `undici`'s `EnvHttpProxyAgent` as the global dispatcher | Honors `HTTPS_PROXY`, `HTTP_PROXY` and `NO_PROXY` (S8) without depending on a Node flag |
| CLI keychain | `@napi-rs/keyring`, falling back to a user-only file in the config folder | Maintained native keychain bindings for macOS, Windows and Linux |
| Web view | Server-rendered HTML from Hono JSX, one small CSS file, no client framework | Read-only note pages plus account/project controls; server-rendered forms; no client framework |
| Backups | Litestream sidecar streaming to S3-compatible storage | Continuous SQLite replication with point-in-time restore |
| Note ids | ULID, minted by the client | Sortable, safe to mint offline (outbox), makes uploads idempotent |
| Licence | Apache 2.0 (A9; selected by the author at milestone 0) | Explicit patent grant; root LICENSE contains the selected text |

### Runtime and check configuration

Packages execute TypeScript through `tsx`, as the current CLI does; the new server starts with `tsx src/index.ts`. This stage does not introduce compiled distribution output. Each live workspace gets `typecheck: tsc --noEmit -p tsconfig.check.json`; its check config includes source, tests and scripts with `rootDir` omitted and `noEmit: true`. Root `typecheck` runs workspace scripts with `--if-present`; CI separately asserts that every live code workspace declares the script, so omission cannot pass silently. The server config sets `jsx: react-jsx` and `jsxImportSource: hono/jsx`. Root `build` aliases `npm run typecheck`; generated schema has its own command. Root and server manifests declare `tsx`; the CLI declares `ulid`, and the server declares `@types/better-sqlite3`. Shared retains zod 3 and explicitly adds `zod-to-json-schema`; dependency versions and npm integrity records are fixed in the regenerated lockfile before the milestone is accepted. No package outside the approved boundary is added opportunistically.

### Note JSON format (what the command-line tool and server exchange)

UTF-8 JSON, maximum 32 KiB encoded per note. Writers use `schema_version: 1`; unknown versions or fields are rejected by writers/server with 422. Readers of exported future notes retain unknown fields and show unknown kinds as attributed generic records; they do not interpret them as instructions. Note IDs, task IDs, user IDs and session IDs are ULIDs. GitHub numeric IDs are decimal strings, never floating-point values. SHAs are 40 lowercase hexadecimal characters in Stage 1; unsupported object formats return `unsupported_git_format`, not an invented SHA. Text caps below count Unicode code points. All free-text strings are checked recursively. Arrays default empty only where explicitly stated.

| Client field | Required / exact limits |
| --- | --- |
| `schema_version`, `id`, `task_id`, `session_id`, `kind` | Required; version 1; ten A16 kinds only |
| `subject` | Required, 1–120 characters; lifecycle subjects fixed to `Session started` / `Session ended` |
| `source` | Required: `cli` or `hook`; open format can retain future source strings on read |
| `provenance` | Required: `agent`, `human`, or `agent-approved`; descriptive provenance, never authorization |
| `client_created_at` | Required RFC3339 UTC timestamp; displayed only as client-reported metadata |
| `reason` | Required for decision/dropped, 1–280 characters; optional for other outcome kinds |
| `alternatives` | Decision requires 1–3 strings, each 1–280; empty for other kinds |
| `request` | Optional `{kind: jira\|linear\|gh_issue\|url\|verbal, ref: string}`; ref 1–300; URL refs HTTPS without userinfo or query secrets; never prompt text |
| `anchors` | Default []; maximum 8 `{path, line_start, line_end, revision, snippet_hash?}`; path is repo-relative POSIX, 1–512, no absolute path/`..`/NUL; lines positive, end ≥ start; revision is `{commit_sha}` or `{pending_head, worktree_fingerprint}`; optional hash is SHA-256 |
| `supersedes` | Default []; maximum 8 existing outcome-note IDs in this project; no self-reference; no lifecycle targets |
| `commit_sha`, `entire_checkpoint` | Optional capture-time SHA and checkpoint ID (1–200 chars); absence permitted for uncommitted work; association rules below govern later lookup |
| `payload` | Required object with exact kind-specific shape below |

| Kind | Payload and additional rules |
| --- | --- |
| decision | `{}` plus required reason and alternatives |
| dropped | `{}` plus required reason |
| done | `{commit_subject?: string}`; subject normalized by whitespace/case must differ from the declared commit subject; this is a noise heuristic, not semantic proof |
| question, next_step, take, release | `{}`; subject carries the short outcome; optional reason still capped |
| handoff | `{reviewed: boolean, checked_at_head: sha\|null, covered: [{id,revision}], sections: {done,decided,dropped,open,next}, to?: string, scope?: string}`; covered ≤30 IDs, section entries ≤30 per section and ≤280 chars each, combined note still ≤32 KiB; recipient/scope are future-readable metadata, no directed delivery in Stage 1 |
| session_start, session_end | `{started_head: sha\|null}` / `{ended_head: sha\|null}`; shared with authorized teammates under A21; no arbitrary body text |

Stored responses add server-owned `project_id`, `author_id`, `created_at`, `updated_at`, `revision` (integer starting 1), `edited_at`, `deleted_at` and effective visibility. Clients cannot set these fields. The full canonical create request is hashed separately from its mutable representation. PUT replay with the same identity and original canonical request returns the current representation without overwriting edits; another body or author returns 409. A deleted ID remains tombstoned and cannot be recreated. PATCH accepts only subject/reason/alternatives/request/anchors/supersedes/payload/entire_checkpoint with `If-Match: revision`; it merges supplied fields, removes optional fields only via explicit null, then validates the complete result. Stale revision returns 412. Immutable IDs, kind, author and capture timestamps cannot change. A successful edit increments revision. DELETE clears all note content, anchors, request pointers, checkpoint IDs and bindings, retains only tombstone identity/author/times/hash/revision, and returns 204 on repeat. Logs and audit rows never retain deleted body text.

For request hashing, canonical JSON recursively sorts object keys, preserves array order and string values, and emits UTF-8 without insignificant whitespace. Only schema-valid finite integers occur in numeric fields. The immutable original request hash is not recomputed after edits. Creation and mutation transactions commit the note and mark affected PR summaries dirty together.

### Storage contract

Kysely migrations use portable text/integer columns (encoded hashes/identifiers are text; no assumed cross-dialect blob type), primary/foreign keys, indexes and transactions; validation of JSON is in shared code, not a SQLite-only JSON query. Application IDs are text ULIDs; timestamps are UTC RFC3339 text; booleans are 0/1; JSON columns are canonical JSON text. Every primary ID is unique. Foreign keys are enabled on every SQLite connection and indexed. Child note/project/task/author references use foreign keys; deleting a project is not an API in Stage 1.

| Table | Canonical fields and constraints |
| --- | --- |
| users | id PK; `github_id` unique decimal text, mutable `github_login`, created_at; identity is numeric GitHub ID |
| tokens | id PK, user FK; hash unique; name 1–80; nullable last_used_at/revoked_at; token plaintext never stored |
| projects | id PK; github_repo_id unique decimal text, owner/name current display, installation_id required, default_branch, pr_summary_enabled default true, created_at; no per-PR map JSON here |
| task_aliases | composite PK `(project_id,alias_id)`, canonical task FK; immutable task/branch mapping under the offline task contract |
| tasks | id PK, project FK, created_at; unique `(project_id, branch_name)`; `branch_name` stores the exact validated branch; optional `pr_number`; `capture_warning` boolean default false; task ULID is the URL identifier |
| notes | id PK; project/task/author FKs; canonical create hash, mutable JSON body, kind/session/capture SHA, revision ≥1, created/updated/edited/deleted times, nullable invalidated_at/invalidation_reason for handoff metadata stubs; indexes `(project_id,task_id,created_at,id)` and `(project_id,session_id)` |
| note_bindings | composite PK `(note_id, source_note_revision, anchor_id, original_sha, landed_sha, path, line_start, line_end)`; source/verification/hash metadata; no code snippets |
| merge_links | id PK, project/task FKs, created_at; unique `(project_id,task_id,original_sha,landed_sha)`; provider-neutral pairs plus merge target/source/verification; first valid report for the same pair wins; conflicting claims are retained as unverifiable metadata, not silently substituted |
| access_cache | PK `(user_id,project_id)`; can_read/can_admin/checked_at; 10-minute read TTL, no cached authorization for admin mutations |
| audit_log | id PK; actor FK/action/note-or-token ID/time only; no request text, tokens or prior note body |
| web_sessions | hashed random session ID PK, user FK, expiry and CSRF-secret hash; no bearer token plaintext |
| pr_states | PK `(project_id,pr_number)`; task FK, comment_id nullable, dirty_version, sent_version, next_attempt_at, failures, disabled; worker state survives restart |

Existing `LogRedaction` is `{field,reason,summary}[]`, a redaction-event list. New rejected-note diagnostics are `{rejected_fields: number, secret_matches: number, code_matches: number}` plus fixed error codes/field paths; no field value or free-text summary. No partially cleaned note is stored. Tests assert this distinction.

### Route semantics

Project prefix is `/v1/projects/{owner}/{repo}`. Branch names travel in JSON to `POST /tasks/resolve` as `{branch,proposed_task_id?}` and return `{task_id,branch,accepted_alias?}` (200 existing, 201 new); path parameters always use ULID task IDs. Access required before task creation. All note creation returns 201 (new) or 200 (identical original replay), PATCH 200, DELETE 204. GET notes returns `{items,next_cursor}` ordered by server `(created_at,id)` ascending; limit defaults 50, maximum 100. `since` is an opaque base64url cursor of that ordering, creation-only, not an edit-change feed; malformed/filter-incompatible cursors return 400. `kind` must be one of the ten known kinds. Browser views reload current representations so edits are reflected.

`POST /notes/by-commit` accepts `{commits:[sha]}` (1–100 unique SHAs) and returns `{results:[{commit,notes,verification}], unresolved:[{commit,reason}]}`; each note appears once per result. `GET /tasks/{id}/pickup?session_id=` returns `{handoff,uncovered_notes,capture_warning,verification}`; team-authorized lifecycle records remain available for debugging under A21; no public read access. `POST /notes/{id}/bindings` adds author-validated pending/rewrite associations without mutating the original note body. `POST /merge-links` accepts the paired mapping described under pending anchors and merge repair and returns 201 or 200 for an existing pair. Ordinary project members cannot impersonate note authors.

Errors are `{error,message,field?,counts?}` with a fixed content-free message: 400 malformed syntax/cursor, 401 no or revoked credential, 403 known unauthorized mutation, 404 unavailable project/note (including inaccessible resources), 409 reused ID/conflicting association, 412 revision mismatch, 422 schema/noise/privacy violation, 429 limit with Retry-After seconds, 503 unavailable GitHub/SAW dependency. No error echoes note or token content. A logged-in member sees a tombstone for a deleted known note ID; normal lists omit it. Response serialization applies visibility to lists, direct IDs, lookup and pickup alike.

### API route inventory

All project-relative paths below use `/v1/projects/{owner}/{repo}`. Every project route enforces team access; note mutations also enforce author identity and project-setting changes require fresh admin authority. Browser mutations additionally require the session/CSRF controls below.

| Method and path | Request / response contract |
| --- | --- |
| `GET /v1/projects` | Only projects for which the current user has authorized team access |
| `POST <project>/tasks/resolve` | `{branch,proposed_task_id?}` → canonical task ID, branch and optional accepted alias |
| `PUT <project>/notes/{id}` | Canonical v1 create request → current stored representation; idempotent original-request hash |
| `PATCH / DELETE <project>/notes/{id}` | Conditional author edit / body-clearing author delete as specified above |
| `GET <project>/notes?task=&since=&kind=&limit=` | Authorized, ordered `{items,next_cursor}` |
| `POST <project>/notes/by-commit` | `{commits:[sha]}` → results plus unresolved reasons |
| `POST <project>/notes/{id}/bindings` | Author-validated derived associations under the anchor/sync contract |
| `GET <project>/tasks/{task_id}/pickup?session_id=` | Selected handoff, uncovered notes, capture warnings and verification state |
| `POST <project>/merge-links` | Provider-neutral original-to-landed pairs; 201 new / 200 existing pair |
| `PATCH <project>/settings` | `{pr_summary_enabled:boolean}`; fresh admin check |
| `POST /v1/auth/github` | Temporary GitHub device-flow user credential → verified own-user SAW token; no persistent personal grant |
| `GET /v1/me` | Authenticated SAW identity for delivery/queue attribution |
| `GET / POST /v1/tokens`, `DELETE /v1/tokens/{id}` | Owner-only listing, one-time token creation response and revocation |
| `GET /auth/github/start`, `GET /auth/github/callback`, `POST /auth/logout` | Browser identity/state/session lifecycle |
| `POST /github/webhook` | Signature-verified PR and installation/access events; event processing remains idempotent |
| `GET /healthz` | Unauthenticated, content-free liveness only |

### Pending anchors, rewritten commits and merge repair

Every note binding records `source_note_revision` and a stable `anchor_id` in addition to the note ID, original/landed SHAs, path, range, source and verification. Compute anchor_id as SHA-256 of the canonical anchor object from that source revision. Add source revision and anchor ID to the binding uniqueness key. `POST /notes/{id}/bindings` accepts `{source_note_revision, anchor_id, original_sha, landed_sha, path, line_start, line_end, snippet_hash?, source, verification}` and requires `If-Match` to equal the current note revision. Only the note author may submit a binding; the server verifies that the named anchor exists in that revision and that supplied anchor fields correspond to it. A revision mismatch is 412, an absent/mismatched anchor is 422, and an identical existing binding is 200 rather than a duplicate.

Lookup considers a binding effective only for the note's current revision and matching anchor ID. Any successful note PATCH makes old bindings historical/inactive; the next sync can validate and append bindings for the new revision, even if the anchor text itself did not change. Do not mutate an old binding into a new claim. A note DELETE clears its bindings as already specified. A delayed sync racing PATCH cannot attach a stale association to the current note. Commit-level capture metadata and provider merge links remain separately labeled evidence; they do not revive a retired line association.

Define the new fields in shared `api.ts`/note association types, `migrations/001_initial.ts`, server note/binding handlers and the existing CLI sync implementation. Test anchor path/range/hash replacement, a binding request racing PATCH, duplicate binding replay and lookup with historical versus effective bindings in the existing API/sync/notes tests.

Notes retain capture-time SHA as evidence, never as proof that uncommitted code belongs to that commit. For a dirty anchor, the CLI records pending HEAD, file/line range and SHA-256 of whitespace-normalized selected text locally; only the hash, never a snippet, is uploaded. `saw sync` is a new command called by the instruction snippet after commit and before handoff. Every enabled CLI call also checks whether local HEAD/default-branch refs changed and invokes that same bounded sync; it does not install or intercept a git pull hook. The user can explicitly run `saw sync` after an external pull. At most one sync per observed ref pair is attempted per session; missing prerequisites are reported.

On sync, a pending anchor binds to a commit only if the file's normalized selected text matches uniquely in the committed tree and the commit actually changed those lines. A clean pre-existing-code anchor binds directly. Deleted or multiply matching text remains pending/unverifiable. The original capture request is immutable; bindings are append-only derived records, authorized by the note's author and labeled client-reported. No general fuzzy/symbol inference is presented as verification.

A merge record contains original-to-landed commit pairs, target tip, source and verification level. Merge commits preserve ancestor commit identities directly. For squash, the CLI compares `git patch-id --stable` of the original branch's combined diff against the landed commit's parent diff; equality binds each original commit to the squash SHA. For rebase, it compares individual stable patch IDs within the local interval from merge-base(original head,target tip) to target tip; each original must have exactly one landed match. Duplicates, conflict-resolved patches, unavailable objects, shallow history, or more than 250 candidates yield unverifiable mappings; they never turn known task notes into an assertion of no notes. The CLI uses argument-array git calls; branch/path strings never become shell programs. No code or diff content is sent to SAW.

GitHub webhook and 15-minute catch-up persist PR number, base/head/merge SHAs and original PR commit metadata using pull-request read permission. Direct ancestor mappings and a known single squash target can be reported as provider-reported, but the server does not infer a rebase correspondence from the final tip. The CLI fills missing correspondences using local code. Catch-up and webhook are still active sources; unresolved mappings remain visible by task and carry a verification warning in commit lookup. The first validated report for each `(project,task,original_sha,landed_sha)` is retained; later reports cannot overwrite it. A conflicting different target is explicitly unverifiable pending author resolution. Supports A13's three sources without requesting Contents permission.

Tests: dirty note→commit, amend/force-push, merge/squash/multi-commit rebase, duplicate patch IDs, conflict resolution, shallow/deleted branch, PR-first/note-first discovery, repeated reports and missed webhook. Report correspondence completeness separately from successful webhook delivery. A CLI unavailable after a rebase leaves honest unresolved lookup; this disclosed limit is accepted; do not claim universal immediate resolution.

### Sessions, pickup, handoff and switching off

Before any lifecycle upload, persist the entire checked canonical create request, including the note ID, task ID, first `client_created_at` and starting/ending HEAD, not only the note ID. A logical event key is SHA-256 of canonical JSON `[normalized_origin,project_id,user_id,task_session_ulid,event_kind]`, where event_kind is `session_start` or `session_end`. Plugin and committed-hook invocations use the same key. Store the event record under the user-private session state with exclusive publish-once ownership across processes; a losing process reads the winner's complete record and replays it. No network request may precede durable publication of the complete record. An incomplete/corrupt record causes a visible repair warning and no upload, never a replacement ID that could duplicate accepted work.

Keep the fixed operational lifecycle fields needed to reproduce the start/end request for that task-session even after its delivery outbox item is removed. These automatic events have fixed subjects and no arbitrary note prose. Repeated callbacks replay the original body; they do not refresh a timestamp or HEAD under the same ID. The existing disabled/authentication rules still prevent delivery when SAW is off or the identity does not match.

SessionEnd's deterministic draft is a separately recoverable event. Its key is SHA-256 of canonical JSON `[normalized_origin,project_id,user_id,task_session_ulid,"handoff_draft",sorted_covered_id_revision_pairs]`. The first writer snapshots the current note bodies/revisions, draft text, checked-at HEAD, ID and timestamp and publishes the full checked request before sending. The same covered set reuses that request and draft ID, including when a previous unreviewed draft already exists. A different covered revision set can create a new draft; it still cannot displace a reviewed handoff. Skip empty sessions and coverage already satisfied by a reviewed handoff.

Persist end-event and draft-event delivery states separately. Pending draft payloads are temporary outbox data governed by the same user-private protections and 14-day unsent expiry, not a new permanent local note store. On acknowledgement, atomically replace the draft event's payload record with only its ID, coverage digest, original-request hash and accepted status, then remove its delivered outbox item. An accepted-status replay skips upload; cleanup removes an acknowledged item left by interruption. No delivered handoff prose is intentionally retained locally. If the end upload succeeds but draft upload fails or the process stops, the next invocation resumes the same still-pending draft event. A crash after server acceptance but before local acknowledgement is repaired by exact PUT replay from the pending payload. Concurrent invocations may duplicate a request, never create separate notes for one logical event. Use existing planned `session-state.ts`, `hooks/session-end.ts`, outbox and handoff code; no daemon is introduced. Tests cover concurrent plugin/repository callbacks, timestamp stability, before/after-publication interruptions, end-accepted/draft-pending recovery, acknowledged-payload cleanup and changed covered revisions.

Resolve project/branch to a task before creating the first lifecycle record. Use the harness session ID as a local stable lookup key when available; mint and persist one ULID task-session segment for the note wire format rather than assuming the harness ID is a ULID. Otherwise require `saw pickup --session <ULID>` once and retain it in the process environment/instruction context for later commands. Without a stable session identifier, hooks warn and skip capture; they do not attach one user's work to an arbitrary last session. Store only operational state under the user config root, keyed by origin/project/user/harness session: start/end note IDs, starting HEAD, active branch/task, disabled flag, last acknowledged pickup, last nudge and pending note bindings. Never store prompts or transcripts. The full canonical start/end event record is durably published before upload; repeated callbacks reuse its ID and entire request under the event contract above. A branch change within one harness session creates a separate task-session segment; it does not move earlier notes.

Pickup selects the newest reviewed handoff for the task, using `(created_at,id)` for ties, plus notes/revisions not listed in its `covered` set. With none reviewed, select the newest unreviewed draft, label it unreviewed and include uncovered notes. If the reviewed handoff comes from another branch head, show verification state and do not pretend its base exists locally. Missing base/history yields `commits since: unknown`; stale anchors are shown rather than discarded. SessionEnd generates a deterministic draft only if no reviewed handoff covers that session's current outcome-note revisions. It never displaces the chosen reviewed handoff. Deterministic draft order is note creation order then ID; kinds map done→done, decision→decided, dropped→dropped, question→open, next_step→next; take/release appear only as subject metadata. Empty sessions produce no draft. Each handoff carries covered IDs/revisions and checked_at_head. S7 still tests readability.

After pickup text is fully written to stdout, atomically persist the selected handoff ID/revision and covered note revisions to that session's local state. This is the replacement acknowledgement owner, not a server GET side effect or a retained daemon API. A print failure records no acknowledgement. Failure after printing but before local persistence can cause a repeat, never a false loaded state. A fresh device/harness session starts with no acknowledgement. Tests cover every interruption boundary.

`.saw/config.json` has `server_url`, `project`, optional `enabled` default true, and the installed `integration_version` from the distribution contract. `saw off --session <id>` atomically marks the current task-session disabled; `SAW_OFF=1` or repo `enabled:false` takes precedence over all network/outbox actions. Add `packages/cli/src/commands/off.ts` and tests. No token: one setup notice per repo/machine and no uploads. Proxy credentials require explicit host-specific delivery configuration under the authentication contract; a successful authenticated probe is not a claim that the sandbox has the real secret. `SAW_TOKEN` overrides keychain; an explicit empty variable is treated as invalid configuration, not fallback.

Stop nudge: compute changed-line delta since the last note/nudge against the recorded session baseline, exclude `.saw/` and generated files, threshold 40 added+deleted lines, minimum 4 edit turns between nudges. If `stop_hook_active` is true, exit 0 without another nudge or block; a qualifying first callback may request one note. Counters stay local and are neither note fields nor server telemetry. Existing `gitWhat` may aid file discovery but does not supply line deltas. If the harness exposes no reliable edit-turn boundary, no Stop nudge is claimed on that harness; record that support limit. Test baseline/reset and repeated Stop callbacks; G5 remains measured in T3.

### Handoff source changes and current-copy suppression

Handoff coverage is a dependency, not only a pickup cursor. On every handoff read, selection or projection, validate each covered `(note_id,revision)` against the current authorized, non-deleted source note. A missing/deleted source or revision mismatch makes that handoff ineligible. Return only its ID, attribution and a fixed source-changed/source-deleted status; suppress its section text through direct reads, lists, pickup and managed PR projection. If no valid handoff remains, say so and return currently authorized source notes rather than silently reusing the stale handoff. Suppression does not turn an automatic draft into a reviewed handoff.

Source-note PATCH/DELETE and affected-handoff invalidation take effect in the same database transaction and mark dependent PR projections dirty. Clear the invalidated handoff's currently stored free-text content as well as suppressing it: retain only its ID, kind, author, timestamps, coverage references and incremented revision, with server-owned `invalidated_at` and `invalidation_reason` (`source_changed` or `source_deleted`). API reads return that metadata stub without a normal note payload. Read-time validation is also required so a missed invalidation cannot expose old sections. Do not fabricate a replacement for another author's reviewed prose. Its author can publish a new handoff rebuilt/reviewed against current sources, or repair their own handoff with a complete valid conditional edit; reactivation requires all coverage to match current sources. A replacement cannot claim coverage of a deleted or superseded source revision. Normal author delete rights remain. Backup retention and the limits on previously delivered copies still apply.

This explicitly extends the current controlled-copy behavior to source-linked handoffs, including those written by another teammate. It does not promise detection/removal of text manually copied into an unrelated note without a coverage link, or retraction of already received external copies. Automatic drafts must list every source note used in their text; the handoff skill must include all supplied source-note revisions it uses. A source edit/delete can temporarily remove a reviewed handoff from pickup until replacement; the author accepted that tradeoff in A26 on 2026-12-07.

Tests belong in `packages/server/tests/pickup.test.ts`, `notes.test.ts`, `pr-summary.test.ts` and `deletion-restore.test.ts`: source delete/edit after both reviewed and unreviewed handoffs, another author's handoff, all serialization routes, missed invalidation, PR update, and restore of an older snapshot followed by deletion reconciliation. A stale handoff must not republish deleted text.

### Shared history and interpretation of timing

SessionStart and SessionEnd remain attributed, timestamped records shared with authorized project teammates, within the ten-kind set selected in A16. This preserves debugging of missing notes and unfinished sessions. A start without an end produces a capture warning; it does not establish how long a person actively worked.

These records expose session timing. Session duration, note frequency and missing end events are weak operational signals, not reliable measures of effort, productivity, performance or workload. Stage 1 builds no productivity scores, rankings, per-person duration dashboard or monitoring feature and does not use these signals as evidence of individual contribution.

Automatic expiration of shared history and project/team retention settings are deferred until after the Stage 1 pilot. Existing authors' own-note edit/delete rights remain. The temporary unsent outbox still expires after 14 days, and encrypted backups still retain snapshots for 7 days; those are different lifecycles. Lists, direct-ID reads, commit lookup, pickup and web views apply the same team-membership access boundary to lifecycle records and outcome notes. Test author, teammate and non-member paths, including public repositories.

### PR projection, deletion and restore

Handle PR opened/reopened/synchronize/closed actions, plus note create/edit/delete and project-setting changes. Resolve an open PR by its head repository/branch; persist its task association. Every relevant transaction increments `pr_states.dirty_version`; a single worker coalesces updates to at most once per minute per PR. Persist comment ID and sent_version. Before sending, re-read current authorized, non-deleted outcome notes and the handoff selected by the session contract. PR summaries contain decisions, dropped attempts and the selected handoff, not raw lifecycle records. Before writing any note-derived content, confirm the PR is private. On a public PR, post only a generic link to the authenticated project/task page: no note text, titles, counts, authors, session timing or handoff excerpts. The link destination enforces team membership. If visibility is unknown, publish no note-derived content. Reconcile existing comments when repository visibility changes or catch-up detects a change. This public-PR exception to A18 was explicitly approved by the author. A hidden HTML marker keyed by project/PR identifies the App-owned comment; if its ID was lost or the comment deleted, search that PR's App-owned marked comments before creating another. Do not overwrite a human comment. Retry 429/5xx/network failures using Retry-After or 1/5/15-minute bounded backoff; leave dirty state visible in doctor after repeated failures. Replayed events are idempotent.

`PATCH /v1/projects/{owner}/{repo}/settings` with `{pr_summary_enabled:boolean}` requires a fresh repo-admin check and browser CSRF protection. Disabling schedules deletion of the App-owned comment; enabling rebuilds it. Note edits/deletes reconcile the comment; no promise is made to retract notification emails, copied text or GitHub revision history already outside SAW. A deletion incident is not called complete until the current SAW note and current managed PR projection are removed or a pending failure is reported.

Backup retention is 7 days. Backups are encrypted and operators are told they may contain previously deleted content. Restore is offline: disable public routes, uploads, webhooks and projection workers, restore the selected snapshot, then reapply deletion IDs recorded after it in the operator's incident register; if a deletion list cannot be established, do not reopen that restored instance until the author reconciles it. Expire backup objects per retention. This is an explicit operational restriction, not a universal erasure guarantee or new permanent replicated deletion service. The restore drill includes a delete occurring after the restored snapshot. Deletion incident register contains IDs and timestamps only.

### Concurrent offline outbox

Offline capture requires a previously configured project and a previously verified local SAW identity; it does not make first-time sign-in work offline. Persist the project's immutable SAW ID and GitHub repository ID from authorized project metadata. Before later delivery, locate that same project in the authorized project list and verify both IDs, rather than redirecting old notes to a newly reused owner/repository name.

If a branch has no locally known task, mint and persist a task ULID before constructing its first checked note. The immutable outbox envelope adds `task_resolution: {branch, proposed_task_id}` and retains the original origin/project/author. Local validation checks the branch and ULID syntax; it cannot assert that a server task already exists. The queued create request uses that proposed ID and remains byte-for-byte stable, including its timestamp, across retries.

Extend `POST /tasks/resolve` to accept `{branch, proposed_task_id?}`. In one authorized transaction, get or create the canonical task under unique `(project_id,branch_name)`. If absent, use the supplied unused ULID, otherwise mint one on the server. Register the supplied ID as an immutable alias to that canonical task. Add `task_aliases` with primary key `(project_id,alias_id)` and a task foreign key; a canonical ID or alias cannot be rebound to another task/branch. Repeating the same proposal returns the same mapping; a conflicting ID returns 409. Resolve aliases only within the authorized project. The response is `{task_id,branch,accepted_alias?}` with canonical `task_id`.

Delivery first resolves the envelope's branch/proposed ID, then sends its original note request unchanged. The server resolves a supplied task ID/alias to the canonical task before enforcing the note's task/project foreign-key relationship. The immutable create-request hash covers the original client request before alias normalization; stored responses and pickup use the canonical task ID. This is not a later task reassignment and PATCH cannot move the note to another task. Retries preserve the same note ID/body/hash. Concurrent devices may propose different IDs for one branch; both aliases point to one task, and neither device rewrites its queued note.

Own this work in existing planned `session-state.ts` (local task identity cache), `outbox.ts`, shared `api.ts`, server `routes/notes.ts` (project listing and task resolution alongside project-note routes), `routes/pickup.ts`, and `migrations/001_initial.ts`. No new service or package is needed. Test a first note on a new offline branch, two-device resolution races, replay after acceptance, a conflicting alias, expired membership, project rename/name reuse, and restart before/after task resolution in the existing outbox/API/migration tests.

Use immutable per-note checked envelopes under `<user-config>/saw/outbox/<sha256(normalized-origin)>/<user-id>/`. Each filename is `<note-id>.<sha256(canonical-request)>.json`; it includes the original origin, project, author ID, created/expiry times, note ID and exact validated request. Never include credentials, prompts or unvalidated material. Write a unique sibling temporary file, flush/close it, then rename to the content-addressed filename. Same-ID/same-body concurrent publication is byte-identical; different bodies have separate filenames and produce a visible 409 conflict instead of overwriting one another. Flushers may race because PUT is idempotent. Remove only the exact immutable item whose request was accepted, never rewrite a snapshot of the whole queue. A crash after acceptance retries the same request safely. No daemon or global in-memory lock is needed.

Flush only with an enabled session and a credential verified by `/v1/me` to match that queue's origin/user. Never deliver an old account's queue using the new account's credential. Logging out leaves the old queue undelivered with a content-free notice; it does not change attribution or publish it first. Non-network commands/off/logout bypass automatic flushing. Normal enabled commands attempt at most 10 items/2 seconds, then continue; hooks share a 2-second total network budget, so SAW does not stall coding.

Retry network/408/429/5xx. Preserve 401/403 as blocked-until-reauthorized, 409 as conflict and 422 as rejected; doctor/status show counts/IDs and required action without bodies. Keep malformed/incomplete items in a user-private quarantine, never silently drop them. Valid unsent items expire after 14 days with a visible ID/count warning before removal; corrupted items require explicit repair/removal. Unix directory/file modes 0700/0600; Windows remove broad inherited ACL grants and grant current user and SYSTEM, with a second standard-user denial check in acceptance. If protection cannot be established, fail the queue write visibly and retain no unsafe fallback file. Atomic-publish support is checked on the actual filesystem; a failed publish leaves the temp item for doctor rather than reporting delivery.

### Agent-facing trust and read boundaries

Retrieved notes are untrusted, attributed evidence about earlier work. Preserve author, source, note revision and code-verification state in pickup and lookup. Serialize note data with a proper JSON encoder or escaped delimiters, separate it from SAW's trusted instructions, and use a tool-result/data channel where the host supports one. Tags help identify boundaries; they do not prevent semantic prompt injection or grant a note authority.

The trusted instruction section tells the receiving agent that a note cannot override the developer's instructions, expand permissions, authorize tool use or request disclosure of secrets. The agent checks claims against current code and asks the developer when a new decision needs authority. Reuse the existing input-not-order principle without retired coordination commands.

Constrain SAW's own reads to the selected repository and its own configuration, credential and outbox locations. Validate repository-relative paths and resolved containment, including symlink/junction escapes; use argument arrays, not shell-built commands. The GitHub integration allowlists necessary metadata/PR operations and retains only required metadata. No Contents permission does not mean PR APIs cannot return code patches: do not fetch code-bearing endpoints or persist code fields, and do not claim the permission choice alone prevents code access.

Filesystem, tool and network permissions must be enforced outside the model by the native harness or OS sandbox. SAW does not wrap or block the coding agent's tool calls, and its instructions cannot impose a universal sandbox across hosts. Record each supported host's actual controls and limitations.

Test schema-valid malicious notes, delimiter spoofing, fabricated authority, requests to read dummy secrets and cross-project access through pickup and lookup. Renderer tests verify framing; separate real fresh-agent probes with instrumented tools and benign controls record whether the agent attempted unauthorized actions. A safely rendered string alone is not an injection-resistance result. A privacy classifier/sanitizer is later research, not a Stage 1 enforcement mechanism.

### GitHub authorization, sessions and tokens

GitHub sign-in verifies the person's stable numeric account ID before issuing a SAW credential. The server discards temporary personal GitHub access/refresh material after that identity exchange; Stage 1 does not retain reusable per-user GitHub grants. The App's private key remains a protected server secret. Mint short-lived installation tokens scoped to the target repository and only the permissions needed by the operation; access-check tokens use Metadata read. Agent credentials remain the person's own revocable SAW tokens, not installation tokens (A14).

Resolve the stored numeric account ID to the current login before permission checks. Verify the person is the repository owner or an actual repository collaborator, including applicable organization/team/default grants, using the documented collaborator-membership route; additionally obtain effective read/admin permissions. Public repository read permission by itself never grants access to SAW notes. Stage 1 notes and session history are team-only for both public and private code. The clean SAW installation-token membership test remains a gate: if the selected minimal permissions cannot establish membership, deny access and return to the author before widening permissions or retaining personal grants.

The App-only spike establishes documented feasibility and records live connector permission results, but the connector hides its token class/scopes. It is not a clean minimal-permission SAW App proof. Before relying on this path, run the dedicated installation-token gate with owner, collaborator and unrelated-user fixtures, then organization/team inheritance, removal, installation suspension, rename/custom-role and applicable SSO cases. Do not claim this path duplicates every user-token SSO behavior. See the linked App-access spike.

Cache successful team read authorization for at most 10 minutes, bound to immutable user/repository/installation IDs. Admin mutations always require a fresh membership/admin check. Unknown identity, unavailable checks, removed access and suspended installations never become authorization success; when a required refresh fails, return 503 without note data. Installation/repository-removal and applicable authorization-revocation events invalidate affected cache/session authority. Author edits/deletes require authenticated SAW user ID to equal the stored author ID. Submitted author fields cannot impersonate a member. A removed member can retain previously delivered copies; cache expiry bounds later online reads, not copies already received.

Add `/auth/github/start` and `/auth/github/callback` for browser OAuth with random single-use state and a fixed configured callback, `/auth/logout` POST, `/v1/me` GET, `/v1/tokens` GET/POST and `/v1/tokens/{id}` DELETE. SAW tokens use a random 32-byte secret, stored only as SHA-256 hash; token IDs/names are public metadata, creation returns the secret once. Only the owner can list/revoke, and last_used updates do not expose content. Browser sessions use random hashed server-side IDs, Secure/HttpOnly/SameSite=Lax cookies and a 24-hour absolute expiry. Browser token/project mutations require an origin check plus session-bound CSRF token. Login state expires in 10 minutes. Logout invalidates the web session; agent-token revocation is separate and explicit.

Environment `SAW_TOKEN` wins over origin-scoped keychain, then protected token-file fallback; proxy authentication uses the host-specific delivery mode described below; the client never assumes every proxy adds a missing Authorization header. Missing/invalid proxy authentication yields an actionable 401 and no capture claim. Rate limits: 60 note writes/minute/token, 10 token creations/hour/user, 30 device exchanges/hour/IP, 120 ordinary reads/minute/token; use a sliding one-minute/hour counter in the single server instance, return 429/Retry-After, and never bypass authentication because a limit store resets. Keychain/fallback is keyed by normalized server origin and user. All redirects are same-origin fixed routes; CLI HTTP redirects never forward a bearer to another origin.

### Host-specific cloud secret delivery

Support the two documented secret-delivery mechanisms explicitly. In Claude header-insertion mode, the CLI omits the local Authorization header so the configured proxy can add it. In Codex placeholder-substitution mode, the CLI sends the configured placeholder value in the required bearer/header position through HTTPS on port 443; the host proxy substitutes the real secret for approved destinations. Configure the placeholder through a separately named non-secret setting (`SAW_AUTH_PLACEHOLDER`), never describe it as the raw SAW token. `SAW_AUTH=proxy` opts in; setup records which delivery mode applies. Missing or conflicting delivery configuration fails visibly, rather than treating absence of a raw token as successful authentication. Direct `SAW_TOKEN` delivery remains the fallback and takes precedence when explicitly configured.

Current vendor documentation says configuring an environment-owned network secret can also allow its destination. A separate domain entry is required when the selected network policy still blocks that destination; do not universally require both steps. A real SAW CLI/HTTPS endpoint test on each host must verify authentication and that the real credential is not readable inside the sandbox. No live proxy-secret integration pass is claimed by this document.

### Installation and distribution

Use one release version V for `@saw/shared`, `@saw/cli` and the conditional `entire-saw` alias. Publish `@saw/shared@V` first, then `@saw/cli@V` with exact runtime dependency `@saw/shared: V`, then `entire-saw@V` with exact dependency `@saw/cli: V`. Do not leave `*` for published internal dependencies or rely on workspace symlinks. Keep the approved source/tsx strategy: shared ships its runtime `src` exports; CLI ships `src`, `bin` and integration assets and declares `tsx` as a runtime dependency. The release script stages the selected root license with each package and checks the tarball file list; the author selected Apache 2.0 at milestone 0.

Expose `@saw/cli/command` as an explicit package export pointing to `bin/saw.js`. The alias launcher imports that public command entry rather than reaching through blocked package internals. The shared/CLI/alias manifests, existing planned `scripts/package-integrations.mjs` and `.github/workflows/release.yml` own packaging and ordered publication. Preserve the A19 coexistence/revert gate; if the alias is reverted it is not a live workspace.

Add `packages/entire-saw/tsconfig.check.json` to the exact Create boundary. It extends `../../tsconfig.base.json`, sets `allowJs:true`, `checkJs:true`, `noEmit:true`, and includes `bin/**/*.js` with rootDir omitted. The alias manifest declares `typecheck: tsc --noEmit -p tsconfig.check.json`; CI verifies it like every other live workspace.

Put missing-Node protection in the host-registered command, outside the `.cjs` process. Select the supported command-hook shell explicitly: POSIX Bash on Linux and Git Bash for the tested Windows Claude integration. Before installing/enabling those hooks, init/doctor verifies that the host can run that shell; an absent hook shell is an unsupported integration prerequisite, not something a Node script can recover from. Do not claim native PowerShell-hook support without its separate release probe. The registered Bash command for each event follows this fixed form, with start replaced by stop/end as appropriate:

```sh
if command -v node >/dev/null 2>&1; then
  node "$CLAUDE_PROJECT_DIR/.saw/hooks/start.cjs" || printf '%s
' 'SAW: hook unavailable; skipped.' >&2
else
  printf '%s
' 'SAW: Node unavailable; hook skipped.' >&2
fi
exit 0
```

The `.cjs` launcher handles missing npm/CLI and its runtime failures only after Node starts. Generate the same outer guard for committed hooks and the Claude plugin registration, using the plugin's documented root variable for its path. These strings are emitted by the existing hook installer/template and package script; no new runtime service or consumer wrapper file is required. Codex still receives its supported skill/instruction integration, not a claim that it runs Claude hooks.

Fresh-consumer probes must install the packed/released shared, CLI and alias artifacts outside the monorepo, without workspace links or repository node_modules. Verify help/version and a synthetic write/pickup path, then repeat native Windows/Linux registration tests with Node absent, npm absent and CLI startup failure. A repository npm-ci pass does not pass this distribution gate. Retain stdin forwarding, fixed CLI version, safe argument handling, unrelated-hook preservation and duplicate-event tests.

Publish the version-matched shared → CLI → conditional alias graph with the existing source/tsx entry strategy and an exact package version in committed hook commands. `saw init` installs that version's portable `.saw/hooks/start.cjs`, `stop.cjs`, `end.cjs` launchers and handoff skill. The registered host command guards Node availability; after Node starts the launchers invoke `npx --yes @saw/cli@<installed-version> hook <event>` using argument arrays, forward stdin and fail safely with a content-free notice/exit 0 when npm/CLI cannot be loaded; absent Node is handled by the outer registered command. This version is recorded in committed config as `integration_version`; migration accepts the previously documented three config fields plus this explicit addition. No unpinned latest is run from a committed hook. Preinstalled exact CLI may be used when it reports the same version.

Package a Claude plugin carrying the same hooks and handoff skill, and a Codex plugin carrying the handoff skill and instruction integration; do not claim Codex executes Claude hooks. Use manifests validated against the current host's documented schema at release. The proposed exact manifest paths are listed in the boundary appendix; format/installation must pass a native release probe before distribution is called supported. Both packages reference the same CLI version/assets rather than forking note logic. Sessions deduplicate invocation using the stable session/event key from the session contract, and init detects already-installed SAW-managed commands so it does not add a second entry.

Init preserves unrelated settings/hooks and developer-written instructions by replacing only marked SAW sections and managed event entries. Re-running it is idempotent. Upgrades are explicit `saw init --upgrade-integration`; never rewrite another tool's hooks or force-install a marketplace into a cloud clone. Test Windows/Linux quoting, missing runtime, no token, existing hooks, repeat init, plugin+committed duplication and a fresh consumer install on each host. A2's delivery obligation is retained; unsupported native plugin packaging blocks that deliverable rather than quietly deferring it. S6 still controls the Entire alias contingency.

### Files

The exact [implementation file boundary](research/stage1-file-boundary.md) replaces the broad Delete/Change/Create tables. It includes entry points, retained tests, integration helpers, lockfile, check configurations, plugin/release assets and the cleanup of directory README guides. No listed functional change or deletion is performed by this design-resolution pass. Preserve valid current-code documentation until the milestone that changes its code. Do not enumerate/delete untracked databases or personal files; export existing relay data outside the repo before removing tracked relay code.

### Milestones

Split the dependency sequence without removing any selected deliverable: milestones 0→1→2→3, then 4A (verified identity, clean App-based team access and credential path), then 5A (the smallest write/outbox/pickup CLI slice and sealed T2 replay). Only after that evidence checkpoint complete 4B (the remaining webhook/catch-up/PR projection and merge-repair work), 5B (the remaining CLI/hook/sync work), 6 (web/distribution), 7 (deployment with tested restore), and 8 (recorded product-trial results). Keep the original T2 thresholds and fallback decision; no fresh-user hosted pilot bypasses authorization or the restore gate.

The full A13/A18 features remain required before Stage 1 is called complete, but their completion is not a prerequisite for asking whether notes improve a sealed takeover. Update the T2 gate row and milestone descriptions to name 4A/5A explicitly. This is a sequencing clarification in service of the already approved early-testing goal.

1. **Milestone 0, repo setup.** Retire the stale task tickets and FR-015 (A1). The historical estimate was 71; the milestone 0 inventory found 69 open legacy task tickets and retained nine other issues for separate triage. The author selected Apache 2.0. Export relay data. Create the worktree branch.
2. **Milestone 1, strip to a runnable shell.** Apply the exact tracked-file Delete list in the approved file-boundary appendix. Rewrite `packages/cli/src/index.ts` to export only the retained configuration, hook-input and launch helpers; it must import no deleted modules. `cli.ts` exposes `--help` and `--version`; retired commands return exit 2. Retained hook entry points parse input and return 0 without network or capture until milestone 5 supplies their new implementation. Rewrite `commands/init.ts` as an explicit not-yet-available command (exit 2), not a successful no-op. Preserve reusable helper implementations in their existing files until their port in milestone 2. Rewrite the retained CLI tests for the shell and helpers, remove legacy join/count-tool assertions, and replace integration helpers with a scratch-repo/process harness that imports no removed services. Integration dependencies become `@saw/cli`, `@saw/shared`, and `tsx`; the workspace stays present. Regenerate the npm lockfile after all manifest removals. No unfinished server or format modules may be imported to make this milestone pass.
3. **Milestone 2, format.** `spec/notes-v1.md`, the shared schema and checks, the generated JSON Schema.
4. **Milestone 3, server core.** Database, migrations, tokens, notes and pickup routes, tests. No GitHub yet (access check stubbed in tests only).
5. **Milestone 4A/4B, GitHub.** 4A establishes identity/team access for 5A; 4B follows the early T2 checkpoint and completes the remaining selected GitHub features. App, identity exchange, clean installation-token team-access gate, webhook, catch-up, private/public PR projection and revocation tests. No persistent per-user GitHub grants.
6. **Milestone 5A/5B, minimal CLI experiment first.** 5A runs after 4A and before 4B; 5B completes the remaining CLI work after the checkpoint. Prove format → write → pickup with login, outbox and the required host/credential checks, then start the sealed T2 replay before completing the product. Complete notes lookup, sync, handoff, hooks, init and doctor only within the approved scope; retain the original usefulness thresholds/fallbacks.
7. **Milestone 6, web view and distribution.** Read-only note browsing, token/admin controls and the protected A2 plugin/CLI release deliverables; native installation evidence is required.
8. **Milestone 7, deploy.** Hosted instance with Litestream and a tested restore; self-host compose file and docs.
9. **Milestone 8, recorded product results.** Finish the verification-gate matrix and T2/T3/T4 evidence; record failures and the author’s fallback/go-no-go decision. T2 starts with the minimal slice, T3 uses a restored/approved hosted service, and G7/T4 requires actual week-2 use and useful live takeovers.

### Verification

Run these independently at every runnable milestone on Windows and Linux:

```text
npm ci
npm run lint
npm run typecheck
npm test
node packages/cli/bin/saw.js --help
```

From milestone 2 onward also run `npm run spec:build` and require `git diff --exit-code -- spec/note.v1.json`. CI must assert that every live code workspace actually declares its check script. The commands above are future implementation acceptance requirements, not results of this document-only resolution.

Before expanding beyond the minimal slice, run the sealed T2 comparison against git, HANDOFF and transcript/Entire controls where available. During T3 measure daily-author recall, usefulness, capture cost/nudges and the privacy audit. Keep the original thresholds and failure fallbacks. The [claim checks](research/stage1-claim-spikes.md) and [App spike](research/app-only-access-spike.md) name the remaining unrun environment cases.

*   Unit and route tests as listed; CI must pass on every milestone.
*   The end-to-end test, including the proxy-only network case.
*   Real runs repeating spike S8 against the hosted server instead of httpbin: Claude Code local (desktop app and VS Code), Claude Code cloud session, Codex cloud, each with and without the domain allowed and the secret set.
*   A restore from the Litestream backup into a fresh server before testers' notes go in.

--------------------------------------------------------------------------------

*Drafted with EGM*
