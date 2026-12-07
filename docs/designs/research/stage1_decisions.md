# Stage 1 architecture decisions (author choices, before drafting)

| # | Question | Author's choice | Date |
| --- | --- | --- | --- |
| A1 | Where the Stage 1 code lives | Strip the proof-of-concept repo (`aaudemarspiguet/shared-agent-workspace`) in place: delete relay, daemon and web page on a branch; keep the repo, issues and CI. Close the 71 stale task tickets first | 2026-12-07 |
| A2 | How `saw` is installed | A marketplace install plus a CLI: a Claude Code plugin (and a Codex plugin) from SAW's marketplace for each developer, carrying the hooks, the `/handoff` skill and any MCP tool; plus an npm CLI (`npx @saw/cli init`) that commits portable hook scripts, the skill and the `AGENTS.md` / `CLAUDE.md` snippet into the repo. The committed copy is required because Claude Code cloud sessions do not install marketplaces declared in a repo; they only load what is committed (`.claude/settings.json` hooks, `.claude/skills/`, `.mcp.json`) | 2026-12-07 |
| — | Where implementation happens | In a git worktree of `shared-agent-workspace`, after the design is approved (the drafting workflow does not change production code) | 2026-12-07 |
| A3 | How agents write notes | **Superseded by A5.** Was: plain files only: the agent writes `.saw/records/YYYY/MM/<id>.json` itself, following the instruction snippet and the JSON Schema. `saw check` validates before commit and in CI. No MCP note tool in Stage 1. Reason: build the smaller thing first; the note file is identical either way, so a tool can be added later. Revisit if the one-week note-quality test shows junk notes are common | 2026-12-07 |
| A5 | Where notes live | **Hosted only, not in the repo or on the device.** Notes are served by SAW to the agent when it needs context for a decision. How the agent writes and fetches them (tool call, hook, CLI, API) is still open. SAW's own surface shows notes across projects. Reverses brief D2 (in-tree files) and D7 (nothing hosted in v0), and replaces A3 (plain files): writes now go through SAW, not a file. Reason: notes should not pile up locally, and the cross-project view needs a server anyway. Open consequences listed below | 2026-12-07 |
| A4 | Standalone? | Settled by earlier decisions: its own open-source package (npm CLI plus optional plugin), works without Entire. "No separate app in Stage 1" is replaced by A6 | 2026-12-07 |
| A6 | Surfaces in Stage 1 | **CLI plus a small read-only web view.** The web view sits on the A5 server: sign in, your projects, each task's notes and latest handoff. No feed across people, no Ask why, no comments; those still wait for the stakeholder test (T5). Reason: hosting already needs a server and a login page, and the author wants to see notes across projects | 2026-12-07 |

| A7 | When a note becomes visible | **Right away.** Teammates see a note as soon as the agent writes it. Replaces brief D3 ("shared when you commit and push"). Consequences: the secret and prompt-text check must run before upload, not at commit; the author can delete or edit their own notes after the fact; notes from branches that are later abandoned stay visible unless deleted | 2026-12-07 |

