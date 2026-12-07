# SAW Stage 1: shared notes for coding agents

*   **Author:** Amogh Paruvelli
*   **Status:** Draft
*   **Date:** 2026-12-07
*   **Predecessor:** [`docs/designs/saw-intent-notes.md`](docs/designs/saw-intent-notes.md) (concept brief, round 2), [`research/stage1_decisions.md`](research/stage1_decisions.md) (author decisions A1 to A9), [`research/spikes.md`](research/spikes.md)
*   **Mockups:** Stage 1 page of the SAW canvas (https://claude.ai/artifact/MUWMD3mhfXGfx9xt7GnQNy#page-s1). Several boards still show notes as repo files and predate A5; they will be redrawn after the Technical Plan.

--------------------------------------------------------------------------------

## Overview

SAW has your coding agent leave short notes about what it decided, why, and what it gave up on. SAW stores and serves those notes, so the next person's agent picks up where you left off, and anyone on the team can see what was decided across all their projects. Your code stays where it is, on GitHub; only the notes go to SAW.

Stage 1 is the smallest version that can be tested:

*   **An open note format.** A short spec and a JSON Schema. Any agent or tool can write and read notes in this format without depending on SAW's own service.
*   **Writing notes.** The developer's own agent (Claude Code, Codex, or any agent that reads `AGENTS.md`) writes a note while it works, at the moment it makes a decision, drops an attempt, or takes a task. The note goes to the SAW server, not into the repo or onto the device.
*   **Visible right away.** A note is visible to the project's members as soon as it is written. A check for secrets and copied prompt text runs before upload, and authors can edit or delete their own notes afterward.
*   **Pickup.** When a session opens a task, SAW gives the agent the last handoff, checked against the commits made since. The agent can also ask SAW for notes mid-task, when it needs context for a decision.
*   **Handoff.** `/handoff` turns a session's notes into a short handoff the developer can edit. If the developer closes the session without it, a shorter draft is built from the notes alone.
*   **`saw` CLI.** `saw init` connects a repo to a SAW project. `saw status` shows where a task stands.
*   **A read-only web view.** Sign in and see your projects, each task's notes, and its latest handoff.

How the agent writes and fetches notes (tool call, hook, CLI or API) is decided in the Technical Plan.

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
*   **Full transcripts (Entire's checkpoints)** are complete but long. They hold private prompts, so they can't be shared freely, and they are stored per branch rather than as decisions you can look up across projects.

**The proposed solution:** the agent writes short, typed notes *while it works*, when it still knows why it made each choice. SAW serves them back to the next agent at the moment they are useful, and shows them to the team in one place. Nobody writes a handoff from scratch or switches apps to stay informed.

## Goals

Stage 1 succeeds when all of the following hold. G3 to G7 use the thresholds the brief wrote down in advance (section 2.7).

*   **G1. Agents can write and read notes where developers work.** Claude Code on a laptop, Claude Code on the web with SAW allowed in its network settings, and Codex write a note that passes validation and is stored by the SAW server. They also get notes back from it. Spike S8 confirms which cloud set-ups can reach the server.
*   **G2. Pickup is automatic and honest.** Opening a task in Claude Code loads the last handoff with a correct "N commits since". It marks notes whose code changed since as stale instead of dropping them. It says plainly when the last session ended without a handoff, when notes may be missing, or when SAW could not be reached.
*   **G3. Notes beat the alternatives for pickup.** In the T2 replay benchmark, a fresh agent given SAW notes scores at least 25 points (of 100) above git log alone and at least 10 above a `HANDOFF.md`. It retries dropped approaches at most half as often as with git log alone.
*   **G4. Agents capture what matters, without noise.** In the T3 capture week, notes reach at least 70% recall of the decisions and dropped attempts the author lists at day end, with commit messages alone at least 25 points lower. At least 80% of notes are rated useful by their author.
*   **G5. Capture stays cheap and quiet.** Note-writing adds under 5% of session tokens and fewer than one nudge per three edit turns.
*   **G6. Nothing private leaks.** Secrets and prompt text are blocked before a note leaves the machine, and a prompt-leak search over all stored notes finds nothing during the test.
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
*   **Capturing or storing transcripts or prompt text.** No note field is ever copied from a prompt.
*   **Blocking or controlling the agent.** SAW nudges and informs; it never blocks tool calls.
*   **Monitoring.** No activity counts, per-person timelines or durations.
*   **Chat or messaging**, and **replacing Slack, Git, a forge or the coding agent.**
*   **Ingesting Entire transcripts.** Stage 1 may link to an Entire checkpoint by id; it never reads or copies its content.
*   **Decision lineage views, directed or partial handoffs, and IntentDiff.** These are Stage 2 or later. The note format keeps the fields they need (`supersedes`, `anchors`, `to`, `scope`).
*   **The product name.** Stage 1 ships as `saw`; renaming waits.

## Open Questions

*   **Will agents write notes worth reading?** Every spike run logged a trivial decision. The structural noise rules help; the one-week note test decides.
*   **Does Codex pickup work through `AGENTS.md` alone?** Codex does not run Claude Code hooks (S8), so pickup there depends on the agent following an instruction.
*   **Does the Stop-hook nudge work on Windows?** Spike S5, blocked on the local Claude Code login.
*   **How do SAW's hooks coexist with Entire's?** Spike S6, not started.
*   **Is a handoff built from notes alone readable enough to approve?** Spike S7, not started.
*   **Note field names.** The brief's schema uses `workspace_id` and `thread_id`; the settled terms are project and task. To settle in the Technical Plan.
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
| Web view | Read-only pages: projects, tasks, notes, latest handoff | Served by the SAW server |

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
 │                  handoff draft            │            │ Web view (read-only) ◀── browser │
 │ Local check: schema, secrets, prompt text │            └──────────────▲───────────────────┘
 │ Outbox if SAW is unreachable (TP3)        │                           │ merge webhooks,
 └─────────────────────────────────────────┘                           │ repo access (TP4, TP5)
                                                              GitHub (code stays here)
```

### Settled parts

*   **Agents write and fetch notes through the `saw` CLI only (TP1, author's choice).** The agent runs `saw note --json '<note>'`; the CLI checks the JSON against `spec/note.v1.json`, runs the local checks below, uploads it, and prints either the stored id or the reason it was rejected. `saw notes` (by task, file or commit) returns notes as JSON for the agent to read mid-task. Hooks call the same commands. The instruction snippet in `AGENTS.md` / `CLAUDE.md` tells the agent when to run them. Reasons: one write path and one sign-in; it works in every agent that has a shell; spike S8 Run 5 showed Codex cloud does not load a repo's MCP server, so a local MCP tool would only reach Claude Code. A remote MCP connector on the SAW server is planned for later; the server API is shaped so the connector is a thin layer over the same calls.
*   **Cloud sessions (spike S8).** Claude Code cloud sessions and Codex cloud both block SAW's domain until the person adds it to the environment's allowed domains. The CLI therefore: (1) sends all traffic through `HTTPS_PROXY` / `HTTP_PROXY` when set, honoring `NO_PROXY`, because Codex allows nothing else and Node's built-in `https` ignores these variables; (2) treats a DNS failure, a refused proxy connection or a 403 with `x-deny-reason: host_not_allowed` on SAW's own domain in a cloud session as "SAW's domain is not allowed here", and prints the domain and the setting to change, never "no notes"; (3) reads its token from `SAW_TOKEN` when set (cloud sessions, dev containers, CI). On a developer's machine, `saw login` stores the token in the OS keychain or a file in the user's config folder instead, because desktop apps and editors started outside a shell may not see variables exported in shell profiles. `saw init` prints the domain to add for each cloud tool.
*   **Server: a new small service on SQLite (TP2, author's choice).** HTTP only. Nothing is reused from `packages/relay` except the hashed-token approach; the note checks are ported from `packages/shared`. One instance in Stage 1. The database is streamed to object storage (for example Litestream) and a restore is tested before testers' notes go in. All queries go through a query layer that also supports Postgres (Kysely or Drizzle), with no SQLite-only features, so the hosted service can move to Postgres when it needs more than one instance.
*   **Unreachable server: local outbox (TP3, author's choice).** When an upload fails, the CLI queues the note, after the local checks pass, in a file in the user's config folder (never in the repo), readable only by the user. Every later `saw` call tries to send the queue first. Uploads are idempotent by note id, so a retry or a resumed session that sends twice stores one note. The pickup and `saw status` say "N notes not shared yet". Queued notes expire after 14 days with a warning. This is a small exception to A5 ("never on the device"): notes sit on the device only until they are delivered. Known gap: a cloud sandbox is deleted at the end of the session, so its queue is lost; in a cloud session the CLI says so in the same message that names the domain to allow.
*   **Linking notes to code after merges: GitHub, with fallbacks (TP4, author's choice).** A merge link is its own record: project, task, branch commits, merged commit, and the source that reported it. The record has no GitHub-specific fields. Sources, first report wins: (1) the SAW GitHub App's `pull_request` merged webhook; (2) the CLI, which after a `git pull` checks whether the task's branch landed on the default branch (by patch comparison) and reports it, for missed webhooks and non-GitHub repos; (3) a server job that re-checks open tasks against GitHub on a schedule. Other git hosts are added later as more sources behind the same interface. Stage 1's hosted service supports GitHub repos only, because repo-access checks (TP5) need the host.
*   **Sign-in and tokens (TP5, author's choice).** People sign in with GitHub through the SAW GitHub App, which also answers who can read each repo. Agents use the person's own SAW token everywhere. Local sessions (desktop app, VS Code, terminal): `saw login` uses GitHub's device sign-in and stores the token in the OS keychain, or a user-only file where no keychain exists. Cloud sessions: the person creates a token in the web view and stores it as the environment's network secret (Claude Code) or HTTP secret (Codex), so the proxy adds it and the sandbox never holds it; `SAW_TOKEN` as an environment variable is the fallback. Tokens can be listed, named and revoked in the web view. Accepted risk: a leaked token can do anything its owner can in SAW until revoked. Untested: that the CLI works with a proxy-added token in both tools (needs a spike run before implementation).
*   **Looking up past decisions: agents in Stage 1, people later (TP6, author's choice).** `saw notes --file path:line` (and `--commit`) runs `git blame` locally, maps each commit to notes through the server (branch commits directly, merged commits through merge links), and returns JSON. The `AGENTS.md` / `CLAUDE.md` section tells the agent to run it before changing code that has notes, and to set `supersedes` when its new decision replaces one. The human-readable `saw why` and its web view page are Stage 2. This keeps the brief's Stage 2 placement for the human command.
*   **Reasoning in the pull request (A18).** The SAW GitHub App keeps one summary comment on each open PR whose branch is a SAW task: the task's decisions and dropped attempts, one line each, each linking to the note in the web view, plus the latest handoff if any. It is created when the PR opens (or when the first note arrives for an open PR) and edited in place, debounced to at most once a minute, as notes arrive. Reviewers reply in the PR thread as usual; replies are not linked to individual notes. A repo admin can turn the comment off for a project in the web view (the one writable setting in Stage 1). The App needs pull request write permission for this; it never reads repository contents. Replaces brief D9 (comments on note files in the PR).
*   **Entire (A19).** When a note's commit carries Entire's checkpoint trailer, the CLI copies the checkpoint id into the note's `entire_checkpoint` field and the web view shows it as a link. SAW never reads or uploads Entire's transcripts. `@saw/cli` is also published as `entire-saw`. Both are reverted if spike S6 shows the hooks or trailers don't coexist. The trailer's exact name is confirmed in S6, since Entire's format is undocumented.
*   **Signing in is the opt-in (A17).** Committed hooks run for everyone who pulls the repo. With no token they do nothing except print, once per repo per machine, that SAW is set up and `saw login` turns it on. With a token, SAW is on in every session in repos that have it. `saw off` (or `SAW_OFF=1`) turns it off for one session, and `"enabled": false` in `.saw/config.json` turns it off for the repo. The pickup text always starts with one line saying SAW is on, so nobody forgets. Replaces brief D6 (`SAW_SESSION=1`). G7 is measured as active note-writing in week 2, not as switching on.
*   **Pickup on Codex.** Codex does not run Claude Code's committed hooks, so `AGENTS.md` tells the agent to run `saw pickup` at the start of a task. Pickup there depends on the agent following the instruction. A Codex hook is not tested.

*   **Notes are validated twice.** The CLI checks a note before upload: schema, length caps, secret patterns, and overlap with prompt text (porting `findSmuggledContent`, `isValidBranchName`, `isValidCommitSha` and the redaction approach from `packages/shared`). The server repeats the schema and secret checks, because a note can come from any tool. A note that fails is never stored; the agent gets the reason and can fix or skip it.
*   **Structural noise rules (from the brief, section 2.4).** A `decision` needs at least one rejected alternative and a reason. A `dropped` needs a reason. A `done` that only repeats a commit subject is rejected. About 3 notes per turn and 30 per session; over the cap the agent is told to merge or skip.
*   **Pickup.** The SessionStart hook asks the server for the task's latest handoff and the notes since it, computes "N commits since" against the local branch, marks notes whose anchored lines changed as stale, and prints the pickup text for the agent (about 400 to 1,500 tokens). It keeps the PoC's emit-then-acknowledge order (`packages/cli/src/hooks/inject.ts:173-180`) so a handoff counts as loaded only after it was printed. If the server can't be reached, the pickup says so in one line.
*   **Session boundaries.** SessionStart and SessionEnd write `session_start` and `session_end` notes with no agent involvement. A start with no end tells the next pickup "notes may be missing".
*   **Stop nudge.** If the session changed more than a set number of lines and wrote no note since the last nudge, the Stop hook asks the agent once to write one. It respects `stop_hook_active` and never blocks a second time.
*   **Handoff.** `/handoff` is a skill: the agent assembles done / decided / dropped / open / next from the session's notes, the developer edits, and the agent uploads it as a `handoff` note. SessionEnd uploads a shorter draft built from the notes alone, with no model call, marked unreviewed.
*   **Visible right away, editable after.** Notes are visible to project members on upload. Authors can edit or delete their own notes; an edit keeps the original id and records `edited_at`.
*   **Hooks never break the coding tool.** Every hook exits 0 on any SAW failure and logs a content-free line locally for `saw doctor` (keeps the rule from `packages/cli/src/hooks/io.ts`).
*   **Field names follow the settled terms.** `project_id` and `task_id` replace the brief's `workspace_id` and `thread_id`. A task maps to one branch by default.
*   **Permission equals repo access** (brief constraint). A person can see a project's notes only if they can read its GitHub repo.

### Still to verify before implementation

*   The CLI with a proxy-added token (network secret in Claude Code, HTTP secret in Codex).
*   That Claude Code cloud sessions run committed hooks when started from the desktop app, not only from claude.ai (S8 tested sessions started from claude.ai).
*   Stop hook `decision: block` on Windows (spike S5).
*   SAW's hooks and trailer reading next to Entire's (spike S6); revert A19 if they clash.
*   How the A18 PR summary comment appears in agent apps' review views (for example Codex's Code Review), and whether their PR chat uses it.

## Changes from the Concept Brief

This design reverses or amends these brief decisions on purpose (author, 2026-12-07). Decision ids refer to `research/stage1_decisions.md`.

| Brief | This design | Why |
| --- | --- | --- |
| D2: notes as in-tree files | Notes on the SAW server (A5) | Notes shouldn't pile up in repos; the cross-project view needs a server |
| D3: shared when you commit and push | Visible right away (A7) | Follows from hosting; the secret check moves before upload |
| D4: the file format is the API; tools are conveniences | Agents write through `saw note` (A10); the format stays an open spec | With hosted notes there is no file to write |
| D6: on per session with `SAW_SESSION=1` | Signing in is the opt-in (A17) | Least friction across local and cloud surfaces |
| D7: nothing hosted in v0 | Hosted server and read-only web view (A5, A6) | As D2 |
| D9: comments on note files in the PR | GitHub App summary comment in the PR (A18) | Notes are no longer in the PR |
| D12: twelve kinds plus `summary_plain` | Ten kinds; `request` as a field; `gap` computed (A16) | Fewer choices for agents |
| D13: archive the PoC, new repo | Strip in place (A1) | Keeps issues and CI |
| Stage 1: `saw check` linter, pre-commit and CI | CLI checks before upload; the server checks again | Nothing is committed |
| Stage 2: `saw why` | Agent lookup in Stage 1, human command in Stage 2 (A15) | Agents can see decisions before revising them |
| Stage 1 acceptance: notes survive squash merge | Notes resolve to the merged commit through merge links (A13) | Notes are not in git history |
| Open risk 4: leaks are permanent after push | Notes can be deleted | Notes never enter git history |

Kept from the brief: D1 (open source), D5 (stored handoff, deterministic draft, `/handoff`), D8 (reader after T5), D10 (terms), D11 (Entire trailer link and alias, A19), D14 (tests T1 to T5), D15 (open standard).

## Alternatives Considered

Alternatives come from two places: the concept brief (section 4, round 2) and the decisions taken while drafting this design (A5 to A15, TP1 to TP6). Where drafting reversed a brief decision, both are listed.

### Where notes are stored

| Alternative | Outcome and reason |
| --- | --- |
| **SAW server, hosted or self-hosted (A5)** | **Chosen.** Notes don't pile up in repos or on devices; the cross-project web view needs a server anyway; a leaked secret can be deleted, because notes never enter git history. Cost: a server, accounts and auth move into Stage 1, and cloud sessions need SAW's domain allowed (S8). |
| In-tree note files, one per note (brief D2) | Rejected by author (A5): notes should be served, not accumulate in every repo. Spike S3 showed in-tree files survive every merge mode, so this was the strongest git-only option. Spike S8 Run 2 added a cost: anything written to the working tree during a cloud session triggers Claude Code's uncommitted-changes check every turn. |
| A single `.saw/log.jsonl` | Rejected in the brief: concurrent appends conflict. |
| Git notes | Rejected in the brief: lost on squash, hidden on GitHub, need a custom refspec. |
| Custom refs (Entire's model) or an orphan branch | Rejected in the brief: not fetched by default and invisible on GitHub. S1 confirmed Claude Code's cloud git proxy refuses non-branch refs. |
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
| **New small service on SQLite (TP2, A11)** | **Chosen.** Smallest server that meets Stage 1; one process and one file to self-host. A query layer that also supports Postgres keeps the move cheap. |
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
| Short-lived tokens from the cloud's own identity (OIDC) | Rejected by author: Codex has OIDC, Claude Code cloud sessions don't document any, and network secrets already keep the token out of the sandbox. |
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
| **CLI plus a read-only web view (A6)** | **Chosen.** The server already exists; the author wants notes across projects. |
| CLI only, no app (brief) | Rejected by author (A6) once notes were hosted. |
| Desktop app | Deferred: can wrap the web view later. |
| **Visible right away (A7)** | **Chosen.** Replaces brief D3 ("shared when you commit and push"); the secret check moves before upload, and authors can edit or delete. |
| **Open core with a hosted option, MIT or Apache 2.0 (A8, A9)** | **Chosen.** Most adoption; the note format and everything needed to write, store, serve and read notes stays open. |
| Source-available licence (FSL or BSL) | Rejected by author: less adoption and arguments about whether it is open source. |
| Entire plugin only; format spec only | Rejected in the brief: ties SAW to Entire, or ships no product. |

### Reader and feed (brief, after T5)

| Alternative | Outcome |
| --- | --- |
| Local `saw ask` on the asker's key; GitHub Action on `/why`; hosted reader | All after the stakeholder test T5; Stage 1 has no Ask why. |
| Static feed page; hosted feed via webhooks; answers posted back to the tracker | After T5. A6's web view shows notes per project and task, not a feed. |

## Detailed Implementation

All paths are relative to the root of `aaudemarspiguet/shared-agent-workspace`, which is stripped in place (A1) on a branch in a git worktree. Work happens in the order of the milestones below; each milestone ends green in CI.

### Choices made here (one defensible answer each)

| Need | Choice | Why |
| --- | --- | --- |
| Language and runtime | TypeScript on Node 22 LTS, npm workspaces | Already the repo's toolchain (`package.json`, `tsconfig.base.json`, vitest, eslint) |
| HTTP framework (server) | Hono on `@hono/node-server` | Small, typed routes, built-in JSX for server-rendered pages, runs the same on any host |
| Database access | Kysely with `better-sqlite3` | Typed queries; Kysely has a Postgres dialect, which keeps A11's move cheap; `better-sqlite3` is already a dependency |
| Migrations | Kysely's migrator, numbered files | Same tool for SQLite now and Postgres later |
| Schema validation | zod (shared), exported to JSON Schema for `spec/note.v1.json` | Already used in `packages/cli`; one source of truth for the CLI, the server and the published schema |
| GitHub integration | `@octokit/app` and `@octokit/webhooks` | Official libraries for App auth, installation tokens and webhook signature checks |
| CLI proxy support | `undici`'s `EnvHttpProxyAgent` as the global dispatcher | Honors `HTTPS_PROXY`, `HTTP_PROXY` and `NO_PROXY` (S8) without depending on a Node flag |
| CLI keychain | `@napi-rs/keyring`, falling back to a user-only file in the config folder | Maintained native keychain bindings for macOS, Windows and Linux |
| Web view | Server-rendered HTML from Hono JSX, one small CSS file, no client framework | Read-only pages; no build step; nothing to hydrate |
| Backups | Litestream sidecar streaming to S3-compatible storage | Continuous SQLite replication with point-in-time restore |
| Note ids | ULID, minted by the client | Sortable, safe to mint offline (outbox), makes uploads idempotent |
| Licence | MIT or Apache 2.0 (A9) | The author picks one in milestone 0; the file is added then |

### Data model (server)

| Table | Key fields | Notes |
| --- | --- | --- |
| `users` | `id`, `github_id`, `github_login`, `created_at` | Created on first GitHub sign-in |
| `tokens` | `id`, `user_id`, `name`, `token_hash` (SHA-256), `created_at`, `last_used_at`, `revoked_at` | Shown once at creation; listed and revoked in the web view |
| `projects` | `id`, `github_repo_id`, `owner`, `name`, `installation_id`, `default_branch`, `pr_summary_enabled`, `pr_summary_comment_ids` (per PR) | One per GitHub repo with the SAW GitHub App installed |
| `tasks` | `id`, `project_id`, `name` (branch by default), `created_at` | Created on first note for a branch |
| `notes` | `id` (ULID), `project_id`, `task_id`, `author_id`, `kind`, `body` (JSON, validated), `commit_sha`, `anchors` (file and line ranges), `supersedes`, `session_id`, `entire_checkpoint`, `created_at`, `edited_at`, `deleted_at` | `kind` is one of `decision`, `dropped`, `done`, `question`, `next_step`, `take`, `release`, `handoff`, `session_start`, `session_end` (A16). Any note may carry an optional `request` pointer (`{ kind: jira \| linear \| gh_issue \| url \| verbal, ref }`, never prompt text). A gap (a session with a start and no end) is computed by the server, not written |
| `merge_links` | `id`, `project_id`, `task_id`, `branch_commits` (array), `merged_commit`, `source` (`webhook`, `cli`, `catchup`), `created_at` | First report wins; later reports for the same task and merged commit are ignored |
| `access_cache` | `user_id`, `project_id`, `can_read`, `checked_at` | Repo read access from GitHub, reused for 10 minutes |
| `audit_log` | `id`, `actor_id`, `action`, `note_id`, `at` | Edits and deletes of notes, token creation and revocation |

### API (server, all JSON, `Authorization: Bearer <token>` unless noted)

| Method and path | Purpose |
| --- | --- |
| `PUT /v1/projects/{owner}/{repo}/notes/{id}` | Create a note; idempotent by id (a repeat with the same body returns 200, a different body 409) |
| `PATCH /v1/projects/{owner}/{repo}/notes/{id}` | Author edits a note; sets `edited_at`; audited |
| `DELETE /v1/projects/{owner}/{repo}/notes/{id}` | Author deletes a note (soft delete, body cleared); audited |
| `GET /v1/projects/{owner}/{repo}/notes?task=&since=&kind=` | List notes for a task |
| `POST /v1/projects/{owner}/{repo}/notes/by-commit` | Body: list of commit SHAs. Returns notes for each, through branch commits and merge links (used by `saw notes --file`) |
| `GET /v1/projects/{owner}/{repo}/tasks/{task}/pickup` | Latest handoff, notes since it, open sessions with no end |
| `POST /v1/projects/{owner}/{repo}/merge-links` | CLI reports a detected merge |
| `POST /v1/auth/github` | No bearer. Body: a GitHub user token from the device flow. Returns a new SAW token for the CLI |
| `GET/POST/DELETE /v1/tokens` | List, create and revoke the caller's tokens |
| `POST /github/webhook` | No bearer; GitHub signature checked. Handles `pull_request` closed and merged, `installation`, `installation_repositories` |
| `GET /healthz` | No bearer. Liveness for the host |

Every project route checks repo read access through `access_cache`, asking GitHub when the entry is missing or older than 10 minutes. Errors return `{ "error": code, "message": text }`. Write routes are rate limited per token.

### Files

#### Delete

| Path | Reason |
| --- | --- |
| `packages/relay/` (all, including `Dockerfile`, `saw-relay.db*`, tests) | The relay serves the dropped live-coordination model (A1, A11). Export its data to JSON first, outside the repo, and archive it (brief section 2.5) |
| `packages/cli/src/daemon/` (all 11 files) | Hooks become stateless CLI calls; removes the "daemon down, hook silent" failures (#222, #223) |
| `packages/cli/src/web/` (`server.ts`, `static/`) | The old local web page; replaced by the server's web view |
| `packages/cli/src/mcp/` (`call.ts`, `server.ts`, `tools/`) | No MCP tool in Stage 1 (A10) |
| `packages/cli/src/commands/join.ts`, `share-relay.ts`, `thread.ts`, `up.ts` | Relay, invite and thread commands. `registerMcp` in `up.ts` is not needed (A10) |
| `packages/cli/src/tunnel.ts`, `relay-http.ts` | Relay transport, iroh tunnel |
| `packages/cli/src/hooks/pre-tool.ts` | Blocked tools and added a round trip per tool call; SAW never blocks |
| `packages/shared/src/frames.ts`, `invite.ts`, `modes.ts`, `sessions.ts`, `threads.ts` | Relay frames, invites, modes, sessions and the handoff state machine (brief section 2.5) |
| `packages/cli/tests/` files for deleted code: `cursor-sessions`, `local-auth`, `log-spool`, `tunnel`, `up-resolve`, `wake-adapter`, `web-list-lane`, `web-plain-speech`, `web-surface` | Test removed code |
| `packages/shared/tests/sessions.test.ts`, `threads-modes.test.ts` | Test removed code |
| `tests/integration/` (all except `helpers.ts`, `package.json`, `vitest.config.ts`) | Relay and daemon integration tests; replaced by the new end-to-end tests below |

#### Change

| Path | Change and reason |
| --- | --- |
| `package.json` | New description; add `packages/server` to workspaces (already covered by `packages/*`); add scripts `dev:server`, `db:migrate`, `spec:build`. Remove the `better-sqlite3` allowScripts entry from the root only if it moves to `packages/server` |
| `README.md` | Rewrite: what SAW Stage 1 is, install (`npx @saw/cli init`, `saw login`), cloud setup (domain plus secret per tool), self-hosting, licence. Fixes the stale "five MCP tools" line |
| `.github/workflows/tests.yml` | Run lint, typecheck, unit tests, the server's migration test and the end-to-end tests; build `spec/note.v1.json` and fail if it differs from the committed file |
| `packages/shared/package.json` | Drop deleted modules from exports; add zod and zod-to-json-schema |
| `packages/shared/src/index.ts` | Export only the note, merge-link and API modules below |
| `packages/shared/src/messages.ts` | Keep `isValidCommitSha`, `isValidBranchName`, `findSmuggledContent` (:61-75, :188-215), `UlidSchema`; delete the rest; fix the comment at :41 (ids are client-minted). Moves into `note-checks.ts` below, then this file is deleted |
| `packages/shared/src/log.ts` | Keep the validate-and-redact pattern (:134-284) and the redaction counts shape (:97-110) as the basis of `redact.ts`; invert the header at :2. File deleted after the move |
| `packages/shared/tests/boundary.test.ts` | Keep the cases that cover the ported checks; delete relay-boundary cases |
| `packages/cli/package.json` | Description; remove `@modelcontextprotocol/sdk`, `@number0/iroh`, `ws`; add `undici`, `@napi-rs/keyring` |
| `packages/cli/bin/saw.js` | Unchanged entry; keep the Windows `.cmd` shim logic from `src/launch.ts` (:22-40) |
| `packages/cli/src/cli.ts` | Register only the Stage 1 commands listed below |
| `packages/cli/src/config.ts` | Keep `resolveRepoRoot`, `remotesMatch` and the committed-versus-local split; `.saw/config.json` holds only `server_url` and `project` (`owner/repo`); drop `relay_url`, `web_port`, `members` |
| `packages/cli/src/commands/init.ts` | Rewrite: write `.saw/config.json`, the hooks into `.claude/settings.json`, the `/handoff` skill, and the `AGENTS.md` / `CLAUDE.md` section; check the GitHub App is installed on the repo and print the install link if not; print the domain and secret to add for each cloud tool. Keep `resolveGithubUsername` (:34-51) only to show the signed-in account |
| `packages/cli/src/hooks/io.ts` | Keep `readStdin`, `parseHookInput` (:8-33) and the exit-0 rule |
| `packages/cli/src/hooks/inject.ts` | Becomes the SessionStart hook: calls pickup, keeps emit-then-acknowledge (:173-180), replaces `renderContext` (:74-145) with the new pickup text (handoff, notes since, commits since, stale marks, "N notes not shared yet", unreachable or not-allowed message) |
| `packages/cli/src/hooks/stop.ts`, `summary.ts` | Stop nudge: keep `gitWhat` (:96-108) and the SAW-path filter (:53-59); delete `countToolUses` (:11-32); nudge once per threshold, respect `stop_hook_active` |
| `packages/cli/src/hooks/install.ts` | Write portable hook commands into committed `.claude/settings.json` (SessionStart, Stop, SessionEnd); remove the `matcher: "*"` pre-tool entry (:91) |
| `packages/cli/src/hooks/health.ts` | Basis of `saw doctor`: also checks the server, token, proxy variables, outbox size and committed settings |
| `packages/cli/src/templates/agent-md.ts` | Rewrite the instruction section: when to write a note, the `saw note --json` shape, the noise rules, `saw notes --file` before changing annotated code and `supersedes`, `saw pickup` at task start (for agents without hooks), never copy prompt text |
| `specs/001-saw-shared-workspace/spec.md` | Mark FR-015 retired, with a pointer to this design (brief section 2.5) |

#### Create

| Path | Purpose |
| --- | --- |
| `LICENSE` | MIT or Apache 2.0, picked in milestone 0 (A9) |
| `spec/notes-v1.md` | The open note format: kinds, fields, length caps, anchors, `supersedes`, privacy rules (no prompt text, no secrets), how a reader resolves a line to notes. Written for other tools to implement |
| `spec/note.v1.json` | JSON Schema generated from the shared zod schema; committed; CI checks it is current |
| `packages/shared/src/note.ts` | zod schemas and types for every note kind, length caps, anchors |
| `packages/shared/src/note-checks.ts` | Ported checks (commit SHA, branch name, smuggled prompt content), secret patterns, structural noise rules (decision needs a reason and a rejected alternative; dropped needs a reason; done must not repeat the commit subject) |
| `packages/shared/src/redact.ts` | Redaction with counts, from the `log.ts` pattern |
| `packages/shared/src/merge-link.ts` | Provider-neutral merge-link type |
| `packages/shared/src/api.ts` | Request and response types for every API route, shared by the CLI and server |
| `packages/shared/scripts/build-spec.ts` | Generates `spec/note.v1.json` |
| `packages/shared/tests/note.test.ts`, `note-checks.test.ts`, `redact.test.ts` | Schema, noise rules, secret and prompt-overlap checks, redaction counts |
| `packages/cli/src/api-client.ts` | HTTP client: proxy dispatcher, token lookup (keychain, then `SAW_TOKEN`, then none so a proxy-added secret works), error mapping. Classifies `ENOTFOUND`, `EAI_AGAIN`, proxy connect refusal and 403 `host_not_allowed` on SAW's domain as "domain not allowed" when `CLAUDE_CODE_REMOTE` or proxy variables indicate a cloud session |
| `packages/cli/src/outbox.ts` | Queue file in the user config folder (`~/.config/saw/outbox.jsonl`, `%APPDATA%\saw\outbox.jsonl` on Windows), mode 0600, atomic rename (from `log-spool.ts` :225-239), never drops invalid lines silently, 14-day expiry, flush before every command |
| `packages/cli/src/token-store.ts` | Keychain read and write with file fallback |
| `packages/cli/src/git.ts` | Current branch, commits since a SHA, `git blame --porcelain` for a line range, patch comparison for merge detection |
| `packages/cli/src/entire.ts` | Reads Entire's checkpoint trailer from a commit and returns the checkpoint id (A19) |
| `packages/entire-saw/package.json`, `bin/entire-saw.js` | Alias package: depends on `@saw/cli` and forwards to its `saw` command (A19) |
| `packages/cli/src/merge-detect.ts` | After a pull, finds tasks whose branch commits landed on the default branch and reports merge links |
| `packages/cli/src/commands/login.ts`, `logout.ts` | GitHub device flow with the SAW App's client id, exchange at `POST /v1/auth/github`, store the token |
| `packages/cli/src/commands/note.ts` | `saw note --json '<note>'`: validate, check, upload or queue; prints id or the rejection reason |
| `packages/cli/src/commands/notes.ts` | `saw notes --task`, `--file path:line[-line]`, `--commit sha`; JSON output |
| `packages/cli/src/commands/pickup.ts` | Prints the pickup text; used by the SessionStart hook and by agents without hooks |
| `packages/cli/src/commands/handoff.ts` | Uploads a handoff assembled by the `/handoff` skill; `--draft` builds the deterministic SessionEnd draft from session notes |
| `packages/cli/src/commands/status.ts`, `doctor.ts` | Task state and unsent notes; setup checks |
| `packages/cli/src/hooks/session-end.ts` | `session_end` note and the deterministic handoff draft |
| `packages/cli/src/templates/handoff-skill.ts` | The `/handoff` skill file written by `init` into `.claude/skills/handoff/SKILL.md` |
| `packages/cli/tests/` new: `api-client.test.ts`, `outbox.test.ts`, `note-command.test.ts`, `notes-command.test.ts`, `pickup.test.ts`, `merge-detect.test.ts`, `init.test.ts` | Unit tests, including the three blocked-domain shapes and idempotent retries |
| `packages/server/package.json`, `tsconfig.json` | New workspace: hono, @hono/node-server, kysely, better-sqlite3, @octokit/app, @octokit/webhooks, zod |
| `packages/server/src/index.ts` | Starts the server from environment configuration |
| `packages/server/src/config.ts` | Reads `DATABASE_PATH`, `PUBLIC_URL`, `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_WEBHOOK_SECRET`, `SESSION_SECRET`; fails fast if any is missing |
| `packages/server/src/db.ts`, `migrations/001_initial.ts` | Kysely instance and the tables in the data model above |
| `packages/server/src/auth.ts` | Token check, web session cookie, GitHub OAuth web flow, device-flow token exchange |
| `packages/server/src/access.ts` | Repo read access through the GitHub App and `access_cache` |
| `packages/server/src/routes/notes.ts`, `pickup.ts`, `merge-links.ts`, `tokens.ts`, `auth.ts`, `health.ts` | The API routes above; every write runs `note-checks` again |
| `packages/server/src/github/webhook.ts` | Signature check; merged PR → merge link; installation events → projects |
| `packages/server/src/github/pr-summary.ts` | Builds and creates or edits the PR summary comment (A18), debounced per PR; skips projects with the comment turned off |
| `packages/server/tests/pr-summary.test.ts` | Comment content, edit-in-place, debounce, opt-out |
| `packages/server/src/jobs/catchup.ts` | Every 15 minutes: for tasks with no merge link, ask GitHub whether their PR merged |
| `packages/server/src/rate-limit.ts` | Per-token limits on write routes |
| `packages/server/src/web/` (`layout.tsx`, `projects.tsx`, `project.tsx`, `task.tsx`, `tokens.tsx`, `style.css`) | Read-only web view: sign in, your projects, a project's tasks, a task's notes and latest handoff, token management |
| `packages/server/tests/` (`notes.test.ts`, `access.test.ts`, `webhook.test.ts`, `pickup.test.ts`, `migrations.test.ts`) | Route tests against a temporary SQLite file; webhook tests with recorded payloads |
| `packages/server/Dockerfile` | Production image for the server |
| `deploy/docker-compose.yml` | Self-host: server plus Litestream, one command |
| `deploy/litestream.yml` | Replication target configuration |
| `deploy/github-app-manifest.json` | GitHub App manifest (permissions: metadata read, pull requests read and write; no contents access; events: pull request, installation; device flow enabled for `saw login`) so self-hosters create their own App in one step |
| `docs/self-hosting.md` | Creating the GitHub App, environment variables, backups and restore |
| `docs/cloud-sessions.md` | Per tool: the domain to allow, the secret to set, what fails without them (from S8) |
| `tests/integration/e2e.test.ts` | Starts a server on a temporary database, runs `saw init`, `saw note`, `saw pickup`, a simulated merge webhook and `saw notes --file` against a scratch repo; also runs the CLI behind a local proxy with direct DNS blocked, to reproduce the Codex network shape |

### Milestones

1. **Milestone 0, repo setup.** Close the 71 stale tickets and retire FR-015 (A1). Pick the licence. Export relay data. Create the worktree branch.
2. **Milestone 1, strip.** Apply the Delete list; trim `shared` and `cli` to what compiles; CI green on what remains.
3. **Milestone 2, format.** `spec/notes-v1.md`, the shared schema and checks, the generated JSON Schema.
4. **Milestone 3, server core.** Database, migrations, tokens, notes and pickup routes, tests. No GitHub yet (access check stubbed in tests only).
5. **Milestone 4, GitHub.** App, sign-in, access checks, webhook, catch-up job.
6. **Milestone 5, CLI.** Login, note, notes, pickup, handoff, outbox, proxy-aware client, hooks, init, doctor.
7. **Milestone 6, web view.**
8. **Milestone 7, deploy.** Hosted instance with Litestream and a tested restore; self-host compose file and docs.
9. **Milestone 8, verification runs.** The three items under "Still to verify" in the Technical Plan, then the one-week note test.

### Verification

*   Unit and route tests as listed; CI must pass on every milestone.
*   The end-to-end test, including the proxy-only network case.
*   Real runs repeating spike S8 against the hosted server instead of httpbin: Claude Code local (desktop app and VS Code), Claude Code cloud session, Codex cloud, each with and without the domain allowed and the secret set.
*   A restore from the Litestream backup into a fresh server before testers' notes go in.

--------------------------------------------------------------------------------

*Drafted with EGM*
