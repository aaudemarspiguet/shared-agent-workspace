# SAW spikes: results

* **Date:** 2026-12-07
* **Run by:** Claude, for Amogh Paruvelli
* **Throwaway repo:** `aaudemarspiguet/saw-spike-merge` (private). Safe to delete when done.

## S3: notes through GitHub merge modes (run, passed)

Setup: three branches, each with a code change and a note file `.saw/records/2026/12/<id>.json` in the same commit, a `Saw-Note: <id>` trailer, and a second commit. All three branches were rewritten and force-pushed before merging. PR #1 merged by squash, #2 by rebase, #3 by merge commit. Repo squash setting: title "commit or PR title", message "commit messages" (GitHub's default).

| Check | Squash | Rebase | Merge commit |
| --- | --- | --- | --- |
| Note file lands on main | Yes | Yes | Yes |
| `git blame` code line → commit → note file in that commit (why-blame by co-location) | Yes (squash commit holds both) | Yes | Yes |
| Introducing-commit fallback (`git log --diff-filter=A -- <note>`) | Resolves to squash commit | Resolves | Resolves |
| `Saw-Note` trailer still parses as a trailer | **No.** The line survives in the body but mid-message, so git does not parse it | Yes | Yes |
| Survives force-push before merge | Yes | Yes | Yes |

Conclusions:
- In-tree note files are confirmed as the primary store. Co-location makes why-blame work in every merge mode with no index.
- Trailers are a pointer only, as the brief said. With other squash settings (PR title only, or PR body) the trailer text is lost entirely.
- Not checked: whether `.gitattributes` `linguist-generated` collapses `.saw/**` in the PR diff view. Visible only in GitHub's web UI.

## S1: Claude Code on the web (answered from official docs; not yet run)

From code.claude.com docs (claude-code-on-the-web, cloud-environments, settings), read 2026-12-07:
- Committed `.claude/settings.json` hooks **do run** in cloud sessions with **one repository outside a project's threads**. They do **not** run in sessions with several repositories, or in cloud threads inside a Claude project. User-level `~/.claude/settings.json` never reaches the cloud.
- `CLAUDE_CODE_REMOTE=true` is set in cloud sessions, and the session can read its own id from `CLAUDE_CODE_REMOTE_SESSION_ID`.
- Default network is "Limited": package registries including `registry.npmjs.org` are reachable, so `npx` can install a SAW CLI.
- Pushes go through a GitHub proxy that **rejects branch deletions and pushes of anything other than a branch**. So in-tree files work; custom refs such as `refs/saw/archive/*` cannot be pushed from the cloud.
- `gh pr` and other GraphQL calls are blocked; REST via `gh api` works.
- `claude --teleport` pulls a cloud session into the terminal (one way only).

Still to confirm by a real run: that the SessionStart text reaches the model and that a Stop `decision: block` works in the cloud. Branch `cloud-spike` in the throwaway repo is ready for this.

## S2: Codex (local run passed; cloud not yet run)

`codex exec -s workspace-write` (codex-cli 0.171.0) in a scratch repo with only `AGENTS.md` instructions and no SAW binary: Codex wrote a valid note file with all required fields, unprompted beyond "follow AGENTS.md".

Observed quality issue: the note recorded a trivial decision (lowercase "goodbye" to match `greet`). This confirms the noise risk; the schema and instructions must screen out decisions a reader would re-derive from the diff.

Codex hooks need a trust step (`--dangerously-bypass-hook-trust` exists); not tested.

## S5: Windows (partial)

A committed `SessionStart` hook (`node .saw/hooks/start.js`) ran on Windows under Claude Code 2.1.326, through Git Bash (`C:\Program Files\Git\bin\bash.exe`). The Stop hook was not reached because the local Claude Code login had expired. Re-run after `claude auth login`.

## S8: can cloud agents reach a hosted SAW server? (run, answered)

Needed because of decision A5 (notes are hosted, not in the repo). Read 2026-12-07.