| A8 | Open source and hosting model | **Open core with a hosted option.** The core is open source and self-hostable; some features are closed and offered only in the paid hosted version (the GitLab model). Which features are closed is decided later. Constraint from D15: the note format and everything an agent or person needs to write, store, serve and read notes stays open, so the standard never depends on SAW's service. Billing is not in Stage 1: the Stage 1 hosted instance is for the author's team and testers. Amends D1 (open source, get noticed): adds a paid path without changing the open-standard bet | 2026-12-07 |
| A9 | License of the open core | **MIT or Apache 2.0** (which of the two is picked at repo setup; Apache adds an explicit patent grant). Reason: most adoption and least argument about whether it is really open, matching Entire's MIT CLI. Accepted cost: anyone may host the core commercially; the closed open-core features stay the author's | 2026-12-07 |
| A10 (TP1) | How agents write and fetch notes | **The `saw` CLI only.** `saw note --json` checked against the schema; `saw notes` to read. No local MCP tool in Stage 1. A remote MCP connector later. Reason: one write path and one sign-in, works in every agent with a shell; Codex cloud does not load a repo's MCP server (S8 Run 5), so a local tool would reach Claude Code only | 2026-12-07 |
| A11 (TP2) | Server storage | **New small service on SQLite.** Not grown from the PoC relay (consistent with A1). One instance, streamed backups, a query layer that also supports Postgres | 2026-12-07 |
| A12 (TP3) | Sessions that can't reach SAW | **Local outbox** in the user's config folder, sent on the next successful call, idempotent by note id, expires after 14 days. Amends A5: notes may sit on the device until delivered. Lost in cloud sandboxes that end first | 2026-12-07 |
| A13 (TP4) | Linking notes to code after merges; git hosts | **GitHub with fallbacks.** Provider-neutral merge-link record; sources: GitHub App webhook, CLI detection after `git pull`, scheduled catch-up job. Other hosts later behind the same interface. Hosted Stage 1 supports GitHub repos only | 2026-12-07 |
| A14 (TP5) | Sign-in and agent credentials | **GitHub sign-in via the SAW GitHub App; the person's own token for agents everywhere.** Local: `saw login` (device flow) into the keychain. Cloud: stored as a network secret (Claude Code) or HTTP secret (Codex), env var as fallback. Revocable in the web view | 2026-12-07 |
| A15 (TP6) | `saw why` | **Agents in Stage 1, people later.** `saw notes --file path:line` (blame → commit → notes, JSON) for agents now; the human `saw why` and its web page in Stage 2 | 2026-12-07 |
| A16 | Note kinds in v1 | **Core set:** `decision`, `dropped`, `done`, `question`, `next_step`, `take`, `release`, `handoff`, `session_start`, `session_end`. `request` is an optional pointer field on any note; `gap` is computed by the server; `summary_plain` waits for a feed. Amends brief D12 | 2026-12-07 |
| A17 | How SAW is switched on | **Signing in is the opt-in.** No token: hooks do nothing but a one-time notice. Token: on in every session of SAW repos. `saw off` / `SAW_OFF=1` per session; `enabled: false` in `.saw/config.json` per repo. Replaces brief D6 | 2026-12-07 |
| A18 | Comments and reviewers | **The GitHub App keeps one summary comment per PR** (decisions, dropped attempts, latest handoff, links to the web view), edited in place. Replies stay in the PR thread. Repo admins can turn it off per project. Needs PR write permission, no contents access. Replaces brief D9 | 2026-12-07 |
| A19 | Entire | **Trailer link plus `entire-saw` alias**, as brief D11. The CLI stores Entire's checkpoint id on notes for that commit; never reads transcripts. Reverted if spike S6 shows they don't coexist | 2026-12-07 |

## Noted for later (not Stage 1 decisions)

- **Desktop app** (author, 2026-12-07). After the web view, possibly wrap it as a desktop app (Tauri or Electron) if it earns its keep: notifications when a handoff lands, an "Open in Claude Code" button that starts the local agent on the right branch, a menu-bar entry. Cheap if the web view comes first, since the wrapper reuses it. Shape idea (author): a small floating companion docked beside Claude Code or the editor, showing the current task's handoff and recent decisions, alongside the full window (the full window stays for browsing projects; the companion is what makes SAW feel paired with coding).

- **Antigravity** (author, 2026-12-07). Test whether SAW's hooks, CLI and an MCP tool work in Google Antigravity, after Claude Code and Codex.

- **Decision lineage** (author, 2026-12-07). People revise decisions, so a later note on the same lines is often a revision, not junk. Show a decision's history: every note whose anchors resolve to the same lines, oldest first. Two links: `supersedes` (explicit, written by the agent: "this replaces that") and "touches the same code" (computed when reading, via `git blame`; shown as related, never as replaced, because two separate decisions can touch the same lines). Works with plain files: before writing a decision, the agent runs `saw why file:line` and sets `supersedes` if it is revising one. A SAW tool could do that lookup automatically later. Close to IntentDiff ("intent over time").

## Open consequences of A5 (to settle before the Technical Plan)

- **No network.** Answered by spike S8 (`spikes.md`): both Claude Code on the web and Codex cloud block SAW's domain by default and reach it once each person adds it to the environment's allowed domains. Codex routes everything through a proxy that Node's built-in `https` ignores, so SAW's client must honor `HTTPS_PROXY`. An environment variable carries the token in both. A session nobody configured still cannot reach SAW, so the client must say which domain to add.
- **Logins in sandboxes.** Every agent needs a SAW token. Cloud sandboxes need it as a secret.
- **Linking notes to code.** Co-location in the same commit is gone, so `git blame` → note needs a server lookup by commit. Squash merges create new commits, so the server must learn the final commit (for example from a GitHub App webhook on merge).
- **When a note is shared.** D3 said "when you commit and push". With a server, a note is uploaded the moment it is written. Needs a rule: shared immediately, or held private until its branch is pushed.
- **Open standard (D15).** The format can still be open, but reading notes now needs SAW's server. To keep the open-source story, the server likely has to be open source and self-hostable.
- **Gains:** no repo clutter; notes can be deleted after a leak (they never enter git history); cross-project search; the agent can query notes mid-task instead of only at session start.
- **Stage 1 scope grows:** a server, accounts, auth and repo access move into Stage 1.


