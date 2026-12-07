# SAW Concept Brief, Round 2

**Author:** Amogh Paruvelli
**Date:** 2026-12-07
**Mode:** BRAINSTORM (round 2, anchored hypothesis)
**Builds on:** `research/concepts_brief_round1.md`. Points settled there are not repeated: agent-written typed records instead of LLM extraction, the `done` vs `claim` split, the three-state staleness check on the receiver's machine, the ban on activity metrics, the HANDOFF.md control arm, and dropping the wake runner, modes and auto-sessions.

## Reviewer Status

| Reviewer | Role | Status |
| --- | --- | --- |
| `egm-design` | Skeptical Architect Brainstormer | completed |
| `egm-codebase-details` | Codebase Reuse Brainstormer | completed |
| `egm-zoom-out` | Simplicity and Scope Brainstormer | completed |
| `egm-comprehension` | Naive Reader Brainstormer | completed |
| `egm-implementation-readiness` | Implementation Readiness Brainstormer | completed |
| `egm-structural` | Structure and Object Model Brainstormer | completed |
| `egm-inventive-catalyst` | Inventive Catalyst Brainstormer | completed |

Severity scale, as in round 1: **Blocker** (must be settled before building), **Major** (shapes the design), **Nit** (wording or polish). Statements about Claude Code on the web, Codex cloud and GitHub proxy behaviour come from reviewers' general knowledge and are marked UNVERIFIED. They become spikes in section 5.

## Changed Since Round 1

| Topic | Round 1 position | Round 2 position | Why |
| --- | --- | --- | --- |
| Transport | Relay kept, conditionally | No relay. Records are files in git | Author decision; five reviewers independently found in-tree files the only option that survives squash-merge and works from cloud sandboxes |
| Handoff | Computed on demand, never stored | A stored, typed record (kind `handoff`) that lists record ids; freshness computed when shown | Author's design has drafts, approval, addressees and partial scope, which are authored, not computed |
| Feed | "Changes on threads I touch"; cross-workspace feed out of v1 | Stakeholder feed across projects is back in the hypothesis | Author decision. This brief moves it behind its own test gate (section 5) |
| Server-side LLM | None | A per-workspace reader is proposed | Author decision. This brief recommends a local or GitHub Action reader first, and states the change as an amendment, not a silent reversal |
| PreToolUse pause gate | Keep | Delete. "Off the record" stops recording; it never blocks tools | Blocking tools is agent control, which the definition excludes |
| PoC as the base | Keep and adapt large parts | Archive it; start a small new repo and port a few functions | Under git storage the relay, daemon, spool, cursor and web UI are all unneeded |

---

## 1. Overview

SAW's goal is to build the timeline of events and decisions while work happens, so the next person (and their agent) can pick it up, and people who do not code can see what was decided and why.

The round 2 hypothesis holds up in one chain, and that chain is also the smallest thing that meets the goal: **the developer's own agent writes short records on the branch during work, and the next person's agent loads them when it opens that branch.** Everything else in the hypothesis (stakeholder feed, workspace reader, comments, why-blame, IntentDiff, cloud support, directed and partial handoffs) reads the same records, and none of it is worth anything until records exist and are good.

The reviewers converged on five conclusions:

1. **Storage:** one immutable file per record, committed in the working tree under `.saw/`. This is the only option that survives squash-merge and force-push and that a cloud agent can produce with nothing but "write files and push my branch". Git notes, custom refs and an orphan branch all fail one of those tests.
2. **The file format is the product's API.** An agent with only an instruction file and a JSON Schema must be able to write a valid record. Hooks, an MCP tool and a CLI are conveniences that write the same file. Validation happens on the receiving side (pre-commit, CI, reader).
3. **"No hosting" is half true.** The developer loop needs no server. The stakeholder feed across projects, the reader, and comments from people who cannot push all need something with read access to several repos. Say so: the open-source core is git only; any hosted part is a cache that can be rebuilt from git.
4. **"Staying on GitHub" is not a difference from Entire.** Entire's capture also works in any git repo with no account and pushes to your existing remote. The differences that survive an Entire team view are structural: SAW never captures the transcript; records sit in main's tree, so plain `git blame` finds them; the format is open and agent-writable; the handoff is approved by a person.
5. **The five-arm, two-week test is underpowered** (about 2 to 4 takeovers per arm with two people). Replace it with spikes, an offline replay benchmark, a capture-quality week, and a two-arm live comparison, with go/no-go thresholds written down in advance.

A one-sentence pitch that a developer and a PM both understand (from the comprehension review):

> SAW has your coding agent leave short, signed notes of what it decided, why, and what it gave up on, stored with your code in git, so the next person's agent picks up where you left off and anyone can ask "why is it like this?" and get an answer with sources.

"Intent control" works as a tagline after that sentence, not as the opening. It overpromises (version control can revert and merge; SAW cannot), and in 2026 agent tooling "control" reads as guardrails or policy, which is the opposite of what SAW does. Entire's README also uses "from intent to merge" for Trails.

---

## 2. Analysis

The seven topics are ordered so each uses only nouns and answers already established: differentiation first (if there is no reason to exist, the rest is moot), then the object model, then storage, writing, PoC disposition, counter-arguments, and the test.

### 2.1 Differentiation against Entire

**Question:** what difference survives Entire adding a team view, and should SAW read Entire checkpoints?

**Findings**

- **Blocker. Two of the four claimed differences do not hold as written.**
  - "Staying on GitHub / no hosting move": Entire's README says capture "works in any Git repository, no account needed", checkpoints are "pushed alongside your code", and a GitHub mirror "keeps GitHub as the source of truth". Only Trails, search and entire-brain need Entire's servers.
  - "Short and private": short typed records vs full transcripts is real. "Private" is weaker, because Entire offers `--skip-push-sessions` and `--checkpoint-remote` to a separate private repo. The wording also confuses readers: SAW's records are meant to be shared; it is the prompts that stay private.
- **Major. Pickup overlaps.** `entire session resume <branch>` and `entire trail resume` "restore a branch's sessions in your agent". The real difference is a short, branch-checked, person-approved summary vs a replayed transcript. Say that.
- **Major. "Decision as the unit" is the strongest difference but is only a schema.** Entire has every transcript and could ship decision extraction as a dispatch mode or plugin in weeks. Do not claim squash survival as an advantage either until tested: GitHub's default squash message concatenates commit bodies, so the `Entire-Checkpoint` trailer may survive too (UNVERIFIED).

**Differences that survive an Entire team view**

| Difference | Why Entire cannot easily copy it |
| --- | --- |
| No transcript is ever captured or pushed | Entire's memory, search and resume are built on full transcripts. A short-records-only mode would cut against its own product. This is a trust argument, not a recall argument. |
| Records live in main's tree | Plain `git blame` on a line, then `git show --name-only <commit> -- .saw/records`, returns the decisions. Works with any merge strategy and no service. |
| An open, agent-writable record format | Published as a small spec in the style of Conventional Commits, with SAW as the reference implementation. If Entire builds a team view, the best outcome is that it reads the format. |
| A handoff a person approves | A five-section summary checked against the branch, not a session replay. |
| Curation at capture time | Entire generates everything, then searches. SAW records only what the code cannot say. |