**Claude Code on the web** ([cloud environments](https://code.claude.com/docs/en/cloud-environments)):
- Network access is set per environment: None, Limited or Full. Limited (the default) allows package registries, GitHub and cloud SDKs, plus any domains you add under Allowed domains.
- A host not on the list fails with HTTP 403 and `x-deny-reason: host_not_allowed`.
- There is no organisation-wide allowlist; each person's environment has its own list. An Owner can make one shared environment.
- **MCP connectors are routed through Anthropic's servers, so they work without adding their host to Allowed domains.** A SAW connector would reach SAW under the default setting.

**Codex cloud** ([internet access](https://developers.openai.com/codex/cloud/internet-access), [environments](https://developers.openai.com/codex/cloud/environments)):
- Legacy Codex Cloud: agent internet is Off by default. Setup scripts have internet; the agent phase does not. It can be turned On with a domain allowlist and allowed HTTP methods. **Secrets are removed before the agent phase starts**, so a SAW token set as a secret would not reach the agent.
- Current Codex Cloud: settings for all public internet, package manager domains, and extra allowed domains, plus "network secrets" for allowed HTTPS services.
- Enterprise Agent Security cannot override the environment's internet setting.

**So:** "no network" means blocked by default, not impossible. Hosted notes work in the cloud if each person allows SAW's domain (or, in Claude Code, uses a SAW connector). A session nobody configured cannot reach SAW.

**Real run, ready on `cloud-spike`:** `.saw/hooks/net.js` tries npm and GitHub (controls) and httpbin.org (stand-in for a SAW server) and logs results to `.saw/netlog.txt`. The SessionStart hook runs it (phase=hook) and `AGENTS.md` / `CLAUDE.md` ask the agent to run it (phase=agent). Locally all three return 200.

| Run | Expected if docs are right |
| --- | --- |
| Claude Code web, default Limited | npm 200, GitHub 200, httpbin 403 `host_not_allowed` |
| Claude Code web, Limited plus `httpbin.org` allowed | all 200 |
| Codex cloud, default | agent phase: all fail |
| Codex cloud, `httpbin.org` allowed | httpbin 200 |
| Either, with `SAW_TOKEN` set as a secret | `token_set=yes` in the agent phase? (Legacy Codex docs say no) |

**Results so far**

*Run 2: Claude Code on the web, Limited plus `httpbin.org`, `SAW_TOKEN` as an environment variable* (2026-12-07, commits `05854d7`, `d753fc6`, PR #4 in the spike repo):

| Phase | npm | GitHub API | httpbin (SAW stand-in) | `SAW_TOKEN` |
| --- | --- | --- | --- | --- |
| SessionStart hook | 200 | 403, no `x-deny-reason` | 200 | set |
| Agent | 200 | 200 | 200 | set |

- An allowed domain is reachable from both the hook and the agent, including a POST. A hosted SAW server works here once its domain is allowed.
- An environment variable reaches both the hook and the agent, so a SAW token can be passed this way. (Network secrets not tested.)
- The hook-time GitHub 403 has no `x-deny-reason`, so it is not the allowlist. Likely GitHub's limit on unauthenticated requests from a shared address. Not relevant to SAW.
- S1 confirmed: `CLAUDE_CODE_REMOTE=true`, the committed SessionStart hook ran and its text reached the agent (it followed the fake handoff), and the committed Stop hook ran twice with `stop_hook_active=false`.
- The agent wrote a valid note from `CLAUDE.md` alone. Note quality: the decision is trivial again ("keep the existing function"), the same noise seen in S2.
- **Side finding that supports A5:** the Stop hook appends to a tracked file (`.saw/hooklog.txt`), and Claude Code on the web flags uncommitted changes at the end of each turn, so the agent made an extra commit just for the log, and the loop would repeat every turn. Anything SAW writes into the working tree during a session causes this. Hosted notes avoid it; any local state must live outside the tree or in an ignored path.

*Run 1: Claude Code on the web, Limited with no extra domains, no `SAW_TOKEN`* (first attempt blocked by the permission-check outage; retry pushed into PR #4):

| Phase | npm | GitHub API | httpbin (SAW stand-in) | `SAW_TOKEN` |
| --- | --- | --- | --- | --- |
| SessionStart hook (3 starts) | 200 | 403, no `x-deny-reason` | `ENOTFOUND` | not set |
| Agent | 200 | 200 | `ENOTFOUND` | not set |

- An unlisted domain is blocked, as the docs say, but **not the way the docs describe**: the name doesn't resolve at all (`ENOTFOUND`), instead of an HTTP 403 with `x-deny-reason: host_not_allowed`. SAW's client must treat a DNS failure on its own domain in a cloud session (`CLAUDE_CODE_REMOTE=true`) as "SAW is not in Allowed domains" and say so in the pickup, with the domain to add.
- Blocked equally in the hook and the agent, so no phase gets around it.
- The SessionStart hook ran three times in one session (07:36, 07:45, 07:59): resuming a cloud session after the outage re-ran it. Pickup must be safe to run repeatedly (no duplicate `session_start` notes, or dedupe them).
- Two sessions given the same task each wrote a note for the same trivial decision, so the repo now has two near-duplicate notes. Dedupe across sessions on the same task is needed, not only within one session.

**Conclusion for Claude Code on the web:** a hosted SAW server is unreachable by default and reachable once its domain is allowed; an environment variable carries a token. Each person has to add SAW's domain to each environment once (no org-wide allowlist), unless SAW is reached through an MCP connector (routed through Anthropic; untested).

*Run 3: Codex cloud, default internet settings (public internet off, package manager domains on, no extra domains), `SAW_TOKEN` as an environment variable* (2026-12-07, branch `codex-default-run`, commits `4dda0fc`, `dda56b3`):

| Client | npm | GitHub API | httpbin (SAW stand-in) | `SAW_TOKEN` |
| --- | --- | --- | --- | --- |
| Node built-in `https` (two runs) | `EAI_AGAIN` | `EAI_AGAIN` | `EAI_AGAIN` | set |
| `curl` | 200 | 200 | blocked (exit 56, proxy refused) | set |

- **All traffic must go through a proxy.** `HTTPS_PROXY`, `HTTP_PROXY` and `NO_PROXY` are set. `curl` reads them; Node's built-in `https` does not, so it tries direct DNS and fails with `EAI_AGAIN` even for allowed hosts. SAW's client must honor the proxy variables (for example through `undici`'s `EnvHttpProxyAgent`, or the `NODE_USE_ENV_PROXY=1` setting in recent Node versions; check the minimum version before relying on it), or it fails on Codex even after SAW's domain is allowed.
- The proxy blocks an unlisted domain at connect time (`curl` exit 56), a third failure shape after Claude Code's `ENOTFOUND` and the documented 403. SAW's client should treat any connection failure to its own domain in a cloud session as "SAW's domain is not allowed" and name the setting.
- An environment variable reaches the agent (`token_set=yes`), so a SAW token can be passed this way. Codex's separate "HTTP secrets" were not tested.
- Only the agent phase ran: the repo's SessionStart hook is a Claude Code hook, and Codex did not run it. The log also shows `codex=` empty, so the variable the spike checked is not how Codex marks its sessions.
- The task started from a snapshot of `main` taken when the environment was set up, so it did not have the newer spike files until told to `git pull`. A SAW install committed after an environment's setup may not be in that environment's tasks.
- Codex's commit was rejected for a private email and it amended the author to a Codex no-reply address on its own.

*Run 4: Codex cloud, `httpbin.org` in Additional allowed domains, `SAW_TOKEN` as an environment variable* (2026-12-07, branch `codex-httpbin-run`, commit `78ff059`):

| Client | npm | GitHub API | httpbin (SAW stand-in) | `SAW_TOKEN` |
| --- | --- | --- | --- | --- |
| Node built-in `https` | `EAI_AGAIN` | `EAI_AGAIN` | `EAI_AGAIN` | set |
| `curl` | 200 | 200 | **200** (POST) | set |

- An allowed domain is reachable through the proxy, including a POST. A hosted SAW server works on Codex once its domain is allowed **and** the client uses the proxy.
- Note quality: a trivial decision again ("Keep the existing farewell function"), the fourth time across S2 and S8.

**Conclusion for Codex cloud:** blocked by default; reachable once SAW's domain is added to Additional allowed domains; reachable only through the `HTTPS_PROXY` the sandbox sets, which Node's built-in `https` ignores. An environment variable carries a token to the agent. Codex does not run Claude Code's committed SessionStart hook, so pickup on Codex needs another route (`AGENTS.md` telling the agent to run a `saw` command, or a Codex hook, not tested).

*Run 5: does Codex cloud load a repo's MCP server?* (2026-12-07, environment `spike-codex-mcp` created after commit `842fe88`, branch `codex-mcp-run-2`, commit `ec1e68d`). The repo has a zero-dependency stdio MCP server (`.saw/mcp/server.js`, one tool `saw_note`) registered in `.codex/config.toml` (and `.mcp.json` for Claude Code). The server appends to `.saw/mcplog.txt` the moment it starts.

- **Not loaded.** The task started at `842fe88`, so the config was there, but the agent listed only Codex's own MCP servers (`codex_apps`, `cua_repl`), not `saw`, and `.saw/mcplog.txt` was never created, so nothing launched the server. It wrote the note as a file instead.
- Codex's docs say project `.codex/config.toml` is read only "for projects you trust", and say nothing about cloud tasks. Either cloud tasks skip project config, or the repo isn't trusted there and there is no setting for it. In both cases a committed MCP tool doesn't reach Codex cloud agents today.
- The environment's setup agent did run the server by hand over stdio to check it. That shows the code runs in the sandbox, not that Codex loads it.
- A first attempt (`codex-mcp-run`) is void: that environment's snapshot was taken before the config was committed. **A Codex environment's snapshot is fixed at setup time**; tasks don't see newer commits until they `git pull`, and there is no refresh button in the settings. A `saw init` committed after setup won't reach existing environments' tasks at start.
- Network as in Run 4: `curl` 200 to httpbin through the proxy, Node built-in `https` `EAI_AGAIN`. (The setup agent saw a 403 from the proxy for httpbin before the domain was added, the documented shape.)

Not yet run: the same tool in Claude Code on the web through the committed `.mcp.json`.

**S8 overall:** hosted notes (A5) work in both cloud agents, with three requirements on SAW: (1) each person adds SAW's domain to each cloud environment once; (2) the client honors proxy variables; (3) the client recognizes the three blocked shapes (`ENOTFOUND`, proxy connect failure, 403 `host_not_allowed`) and tells the user which domain to add, instead of reporting "no notes".

Not covered: whether a SAW MCP connector works in Claude Code web without an allowlist entry. That needs a test connector, which needs a server.

## Found along the way

- A user-level Claude Code `SessionEnd` hook posts to `http://127.0.0.1:8766/hooks/event` and fails when nothing is listening. It looks like a leftover from the SAW proof of concept (or another local tool). It fires in every session on this machine.
- Entire's CLI is not installed; the `entire` on PATH printed `github.com`, so it is some other program.

## Remaining

| Spike | Needs | Status |
| --- | --- | --- |
| S1 real run | — | Done in S8 Run 2: hooks run, SessionStart text reaches the agent. Stop `decision: block` not exercised |
| S2 cloud run | — | Done in S8 Runs 3–4: Codex writes notes from `AGENTS.md`; Claude Code hooks don't run there |
| S5 Stop hook on Windows | `claude auth login` on this machine | Blocked on login |
| S6 Entire coexistence | Installing Entire's CLI | Not started |
| S7 handoff draft readability | Sample notes | Not started |
| S8 cloud network reach | — | Done (Runs 1–4). Open: a SAW MCP connector in Claude Code web without an allowlist entry; Codex HTTP secrets |


## Follow-ups after the review resolution (2026-12-07)

The historical results above are preserved. Their general conclusions are limited to the tested surfaces/tasks; earlier “confirmed primary store” language does not override the subsequent A5 hosted-store decision.

- **S5 follow-up, local Windows fixture passed:** Claude Code 2.1.337 ran SessionStart and reproduced its synthetic marker. A Stop hook requested one continuation with `stop_hook_active=false`; the second callback saw true and allowed completion. This supersedes the earlier local-login blocker for that fixture, not the cloud/desktop GUI or complete SAW integration gates.
- **S9, App-only access:** documented installation-token feasibility and live connector checks; exact SAW minimal-scope token proof still unrun. The author selected App-only checks and team-only public-repo notes. [App-access evidence](app-only-access-spike.md).
- **S10, unsupported-claim checks:** disposable Git status cases; exact existing-validator cases; representative Kysely/SQLite/embedded-PostgreSQL export/import and dialect counterexamples; current online documentation. [Results and limits](stage1-claim-spikes.md).
- S1 branch-only proxy push is documented but was not exercised here. S8's tracked-log warning is not proof that ignored state behaves identically. Current Codex documentation describes repository refresh/republishing, so the old setup-snapshot incident is not a universal current rule.
- Cloud network secrets use host-specific mechanisms: Claude header insertion versus Codex placeholder substitution. A configured network secret may also allow its destination. Direct environment-token delivery was observed in S8; live secret-proxy delivery with the real SAW CLI remains a gate.
- T2/T3/T4, Entire coexistence, plugin release probes, handoff readability and organization/SSO authorization cases are not marked passed by this follow-up.