## Approved resolution amendments (2026-12-07)

The original A1–A19 rows above are preserved as the historical author record. The following author-approved amendments govern where they qualify earlier wording. Reviewer proposals are not author decisions until accepted in the walkthrough.

| # | Question | Author's approved choice | Date |
| --- | --- | --- | --- |
| A20 | What Stage 1 can promise about private prompt prose | Preserve no transcript/prompt ingestion and the instruction against copying prompts. Enforce schema, caps, code-paste and supported secret checks before upload/outbox; acknowledge ordinary private prose may pass. Audit the pilot and stop on a detected leak. Amends A7/G6's universal prompt-detection promise. | 2026-12-07 |
| A21 | Shared history, timing and expiration | Keep attributed start/end history shared with authorized teammates for debugging and visibility. Timing is exposed but is not reliable evidence of effort/productivity; no scores/rankings/duration dashboard. Defer automatic history expiration and retention settings until after the pilot. Keep author edit/delete, 14-day unsent outbox expiry and 7-day backup retention as separate policies. Preserves A7/A16 sharing; rejects the resolver's original owner-only/14-day lifecycle proposal. | 2026-12-07 |
| A22 | Note authority and read access | Notes are untrusted evidence, never instructions or new permissions. Use proper serialization, provenance, bounded SAW reads and host-enforced tool/network/filesystem permissions. Tags are framing, not an enforcement boundary; SAW still does not block coding-agent tools. Test malicious notes with dummy secrets and benign controls. | 2026-12-07 |
| A23 | Credentials for subsequent GitHub access checks | Prefer App installation credentials; verify GitHub identity once and discard temporary personal access/refresh material. Keep own-user revocable SAW tokens. Require a clean minimal-permission SAW App test before relying on the route; opaque connector probes are insufficient. Clarifies A14/TP5. | 2026-12-07 |
| A24 | Notes on public repositories | Stage 1 notes and session history are team-only. Actual repository ownership/collaborator/team membership is required; generic public-code read permission is insufficient. | 2026-12-07 |
| A25 | PR comments on public repositories | Post only a generic authenticated SAW link on public PRs, with no note-derived text or timing/author/count metadata. Private PRs retain the full A18 summary. Reconcile when visibility changes. Explicitly qualifies A18 to preserve A24. | 2026-12-07 |

## Approved additional decision after re-audit (2026-12-07)

| # | Question | Author's approved choice | Date |
| --- | --- | --- | --- |
| A26 | What source-note changes mean for current handoffs | **Approved:** source-linked handoffs with deleted or superseded covered revisions have their current stored prose cleared, stop contributing to pickup/PR projection, and expose only an invalidated metadata stub until repaired/replaced from current sources. Another teammate’s authorship does not exempt that controlled copy. Do not fabricate reviewed prose or promise retraction of unrelated/manual/external copies; existing backup retention remains. | 2026-12-07 |

## Tabled for the next EGM brainstorm

The [next-brainstorm notes](next-brainstorm.md) preserve the author's platform, migration, current IntentDiff and desktop-companion ideas. They do not expand Stage 1. Also research a later privacy/shareability classifier: possible JEV assistance, Entire's current approach, PII libraries/APIs and in-house versus external services. No classifier, transcript ingestion or expletive filter is introduced into Stage 1 by this note.

## Evidence calibration

Original reasons such as “most adoption,” a cheap desktop wrapper or universal cloud behavior are historical author rationale, not measured outcomes. The [follow-up claim checks](stage1-claim-spikes.md) qualify those claims without changing A9's license options or the selected Stage 1 components. The author's useful-note hypotheses remain subject to T2/T3/T4.

## Milestone 0 license selection

On 2026-12-07 the author selected **Apache 2.0** from A9's two approved options. The root LICENSE is the official Apache License, Version 2.0 text. Historical A9 rationale is preserved.