**Should SAW read Entire checkpoints?**

| Option | For | Against | Outcome |
| --- | --- | --- | --- |
| Ingest checkpoint content | Free recall from transcripts | Reads raw prompts, which breaks SAW's privacy premise; checkpoint format is undocumented and Entire marks its APIs as changeable without notice | Reject as a dependency |
| Link only: anchor a SAW record to an `Entire-Checkpoint` trailer id | `git log --format=%(trailers)` needs no Entire install; respects privacy | Link only, no content | **Adopt** |
| Optional local importer (`saw import entire`): distil decisions from local `refs/entire/checkpoints` using the user's own agent CLI or API key, stage them for normal review | Lets an Entire user with `--skip-push-sessions` publish decisions without ever pushing transcripts | Format may change; runs only where Entire is installed | Later, after the go decision |
| Ship as an `entire-saw` plugin | Any `entire-<name>` executable on PATH runs as `entire <name>`; costs almost nothing and gives discovery | No technical gain | **Adopt** alongside standalone `saw` |

**Recommendation:** lead the comparison with "structurally private, decision-sized records you can read in plain GitHub" and drop the forge contrast. Restate the GitHub point as "no Entire account or app install at all". Ship standalone and as `entire-saw`. For the career goal, an open format, a tool that works standalone and inside Entire's plugin index, and a public benchmark (section 2.7) are a stronger signal than a competing forge feature.

**Conditional outcome:** if the replay benchmark shows full transcripts (Entire's model) beat short records for agent pickup, SAW narrows to the human side: stakeholders, reviewers and privacy.

### 2.2 Core objects, relationships and where they surface

**Findings**

- **Blocker. The hypothesis's terms are undefined or collide with common meanings.** "Workspace" reads as a VS Code, pnpm or Slack workspace, and the documents use "workspace" and "project" interchangeably. "Thread" reads as a Slack thread, which suggests chat. "Claim" reads as an assertion to a PM. "Record" reads as audio or screen recording, and phrases like "is recorded" and "off the record" push toward the monitoring reading SAW rules out. "Reader" reads as a user role, not a Q&A assistant. "Directed handoff" means "binding delegation" in the PoC (`packages/shared/src/threads.ts:144`) and "addressed to a person" in the hypothesis.
- **Blocker. Two sources of truth.** If any record can be written to or edited on a server first, the server copy and git will drift, the same class of bug as PoC issue #225 (claim mirror drift). Git is the only system of record for records. Any server index must be rebuildable by rescanning the repos.
- **Blocker. Permission scoping cannot be enforced on data in git.** Anyone with repo read sees every committed record; on a public repo, everyone does. A per-record `visibility` field is decorative once committed. Only two scopes are real: committed (visible to repo readers) and local (never leaves the machine).
- **Blocker, to settle before the interface. Where comments live.** Stakeholders usually cannot push. Options: (a) comments live only in the hosted index, clearly marked as not part of the repo, and reach agents through the CLI when a token exists; (b) a SAW app identity commits them to the repo. Pick one and never mix. Reviewers lean to (a). For v0, GitHub PR review comments on record files already give attributed, line-anchored comments with nothing to build.
- **Major. Claims without a relay are advisory.** Two people can claim the same thread on different machines and both claims merge cleanly. "Contested" is a displayed state, not a block. Nothing may depend on claim exclusivity.
- **Major. Monitoring risk.** Session start and end times, gap timestamps and a cross-project feed together rebuild a per-person activity timeline. Feed shows outcome records only; gaps show without duration (or coarsened to the day); session timestamps never reach any index.

**Object glossary**

| Object | Definition | Cardinality | System of record | Replaces PoC type | Suggested user-facing label |
| --- | --- | --- | --- | --- | --- |
| Person | A human identity across workspaces, keyed by git email mapped to a forge login | 1..* memberships | Git author field; index identity map | Per-workspace Member | Person |
| Workspace | The record and permission boundary. One git repo | 1 repo; 1..* threads | `.saw/config.json` in the repo | Workspace (already one repo, FR-001) | Project (pick one word and use it everywhere) |
| Project grouping | A set of workspaces in someone's feed. Not stored | n/a | Feed subscription | none | Folder or group in the feed |
| Thread | One line of work with a stable, client-minted ULID; branch(es) and tickets are aliases | 1 workspace; 1..* records; a branch maps to at most one open thread at a time | In-tree `.saw/threads/<ulid>.json` | Relay-minted thread | Rename before UI copy: "task", "track" or "line of work" |
| Session | One person's opted-in agent run, from SAW on to SAW off | Exactly 1 person, 1 harness, 1 workspace, 1 thread. Switching thread ends it and starts a new one | Local only; shared projection is the session id on records | Auto-mode session (unrelated; delete) | Session |
| Record | Append-only, attributed, typed, length-capped entry | 1 thread; 0..1 session (hand-written records have none); 0..* anchors; 0..1 supersedes | In-tree `.saw/records/<ulid>.json` | `MessagePost`, `RunLogEntry` | Note (consider; avoids "recording") |
| Request | Where the work came from: a pointer (ticket, issue, URL) or a one-line summary, never prompt text | 0..* per thread | Record kind or thread header field | Ticket binding | Origin |
| Handoff | Record of kind `handoff` listing record ids under done / decided / dropped / open / next, plus `to` (directed), `scope` (partial), `checked_at_head`, `reviewed` | 0..* per thread | In-tree record | `StoredHandoff` FSM (delete) | Handoff |
| Gap | Off-the-record marker with no content | 0..* per session | In-tree record | none (spec 002 FR-022 text) | "Off the record" |
| Claim | Current ownership, derived from claim and release records | 0..1 current owner per thread | Computed | Claim mirror (delete) | "Taking" / "picked up" |
| Comment | Attached to exactly one record; never edits it | 0..* per record | Unresolved (see above) | none | Comment |
| Feed | A query over records by subscribed workspaces, kinds and time | Only Subscription and a read cursor persist | Index or static page | none | Feed |
| Reader | A stateless service that answers from records only, cites record ids, refuses with "no record" | 1 configuration per workspace | Local CLI, GitHub Action, or hosted | none | "Ask why" |
| Index | A server projection of records, rebuildable from git | n/a | Server, disposable | Relay SQLite (delete) | not user-facing |

**Where each object surfaces**

| Object | Inside the agent session | Git / PR | Web |
| --- | --- | --- | --- |
| Session | Status line: "SAW on: track X", off-the-record toggle | none | none |
| Record | Written by the agent; Stop-hook nudge; `saw show <id>` | File under `.saw/`, collapsed in PR diffs; optional `Saw-Record:` trailer | Timeline item; feed item |
| Handoff | Draft at session end; injected at next SessionStart with "N commits since" and staleness marks | Rendered into the PR description or a PR comment | Card at the top of the track page |
| Thread | Resolved from branch; asked only if ambiguous | PR comment or check: "3 decisions, 1 open question, 2 stale" | Track page |
| Request | Asked once at track start | `Refs:` trailer | Origin chip |
| Claim | "Shrey is taking this" at SessionStart | none | Owner badge |
| Gap | Confirmed in status line | none | Marker without duration |
| Comment | Injected at next session start on that track | v0: PR review comments | On the record |
| Feed | none | none | Main stakeholder page |
| Reader | none (developers' agents already read records) | v0: `/why` issue comment via Action | "Ask why" box |
| why-blame (later) | `saw why file:line` | PR line annotation | Code-line popover |
| IntentDiff (later) | none | PR check | Track tab |

**Screens implied for the redesign:** (1) the in-session banner and status line, designed as about 15 lines of text, not a GUI; (2) the handoff composer, usable in the terminal or `$EDITOR`, with web optional; (3) the track page, whose content also renders into the PR; (4) the stakeholder feed, grouped by project; (5) the "ask why" reader with citations; (6) admin (membership, reader key), not core.

**Verbs per noun:** Session: start, go off the record, resume, end. Thread: open, pick, alias a branch, close (derived from merge). Record: write, add by hand, supersede, show, comment on. Handoff: draft, edit, address, scope, publish, load. Claim: take, release (contest is derived). Feed: subscribe, filter, mark read. Reader: ask, follow citation.

**Recommendation for v0:** workspace = repo, thread = branch (with a ULID so it survives renames later), session = a set of records sharing a session id. Defer Membership, Subscription, Index and hosted comments until the feed passes its own test.

### 2.3 Record schema and git storage

**Question:** where do records live so they survive squash-merge and force-push and work for cloud sessions?

**Storage options**

| Option | Squash-merge | Force-push / rebase | Default fetch | Visible on GitHub | Cloud agent that can only push its branch | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| `refs/notes/saw` | Lost (keyed on discarded SHAs) | Orphaned unless `notes.rewriteRef` set on every clone | No; needs refspec | No | Likely blocked (UNVERIFIED) | Reject |
| Custom refs `refs/saw/*` (Entire's model) | Survives, but SHA anchors go stale | Survives | No; needs refspec; not copied to forks | No | Likely blocked (UNVERIFIED); Codex cloud may have no push at all | Reject as primary; possible local-only archive for unmerged branches |
| Orphan branch `saw/records` | Survives | Survives | Yes | Yes, renders markdown | Likely blocked; shared branch causes push races | Reject. Entire's README mentions migrating away from legacy branch storage |
| Commit trailers | Survive only if squash setting keeps commit bodies; may stop parsing as trailers mid-body | Lost on reword | Yes | Yes | Works | Pointer and hand-written fallback only |
| **In-tree `.saw/records/<ulid>.json`, one file per record** | **Survives: files land on main in the squash commit** | Moves with rewritten commits; lost only if commits are dropped | Yes | Yes; collapse with `.saw/** linguist-generated=true` | **Works: ordinary files on the branch** | **Primary** |

Only the inventive-catalyst lens preferred the orphan branch (for its GitHub rendering and independence from code history). The other reviewers rejected it because cloud sandboxes probably cannot push a second branch and because many writers on one branch cause push races. The in-tree option has the same GitHub rendering.

**Anchoring: the commit that carries the record is the anchor.** If the agent writes the record before committing, record and code land in the same commit, and after squash in the same squash commit. why-blame then needs no index: `git blame` a line, get commit C, list `.saw/records` files changed in C. This survives squash, rebase and force-push because the anchor is co-location, not a stored SHA. Stored SHAs, paths, symbols and a whitespace-normalised `snippet_hash` are hints for records about earlier code. Resolution order: stored SHA is an ancestor; else the commit that introduced the record file (`git log --diff-filter=A -- <file>`); else `snippet_hash` or symbol search; else patch-id; else mark "unverifiable", never drop. "N commits since" for a handoff uses the handoff file's own current commit, not a stored SHA.

**Proposed layout**

```
.saw/
  config.json                 # workspace id, enabled flag, schema_version
  schema/record.v1.json       # JSON Schema; CI validates against it
  threads/<thread-ulid>.json  # created once; later changes are records
  records/YYYY/MM/<ulid>.json # immutable, one per record; month shards keep GitHub's tree view under 1,000 entries
  README.md                   # one paragraph for humans and agents
.gitattributes: .saw/** linguist-generated=true
```

Do not commit a rendered HANDOFF.md as truth: two writers would conflict and it goes stale. Render on read.

**Record fields (v1)**

| Field | Notes |
| --- | --- |
| `schema_version` | Required. Readers ignore unknown fields and show unknown kinds as a generic line; never drop |
| `id` | Client-minted ULID; also the filename and idempotency key |
| `workspace_id`, `thread_id` | ULIDs |
| `kind` | Closed per version: `decision`, `dropped`, `done`, `question`, `next_step`, `claim`, `release`, `request`, `handoff`, `gap`, `session_start`, `session_end` |
| `author` | `{ git_email, forge_login?, via: agent \| human }`. Trust anchor is the author of the commit that added the file; a mismatch is flagged |
| `session` | `{ id, harness, started_head }`, optional. Never a transcript path |
| `source` | Required: `mcp \| cli \| file \| hook \| trailer \| adapter` |
| `subject` | Up to 120 characters |
| `summary_plain` | Optional, up to about 200 characters; lint rejects backticks, paths, code identifiers and SHAs. Gives stakeholders a plain view without a later model call |
| `reason` | Up to 280 characters. Required for `decision` and `dropped` |
| `alternatives` | Up to 3. **Required for `decision`**: no rejected alternative, not a decision |
| `request` | `{ kind: jira \| linear \| gh_issue \| url \| verbal, ref }`. Never prompt text |
| `anchors[]` | `{ commit?, path?, line_start?, line_end?, snippet_hash?, symbol?, entire_checkpoint? }`. POSIX paths |
| `supersedes` | Record ids. Status is derived, never stored |
| `handoff` (kind only) | `{ to?, scope?, sections: { done, decided, dropped, open, next }, reviewed, checked_at_head }` |
| `provenance` | `agent \| human \| agent-approved` |
| `created_at` | Timestamp |

**Costs to accept explicitly**

- **Major. Permanence.** Committed records stay in history and are public on public repos; removal needs a history rewrite. Spec 002 FR-020 (tombstone redaction) cannot be met after push.
- **Major. Repo footprint.** Ten developers at 20 records a day is roughly 50,000 files a year (about 36 MB raw JSON, much less compressed). Plan yearly compaction into packs or sparse-checkout exclusion before teams outside your own adopt it.
- **Major. Unmerged branches.** Records on branches deleted without merging are lost, and abandoned branches hold the most valuable "dropped" records. Mitigation: a local `saw archive` to `refs/saw/archive/<thread>`.
- **Major. Teams that refuse tool-written files** (upstream OSS, strict monorepos) need a refs-only mode for local sessions later. Do not build two stores in v1.
- **Major. Schema migration.** Records are immutable forever. v2 readers read v1; v1 readers tolerate v2; breaking changes add kinds, never new meanings for fields. CI validates against each record's declared version. Acceptance test: N-1 records render in N.

**The threat model flips (Major).** The PoC's `findSmuggledContent` (`packages/shared/src/messages.ts:188`) stops code leaving through a relay. With records in the repo, code is already there. The new risks are secrets and private prompt text reaching a remote permanently. Required: secret scan (gitleaks class) at write time and in pre-commit; no field is ever copied from the prompt; a pre-push warning when the remote is public; a local check that compares record text against the user's own prompts and warns on overlap. Carrying the PoC's 600-character prompt excerpt (`packages/cli/src/daemon/run-context.ts:38-40`, issue #227) into git would turn a leak to one peer into a permanent public one.

**Challenge to "no per-record curation" (strong reason).** Four reviewers raised it independently. Git makes records permanent, and an agent can paraphrase prompt content into a reason field. The proposal keeps the author's decision (no per-record approval UI) but treats records like code: they collect in the working tree and become shared when the developer commits and pushes. Do not auto-push records. Add `saw drop <id>` for anything not yet pushed and a `saw records --outgoing` view before push (Entire has `checkpoint list --outgoing`). A pre-push hook can publish only records whose code is in the commits being pushed, so records about work that was never pushed never leave the machine.

**Cloud sessions.** The PoC installs hooks into the git-ignored `.claude/settings.local.json` with absolute paths (`packages/cli/src/hooks/install.ts:2-6, 103`) and registers MCP in local scope (`packages/cli/src/commands/up.ts:125-144`). A cloud clone gets neither. Cloud capture needs committed `.claude/settings.json` (or a Claude Code plugin) and `.mcp.json`, with portable commands (`npx -y @saw/cli hook stop` or a repo script) that silently exit when SAW is not installed or the session has not opted in. The opt-in signal must be specified, for example `SAW_SESSION=1` set by `saw code` or the cloud environment's settings; every hook checks it first, plus a team-wide `enabled:false` kill switch in `.saw/config.json`. Cloud sessions with no interactive picker attribute by branch alias or a `saw:thread=<id>` line in the task prompt; otherwise records arrive as "pending".

### 2.4 Writing records reliably without noise

"Reliable" has two meanings and the brief separates them: (a) does the agent write useful records (coverage and quality), and (b) do written records survive crashes and retries (durability). (b) is mostly solved by one immutable file per ULID. The rest of this section is about (a).

**Triggers**

| Trigger | What it does | Failure mode | Fallback |
| --- | --- | --- | --- |
| Instruction snippet in `AGENTS.md` / `CLAUDE.md` plus the JSON Schema | Tells any agent how to write a record file | Enforces nothing | Linter and CI catch format drift |
| MCP `saw_record` tool or `saw note` CLI | Validates and dedupes at write time | Needs the binary; cloud needs committed config | Agent writes the file directly |
| Claude Code Stop hook | If the diff since `started_head` is non-trivial (more than N changed lines outside `.saw/`) and no new record exists, return block **once** | Loops if it ignores `stop_hook_active` | One block per session-diff hash, counter kept in `.saw/local/` |
| SessionStart hook | Injects the handoff (about 400 to 1,500 tokens) with "N commits since"; writes `session_start` with `started_head` | Does not run in agents without hooks | `AGENTS.md`: "run `saw handoff` or read `.saw/records/` for this branch" |
| `/handoff` command or skill | Agent drafts the handoff while context is loaded | User forgets | Deterministic draft (below) |
| SessionEnd hook | Writes a deterministic draft from the session's records plus `git log` | Cannot prompt the model; does not fire on crash, sleep or container timeout | Next SessionStart on the track: "previous session ended without a handoff", offer to draft |
| Branch switch | Ends the session | n/a | n/a |
| UserPromptSubmit | Not used for writing; the prompt is not read at all | n/a | n/a |
| PostToolUse | Only on `git commit` to note the SHA | Too noisy for writing | n/a |
| PreCompact | Writes nothing; may save local session state | Whether output reaches the model is UNVERIFIED | n/a |
| Pre-commit and CI check | Validates `.saw/**` against schema, secret and smuggling rules | Local hooks do not run in cloud | CI is the only checkpoint that always runs |
| `prepare-commit-msg` | Offers `Decision:` / `Dropped:` / `Next:` trailer lines for hand-written work | Local only | n/a |

**Blocker. "Ending a session drafts a handoff" has no mechanism as stated.** SessionEnd fires after the agent can no longer act, and a hook cannot ask it for prose. Using the user's subscription from SAW's code is ruled out by Anthropic's OAuth policy; an API-key call costs money and reads the transcript. Recommendation: always produce a deterministic draft at SessionEnd, plus `/handoff` when the user wants a richer one. "One-key approve" happens at the next SessionStart or at `git push`. An uncommitted draft is the "unreviewed" fallback; the user's commit is the approval. SAW never amends the user's commits; if it must commit, it makes a separate `saw: handoff` commit, which teams can turn off.

**Noise control must be structural (Major).**

- A `decision` without a rejected alternative is invalid. A `dropped` without a reason is invalid. A schema that refuses trivial records beats an instruction to be selective.
- `request`, `gap`, `session_start` and `session_end` are written deterministically from the session-start choice and the toggle, not guessed by the agent.
- Caps: about 3 records per turn and 30 per session; over the cap, the tool replies "merge or skip". Dedupe on kind plus normalised subject plus anchor paths within a thread unless `supersedes` is set. A `done` that only repeats a commit subject is rejected.
- At handoff drafting, the agent drops any item a fresh agent would re-derive from the diff and tests in under a minute. Records exist for what code cannot say: rejected options, outside constraints, and origin.
- Gap records from the receiver: when the next person has to ask the previous owner something, log a one-line `gap` ("handoff did not say X"). These counts are the test metric and feed back into the drafting instructions.

**When the agent forgets or invents (Major).**

- Fallback order: Stop-hook block (once), then git-derived "done" from commits, then the handoff says "no decisions recorded in session X (N commits)". A missing record is shown, never hidden.
- The handoff must distinguish (a) no SAW session, (b) capture on and zero decisions, (c) capture failed (a `session_start` with no `session_end`, or hook errors in a local, content-free log read by `saw doctor`). The PoC's hooks fail silently (`packages/cli/src/hooks/io.ts:44-72`, `stop.ts:5-8`), which would make (b) and (c) look the same.
- Agent-written reasons are self-reports and can be rationalised after the fact. Every display shows provenance; the reader prefers human-approved records; the receiving agent is told to confirm each decision still matches the code and flag contradictions.
- Optional evidence for dropped attempts: before reverting, run `git stash create` and store the SHA under a local ref, so "dropped" points at a real diff.
- Cloud sessions without hooks get instruction-only capture. Expect lower coverage and show it ("3 commits, 0 records") instead of hiding it. Records from cloud sessions arrive with `provenance: agent`.

**Coverage metric vs "not monitoring" (Major).** Round 1's "70% of runs with edits carry a record" is a per-person rate. Compute it per track, locally, during the test period only, and never export it. Delete `countToolUses` and `tools_used` from the PoC (`packages/cli/src/hooks/summary.ts:11-32`, `packages/shared/src/log.ts:22-29`): a per-run count of tools by name is the activity metric round 1 banned.

**Coexisting with Entire (Major).** Both tools install agent and git hooks. SAW must chain existing hooks, never set `core.hooksPath` or overwrite `.git/hooks/*`. Use `Saw-Record` as the trailer name to avoid colliding with `Entire-Checkpoint`.

### 2.5 Proof-of-concept code: keep, adapt, delete

**Finding (Blocker for the "travels with git" claim):** the PoC uses no git storage at all. Every git call only reads (`rev-parse`, `remote get-url`, `status`). Nothing uses notes, refs, trailers, `merge-base`, `patch-id`, push or fetch. The storage layer, staleness check and sync are all new code.

**Recommendation (Major):** archive the PoC and start a small new repo. Keeping the roughly 70-file codebase as the base invites the sunk-cost pull round 1 warned about. Port the items in the Keep column as functions or ideas.

| PoC file or type | New object | Disposition | Reason |
| --- | --- | --- | --- |
| `packages/shared/src/messages.ts` `findSmuggledContent` (:188-215), `isValidBranchName`, `isValidCommitSha` (:61-75), `GitRefSchema`, `UlidSchema` | Record validator | Keep | Becomes part of the pre-commit and CI check. Fix the comment at :41: ids are client-minted |
| `packages/shared/src/log.ts` validate-and-redact approach (:134-284), `LogRedaction` shape (:97-110) | Record validator | Keep the pattern | Record redaction counts in the record. Invert the header at :2 ("Agents never write the log themselves") |
| `packages/cli/src/hooks/io.ts` `readStdin`, `parseHookInput` (:8-33) | Hook adapter | Keep | The rule that a hook never breaks the coding tool stays |
| `packages/cli/src/hooks/health.ts` | `saw doctor` | Keep, extend | Already finds dead hook commands; extend to committed settings and new events |
| `packages/cli/src/launch.ts` Windows `.cmd` shim (:22-40) | Install | Keep | Windows support |
| `packages/cli/src/config.ts` `resolveRepoRoot`, `remotesMatch`, committed vs local config split | Workspace config | Keep | Drop `relay_url`, `web_port`, `members` from `.saw/config.json` |
| `packages/cli/src/hooks/inject.ts` emit-then-ack ordering (:173-180) | SessionStart injection | Keep shape; replace `renderContext` (:74-145) | A handoff counts as loaded only after injection |
| `packages/cli/src/hooks/install.ts` | Install | Adapt | Install into committed `.claude/settings.json` or ship a Claude Code plugin; portable commands; add SessionEnd |
| `packages/cli/src/commands/up.ts` `registerMcp` (:125-144) | Install | Adapt | Committed `.mcp.json` so cloud clones get it |
| `packages/cli/src/hooks/stop.ts`, `summary.ts` `gitWhat` (:96-108), SAW-path filter (:53-59) | Stop-hook check | Adapt | The "edits but no record" trigger; the `.saw/` filter already excludes record files |
| `packages/cli/src/commands/init.ts` `resolveGithubUsername` (:34-51) | Person | Adapt | Self-asserted; cross-check against commit author |
| `packages/cli/src/daemon/log-spool.ts` atomic rename (:225-239) | Local unpushed queue | Adapt, if needed | Do not carry over `load()` silently dropping invalid lines (:183-186) |
| `packages/cli/src/daemon/cursor.ts` | Session capture state | Adapt or replace | Keys on relay integer `seq` (:35-44); git has no total order. Replace with "records since last handoff on this track" |
| Spec 002 FR-016, FR-016a, FR-021, FR-022 (`specs/002-saw-v1/spec.md:913-965`) | Gap, provenance | Reuse text | Map onto off-the-record gaps and attribution. Not implemented in code |
| `packages/shared/src/threads.ts` handoff lifecycle (:102-123), `directed` (:144), `StoredHandoff` | Handoff | Delete | Replaced by a stored handoff record; acceptance becomes a claim record |
| `packages/cli/src/hooks/pre-tool.ts` and `matcher: "*"` (`install.ts:91`) | none | Delete (reverses round 1) | Blocks tools while paused and adds a 1.2 s round trip per tool call; off-the-record must never block |
| `summary.ts` `countToolUses` (:11-32), `log.ts` `tools_used` (:24) | none | Delete | Activity telemetry |
| `packages/cli/src/daemon/run-context.ts` prompt excerpt (:6-45) | none | Delete | #227 |
| `packages/relay/**` (18 tables, invite, frames, presence, tunnel, iroh dependency) | none | Delete (reverses round 1's conditional keep) | No relay. Any later hosted index is a new small webhook service, not grown from the relay |
| `packages/cli/src/daemon/daemon.ts`, `client.ts`, `local-api.ts`, `local-auth.ts` | none | Delete | Hooks become stateless CLI calls that read and write files; removes the "daemon down, hook silent" failure class (#222, #223) |
| `packages/cli/src/web/**` | none | Delete | UI scrapped |
| `packages/shared/src/modes.ts`, `sessions.ts`, wake and companion code | none | Delete | Settled in round 1 |
| `.saw/AGENT.md` template (`agent-md.ts:14-121`) | Instruction snippet | Rewrite | Lists 9 tools under a "five tools" header; hard-codes "a second member"; carries the branch-prefix rule |
| Old relay data | none | Export to JSON and archive | No importer |

**Corrections and drift found:** `branchPrefixRefusal` lives at `packages/relay/src/boundary.ts:59-67`, not in `messages.ts` as round 1 said. README:32 says five MCP tools; the server registers nine. Spec 001 FR-015 ("every run MUST NOT depend on the agent choosing to report", `spec.md:282-285`) directly contradicts agent-written records and per-session opt-in and must be retired in writing.

### 2.6 Strongest counter-arguments

| # | Attacks | Argument | Response | Settled by |
| --- | --- | --- | --- | --- |
| 1 | Pickup into the next agent | Agents read 200k tokens easily; "short" is a human constraint. Entire's `session resume` plus entire-brain may beat distilled records for agent pickup | SAW's advantage may be for humans only (stakeholders, reviewers, privacy). Run the replay benchmark first | T2 |
| 2 | The need for records | Agents already write good commit messages and PR descriptions. `Decision:` / `Dropped:` / `Request:` trailers in commit bodies give most of the value, need no files, and survive squash if bodies are kept | True for "what". Records add value for mid-flight "why" and dropped attempts that never reach a commit. Measure the margin | T3 (commit messages scored on the same data) |
| 3 | The need for a product | HANDOFF.md is enough | v0 is essentially a structured, append-only, per-session HANDOFF.md. If HANDOFF.md ties, ship the format as a convention and stop | T2, T4 |
| 4 | Privacy and "why" | The real reason is often in the private prompt ("the client asked", "my manager said"). Agent-written reasons are reconstructions | The `request` field covers part of it. Score "was the recorded reason the real reason?" daily. Label provenance | T3 |
| 5 | "No hosting" | Feed, reader, comments and multi-repo workspaces all need a service with repo access, which is where Entire already is | Pitch "no hosting move for code". Defer hosting behind the stakeholder gate | D7 |
| 6 | Trust | Permanence plus no curation: one leaked secret or prompt fragment in a public repo damages "safe to share" more than any feature helps | Staging until commit and push, secret scan at write time | D3 |
| 7 | Reader | A reader citing agent self-reports can be wrong with authority; records can carry prompt injection | Quote records as data; verify citation ids exist and are visible to the asker; "no record" when nothing is citable; prefer approved records | D8 |
| 8 | Recall | Summarising full transcripts later may beat in-the-moment capture on recall, with no agent cooperation | SAW's answer is privacy and brevity, a trust argument, not a quality argument. Say so | T2 |
| 9 | Moat | No moat against Entire or GitHub | Acceptable if the goal is open source plus career rather than a business. Write that choice down; it changes later decisions | D1 |
| 10 | Non-coders | Most managers will not open a branch on GitHub; a manager without repo access sees nothing | Reader and feed only for people with repo read in v1, or author-confirmed exports later. State the limit | T5 |
| 11 | Adoption | Writing costs the writer; the receiver benefits; use decays after week 2 | Make the writer the first beneficiary: their own resume the next morning, the PR body, standup lines | T4 (week-2 usage) |
| 12 | Repo pollution | A `.saw/` folder growing by tens of thousands of files a year will be rejected by outside teams | Compaction and a refs-only fallback before wider adoption | Stage 2 |

### 2.7 Cheapest credible test and go/no-go

**Finding (Blocker):** five arms with two people over two weeks yields about 2 to 4 takeovers per arm, which cannot separate the arms. The Slack-hook arm tests stakeholder awareness, a different job. The Entire arm tests Entire's resume and adds setup that the other arms lack. The hypothesis also names no metric. Pickup quality graded by the receiver after reading the handoff will run high; grade against an answer key written before the pickup.

**Proposed sequence (about two weeks, one person can run most of it)**

| Step | Arm or activity | What it isolates | Metrics | Duration |
| --- | --- | --- | --- | --- |
| T1 | Spikes S1 to S3 (section 5) | Whether in-tree storage and committed hooks work in cloud agents and survive GitHub merge modes | Pass/fail per check | 1.5 days |
| T2 | Offline replay benchmark: 8 to 10 historical or week-1 takeover points, frozen at a mid-flight SHA; sealed answer key of 8 to 10 questions (done, decided and why, dropped and why, open, next) written by the original author first; fresh agent per arm: git log only, prompt-written HANDOFF.md, SAW records, full transcript or Entire checkpoint where available; 3 runs per arm | Whether short records beat a plain file and full transcripts for an agent. Also produces a public benchmark | Quiz score (model-graded, author spot-checks 20%); whether the agent retries a dropped approach or contradicts a recorded decision in its first 10 tool calls; tokens to first passing commit | 3 to 4 days |
| T3 | Capture-quality week: v0 snippet plus Stop nudge on every real session; each author lists real decisions and dropped attempts from memory at day end (5 minutes) | Whether agents write good records, and whether commit messages already capture the same | Recall and precision of SAW records vs the day-end list; same for the commit messages and PR text the agent wrote; records per session; items struck at handoff; Stop blocks per edit turn; tokens added; prompt-leak grep on `.saw/` | 5 days, overlaps T2 |
| T4 | Live takeovers, two arms only, alternating: HANDOFF.md template vs SAW records plus staleness check | Human pickup | Receiver gap records; questions answered by records that git could not answer; diary (round 1 protocol) | Week 2 |
| Entire | One-hour desk comparison: `entire enable`, `session resume` on one branch | Qualitative difference | Written notes | 1 hour |
| T5 | Stakeholder probe (separate, after go): one real non-coder (TA, professor or manager) reads a static page rendered from records, or uses `/why`, for one week | Whether the feed and reader are wanted | "Why" messages to the developer before vs after; 5 questions answered from records vs asking the developer | 1 week |

**Go/no-go, written in advance**

- **GO on the core** only if all hold:
  - SAW arm quiz score at least 25 points (of 100) above git log only and at least 10 points above HANDOFF.md in T2;
  - dropped-approach retries at most half of git log only;
  - SAW records reach at least 70% recall of author-listed decisions and dropped attempts in T3, and commit messages alone are at least 25 points lower;
  - at least 80% of records rated useful (4 or 5 of 5) by their author;
  - capture adds under 5% of session tokens and fewer than 1 Stop block per 3 edit turns;
  - the prompt-leak grep finds nothing;
  - at least 3 live takeovers where records answered something git could not;
  - both people still turning SAW on in week 2.
- **STOP and ship as a convention** (format spec plus instruction snippet plus `entire-saw` alias) if HANDOFF.md is within 10 points of SAW in T2, or record precision is below 70%.
- **NARROW to commit trailers** if commit messages match SAW recall in T3.
- **PIVOT to building on Entire** (link to checkpoints, add only the team layer) if the full-transcript or Entire arm is within 10 points of SAW or beats it.
- **Feed, reader and any hosted index:** not built unless T5 shows fewer "why" messages. They are not part of the core go decision.

---

## 3. Goals vs. Non-Goals

| Goals (v0 / v1) | Non-goals (never) | Deferred (later; schema hook needed now) |
| --- | --- | --- |
| An open record format, published as a short spec | Chat or general messaging | why-blame: hook is in-tree storage with co-located records (already free) |
| Agent-written records on the branch, validated on the receiving side | A forge, editor or agent runner | IntentDiff: mandatory anchors on `decision` and `dropped`; pick one meaning (intent over time vs intended vs actual) and one example output |
| Handoff loaded into the next agent on opening the branch, with "N commits since" and staleness | Hosting or providing coding agents | Stakeholder feed: `summary_plain` field |
| Deterministic handoff draft at session end, richer draft via `/handoff` | Monitoring: activity counts, per-person timelines, durations | Reader: citations by record id; `provenance` field |
| Off-the-record gaps shown without content | Storing or pushing transcripts or prompt text | Directed and partial handoffs: `to` and `scope` fields |
| Works in cloud agents through committed instructions and files | Fine-grained visibility inside a repo | Live presence: never in git |
| Standalone `saw` plus `entire-saw` alias | Ingesting Entire transcripts | Slack and Jira outputs: projections that strip anchors |
| Secret scan and prompt-overlap check before any record is committed | Auto-pushing records | Comments: storage decision D9 |

**Constraints**

- Git is the only system of record for records. Any index is rebuildable from git.
- Permission equals repo read access. Two scopes only: committed and local.
- No field is ever copied from a prompt. FR-025's ban on file paths is restated: paths may appear in records stored in the repo; projections that leave the repo strip anchors to record id plus commit link.
- SAW never uses a Claude subscription OAuth token. Model calls use the user's own agent CLI or an API key.
- Every record carries `schema_version`; nothing is ever dropped silently.
- Round 1's "no LLM work on the server" is amended, not silently reversed: a reader, if built, reads only records, runs on the workspace's own key, cites record ids, and answers "no record" when nothing is citable.

---

## 4. Alternatives Weighed

**Storage**

| Alternative | For | Against | Outcome |
| --- | --- | --- | --- |
| In-tree per-record files | Survives squash; works from cloud; visible on GitHub; no conflicts | PR noise (collapsible); repo growth; permanence | **Chosen (D2)** |
| Single `.saw/log.jsonl` | Simple | Conflicts on every concurrent append | Rejected |
| Git notes | No files in tree | Lost on squash; hidden on GitHub; refspec needed | Rejected |
| Custom refs (Entire's model) | Independent of code history | Not fetched by default; likely blocked in cloud; invisible | Local archive only |
| Orphan branch | Renders on GitHub; independent of history | Likely blocked in cloud; push races | Rejected |
| Commit trailers only | Zero files; travel with commits | Fragile under squash; no mid-flight or dropped records | Fallback and pointer |
| Build on Entire refs | Reuse capture | Requires transcripts; undocumented format | Rejected |

**Capture**

| Alternative | For | Against | Outcome |
| --- | --- | --- | --- |
| Agent writes the file directly from instructions | Works in every agent including cloud; no adapters | No write-time validation | **Chosen as the base (D4)** |
| MCP tool / CLI | Validation and dedupe at write time | Needs binary and committed config | Convenience layer, built only if the linter shows agents keep breaking the format |
| LLM extraction from transcripts | No agent cooperation needed | Reads prompts; settled against in round 1 | Rejected |
| Git only | Zero effort | No "why" or "dropped" | The floor arm |

**Handoff model**

| Alternative | For | Against | Outcome |
| --- | --- | --- | --- |
| Stored handoff record listing record ids; freshness computed at display | Supports drafts, approval, addressee, partial scope | Needs a commit | **Chosen (D5)** |
| Computed only (round 1) | Never stale | Cannot be addressed or approved | Superseded |
| PoC proposed/accepted/declined FSM | Exists | Brittle; claim exclusivity impossible without relay | Delete |

**Reader**

| Alternative | For | Against | Outcome |
| --- | --- | --- | --- |
| Local `saw ask` on the asker's key | No server; permission = their clone | Asker pays; not for non-coders without a clone | **v1 (D8)** |
| GitHub Action on `/why` comment, workspace key in secrets | No server; workspace pays | Whoever can comment can trigger; Actions minutes; prompt injection on public repos | Stage 2 candidate |
| Hosted reader with GitHub OAuth and per-query permission check | Serves non-coders | Brings back a hosted service; about $0.02 to $0.06 per question with retrieval | Only after T5 |

**Feed**

| Alternative | For | Against | Outcome |
| --- | --- | --- | --- |
| Records read in GitHub UI | Free | Not plain language; one repo at a time | v0 |
| Static page rendered by a GitHub Action | No server; can span repos the Action can read | Private Pages needs Enterprise | T5 probe |
| Hosted index via webhooks | Cross-project, plain language | A service to run | After T5 |
| Answer back in the origin (Jira, issue) at merge, author-confirmed | Stakeholder sees answers where they asked | Per-tracker integration | Later idea |

**Product shape**

| Alternative | For | Against | Outcome |
| --- | --- | --- | --- |
| Standalone tool | Independent; "no Entire account" | Must earn distribution | **Chosen** |
| Entire plugin only | Distribution | Ties SAW to Entire's install and transcripts | Alias as `entire-saw` |
| Format spec only | Smallest; strongest open-source artifact | No product | The STOP outcome |

---

## 5. Key Decisions & Staging for Next Steps

### Decisions

| ID | Decision | Severity | Depends on | Settled by | Recommended answer |
| --- | --- | --- | --- | --- | --- |
| D1 | Is SAW a business or an open-source and career project? | Blocker | none | Author | **Settled by author (2026-12-07):** open source, aimed at getting noticed. Lead with an open intent-record standard; SAW is its reference implementation |
| D2 | Storage location | Blocker | S1, S2, S3 | Spikes | In-tree `.saw/records/YYYY/MM/<ulid>.json`, carrying commit as anchor, `linguist-generated` |
| D3 | Curation point | Blocker | D2 | Argument | **Settled by author (2026-12-07):** no per-record approval UI; records become shared when the user commits and pushes; never auto-push; secret scan at write time. Replaces "shared as soon as SAW is on" |
| D4 | The file format is the API | Blocker | D2 | Argument | Yes. Instructions plus JSON Schema must suffice; tools are conveniences; validation on the receiving side |
| D5 | Handoff storage and drafting | Blocker | D3 | S7 | Stored `handoff` record; deterministic draft at SessionEnd; `/handoff` for richer drafts; approval at next touchpoint or push |
| D6 | Opt-in signal for committed hooks | Major | S1, S5 | Spike | `SAW_SESSION=1` env var plus `.saw/config.json` kill switch; hooks exit 0 otherwise |
| D7 | What is hosted | Major | T5 | Test | **Settled by author (2026-12-07):** nothing in v0. Pitch "your code never moves", not "no hosting" |
| D8 | Reader placement | Major | D7 | T5 | Local `saw ask` in v1; Action or hosted only after T5 |
| D9 | Where comments live | Blocker before UI | D7 | Argument | v0: GitHub PR review comments. If hosted later, index-only, marked as not in the repo |
| D10 | Glossary and labels | Blocker before UI copy | none | Author | **Settled by author (2026-12-07):** project, task, take, note, Ask why; handoff and session unchanged. Earlier recommendation: Define workspace = repo; rename "thread" (track or task), "claim" (taking), consider "note" for record, "Ask why" for reader; stop saying "recorded"; "project" is a feed grouping |
| D11 | Entire relationship | Major | T2 | Test | Link by trailer; never ingest transcripts; ship `entire-saw` alias; importer later |
| D12 | Record kinds and required fields | Major | none | Argument | Closed list in 2.3; `alternatives` required for `decision`; `reason` required for `decision` and `dropped`; `request` is a pointer |
| D13 | PoC disposition | Major | D2 | Argument | Archive; new small repo; port the Keep rows in 2.5; retire spec 001 FR-015 in writing |
| D15 | Lead bet and moat | Major | D1 | Author | **Settled by author (2026-12-07):** publish an open intent-record standard (record kinds, fields, git storage, privacy rules) that any agent or tool can write and read without SAW. SAW proves it; adapters read Entire checkpoints and git history |
| D14 | Test design | Blocker | none | Argument | T1 to T5 in 2.7 with the written go/no-go, replacing the five-arm test |

### Follow-ups agreed after round 2 (2026-12-07)

1. **Storage (D2).** Accept one immutable file per record under `.saw/records/`. Spikes S1 and S2 need the author's own Claude Code on the web and Codex cloud accounts; S3 (GitHub merge modes) needs a throwaway GitHub repo. Footprint is handled by yearly compaction, planned before outside teams adopt it.
2. **Handoff drafting (D5).** The handoff is a view over the session's records, not separate prose. Because the Stop-hook nudge makes the agent write records during the session, while it can still act, the SessionEnd draft is assembled from those records into done / decided / dropped / open / next with no model call. `/handoff` adds a richer pass. Only the approval (the user's commit) and an optional directed `to` are stored in the handoff record itself.
3. **Test (D14).** T2 can start now: the proof-of-concept repo already holds 173 commits by two people, so historical takeover points between Amogh and Shrey exist. Each author writes the sealed answer key for their own takeover points before any arm runs.
4. **Transcripts vs records risk.** T2 keeps the full-transcript / Entire arm, and the pivot rule in 2.7 stands. Even if transcripts win for agents, records keep their value for people: stakeholders, reviewers and why-blame cannot use transcripts, and transcripts cannot be shared privately. The standard gets an optional, local-only `transcript_ref` so the same person resuming can use their own transcript without it ever being committed.
5. **Terms (D10), settled by author 2026-12-07.** Workspace → **project** (one repo). Thread → **task** (one line of work, usually one branch). Claim → **take** ("taken by Shrey"). Record → **note**. Reader → **Ask why**. **Handoff** and **session** stay. Older sections of this brief still use the round 2 working terms. The product name stays parked.

### Staging

**Stage 0: spikes (about 4 to 5 days; S1 to S3 in parallel first, they gate D2)**

| Spike | Question | Size | Severity |
| --- | --- | --- | --- |
| S1 Claude Code on the web | Do committed `.claude/settings.json` hooks fire (SessionStart, Stop, does `decision: block` work)? Is `CLAUDE_CODE_REMOTE` set? Can the session push refs other than its branch? Is npm reachable? Does a committed `.mcp.json` server start? | 0.5 day | Blocker |
| S2 Codex cloud and CLI | Does the agent follow `AGENTS.md` to write valid record files with no binary? Network during the agent phase? Any hooks, under what names? Do files appear in the PR? | 0.5 day | Blocker |
| S3 GitHub merge semantics | Squash, rebase-merge and merge commit under each squash-message setting, plus force-push: do record files survive, do trailers survive and still parse, does the introducing-commit fallback resolve, what is the `snippet_hash` hit rate, does `linguist-generated` collapse `.saw/**`? | 0.5 day | Blocker |
| S4 Stop-hook yield | About 15 real sessions: records per session, usefulness rating, block frequency, duplicates, tokens added | 1 to 2 days (part of T3) | Major |
| S5 Windows | Does a committed hook with a no-op fallback run on Windows, which shell, POSIX paths in anchors | 0.5 day | Major |
| S6 Entire coexistence | Hook chaining, trailer coexistence, can one session feed both an Entire and a SAW arm | 0.5 day | Major |
| S7 Deterministic handoff draft | Is a template from records plus `git log` readable enough to approve? | 0.5 day | Major |

**Stage 1: v0 wedge, built alongside T2 and T3**

- Build: the record format spec and JSON Schema; the `AGENTS.md` / `CLAUDE.md` snippet; Stop-nudge and SessionStart hooks in committed config; `saw check` linter (schema, secret scan, smuggling check, prompt-overlap check) as pre-commit and CI; deterministic SessionEnd draft; `/handoff`; installable as `saw` and `entire-saw`. Roughly 50 to 100 lines plus the spec for the minimal version, more for the linter.
- Delete: everything marked Delete in 2.5 (by archiving the PoC).
- Acceptance: a cloud agent with only committed files writes a valid record that survives squash-merge; the next agent loads the handoff with correct "N commits since"; N-1 schema records render.
- Gate: the go/no-go in 2.7.

**Stage 2: after GO**

- why-blame (`saw why file:line`, about 20 lines given co-located records); directed and partial handoffs; local `saw ask`; Entire importer; compaction; refs-only mode for teams that refuse `.saw/`.
- T5 stakeholder probe. If it passes: static feed page via Action, then possibly a hosted, rebuildable index with membership, comments and a reader on the workspace key.
- IntentDiff as a separate research track (the author's CS final project), after its meaning is fixed.

### Open risks

1. **Cloud feasibility is unverified** (Blocker). If committed hooks do not run in cloud agents, cloud capture is instruction-only with lower coverage.
2. **Agent pickup may not need short records** (Blocker for that pitch). If transcripts win in T2, SAW is a human-facing product.
3. **Commit messages may already be enough** (Major). T3 measures this on the same data.
4. **Permanence of leaks** (Major). Secret scanning and staging reduce it; nothing removes it after push.
5. **Agent-written reasons are reconstructions** (Major). Provenance labels and receiver-side checks reduce false authority; they do not remove it.
6. **Non-coder access conflicts with "stays on GitHub"** (Major). Repo read is the permission boundary.
7. **Monitoring creep** (Major). Every new object must pass the "data that does not exist cannot be misused" check.
8. **Writer-pays, reader-benefits decay** (Major). Watch week-2 opt-in.
9. **Repo growth and team rejection of `.saw/`** (Major for adoption beyond the author's team).
10. **Entire format churn** (Nit while SAW only links by trailer).

### Glossary (working definitions until D10 is settled)

| Term | Working meaning |
| --- | --- |
| Workspace | One git repo; the record and permission boundary |
| Thread | One line of work, usually one branch; stable id; to be renamed |
| Session | From SAW on to SAW off in one agent run on one thread |
| Record | One short, typed, attributed note written by the agent or a person, stored as a file in the repo |
| Claim | Ownership of a thread ("taking"), not an assertion |
| Handoff | A record listing done / decided / dropped / open / next, checked against the branch when loaded |
| Checked against the branch | Each item shown as current, changed since, or can't verify; not tests or CI |
| Feed | A filtered list of outcome records across subscribed projects |
| Reader | A Q&A assistant that answers "why" only from records, with citations |
| Gap | A content-free marker that SAW was off the record |
| PoC | The existing prototype at `C:/Users/amogh/projects/shared-agent-workspace`: a relay server, a local daemon, Claude Code hooks, an MCP server and a web page |
| Relay / daemon | The PoC's server and its local background process; both deleted under this definition |
| Intent control | Tagline: Git is version control; SAW is the why-log beside it |
