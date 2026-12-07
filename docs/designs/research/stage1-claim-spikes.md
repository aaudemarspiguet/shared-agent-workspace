# Stage 1 claim checks and follow-up spikes

Date: 2026-12-07. This records measured results separately from documentation and unrun checks. All runtime inputs were synthetic. No application implementation or dependency manifest was changed.

## Findings

| Claim | Evidence obtained | Conclusion |
| --- | --- | --- |
| Any SAW write in the working tree causes end-of-turn dirty warnings | Disposable Git repository: ignored/untracked file left status clean; ordinary untracked file appeared; a tracked file remained visible despite an ignore rule; external state did not change status | The universal claim is false at the Git level. Historical S8 observed tracked-log warnings in Claude cloud. Cloud UI behavior for ignored/external state is still untested. |
| The existing checker recognizes copied private prompts | Ran the exact `messages.ts` logic with only TypeScript types erased: synthetic private prose and benign prose both passed; unified diff, long code fence and encoded-run controls were detected | Confirms the author's accepted narrower privacy promise. This checker detects code-shaped payloads, not arbitrary personal prose. |
| Kysely makes migration to Postgres cheap | Kysely 0.29.9 compiled the same representative text/integer queries for SQLite 3.51.3 and PGlite 0.6.2, an embedded PostgreSQL 19.0 engine. Exported/imported 1,000 synthetic notes with exact field parity; both engines enforced foreign keys, uniqueness, revision conditions and the same 50-row cursor selection | Feasibility for this subset is supported. This is not a production migration, hosted Postgres test, concurrency test or engineering-cost estimate. |
| A dialect makes every migration portable | Real PostgreSQL execution rejected Kysely-generated SQLite `blob` (42704) and `auto_increment` (42601) examples | Use client-minted text IDs and portable text/integer storage for the selected design. Dialect-specific migrations, driver types, data transfer, backup and cutover still require work. |
| Windows Stop-hook behavior is blocked on an expired login | Two bounded real Claude Code 2.1.337 Windows print-mode runs, project-only settings, no tools/MCP, no session persistence. In the evidence-complete run, SessionStart supplied a marker reproduced by the model; Stop saw false, requested one continuation; the second Stop saw true and permitted completion | S5's earlier login blocker is superseded for this local CLI fixture. It does not prove cloud behavior, desktop GUI behavior, SAW line thresholds or production hook packaging. |
| Cloud git proxy rejects non-branch refs | Current official Claude cloud-environment documentation explicitly restricts pushes to branches | Documented, not live-tested here. A normal local Git push would not exercise Anthropic's proxy. |
| Proxy credentials are delivered identically by both hosts | Current official Claude docs describe adding headers after VM egress. Current Codex docs describe HTTPS placeholder substitution on port 443 | Both can keep the real credential outside the sandbox, but the client must support separate delivery modes. No real SAW endpoint/host-secret end-to-end test ran. |
| A cloud task never sees refreshed repository content | Current Codex documentation describes background repository refresh and environment republishing | Keep S8's snapshot incident as historical evidence; do not generalize it to all current cloud tasks. Verify a new task actually contains the installed integration. |
| A permissive license yields the most SAW adoption | Reviewed OSI MIT and Apache license sources; they establish licensing permissions, not a causal adoption result for SAW | Retain the author's MIT-or-Apache choice and record adoption as its rationale/hypothesis. No user study or controlled adoption trial ran. |
| All agents write trivial notes | Historical S2 and the note-quality portions of S8 are toy tasks, not a representative quality benchmark | Record the observed examples and retain T2/T3 as the actual usefulness tests. No new adoption/quality score is inferred. |

## Reproduction and evidence

- [Local experiment script](claim-spikes/run-local-spikes.mjs): exact validator import; disposable Git fixture; representative Kysely/SQLite/PostgreSQL execution. Pinned dependencies live only in the temporary spike directory, with lifecycle scripts disabled at install.
- [Windows hook experiment](claim-spikes/run-windows-hooks.py): synthetic marker and one Stop continuation, $0.20 per-run cap. Actual reported costs: $0.016796 for the first run and $0.0108538 for the evidence-complete repeat. The second run captures the synthetic response through the Stop input rather than reading a transcript.
- [Local results](claim-spikes/local-results.json) and [Windows hook results](claim-spikes/windows-hook-results.json) preserve machine-readable evidence. The installed spike dependency lockfile is saved as `spike-package-lock.json`.
- Initial sandbox npm discovery could not reach the registry and was stopped; an approved network-enabled install succeeded. The sandbox's virtualized Temp path differed from the install path; the successful experiment used the actual temporary dependency folder. Neither failed setup attempt is counted as a test pass.
- No production database, note, real prompt or service credential was used. The disposable Git baseline commit used `106708408+aaudemarspiguet@users.noreply.github.com`; no repository commit was made.

## Current primary sources

- [Git ignore rules](https://git-scm.com/docs/gitignore): ignored untracked files and already tracked files have different behavior.
- [Kysely getting started](https://kysely.dev/docs/getting-started): dialects/drivers and runtime types are distinct concerns; Kysely does not normalize driver return values.
- [Kysely insert results](https://kysely-org.github.io/kysely-apidoc/classes/InsertResult.html), [column definitions](https://kysely-org.github.io/kysely-apidoc/classes/ColumnDefinitionBuilder.html), and [migration tools](https://kysely.dev/docs/migrations): concrete dialect differences and migration mechanism; no promise of a cheap production cutover.
- [Claude cloud environments](https://code.claude.com/docs/en/cloud-environments): branch-only pushes, network-secret header insertion, secret hosts reachable without a separate allowlist entry, and restrictions on repository hooks in multi-repository/project cloud sessions. These are documented capabilities, not newly observed cloud runs.
- [Claude hooks](https://code.claude.com/docs/en/hooks) and [CLI reference](https://code.claude.com/docs/en/cli-reference): Stop input and continuation semantics; project-only settings and print-mode controls used in the real Windows probe.
- [Current Codex cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments): network-secret placeholders, approved HTTPS destinations, environment reuse/refresh and republishing. Legacy secret delivery must not be substituted for this current surface.
- [MIT license](https://opensource.org/license/mit) and [Apache license](https://www.apache.org/licenses/LICENSE-2.0.html): licensing terms only; no SAW-specific adoption result.

## Checks still requiring the actual target environment

- A clean Metadata-read SAW installation-token permission/membership test; organization/custom-role/SSO/removal cases. See the separate App-access spike.
- Claude cloud push through its real GitHub proxy, using a disposable ref and repository; cloud warnings for tracked/ignored/external state; cloud sessions started from the desktop application.
- Real SAW CLI calls using Claude header insertion and Codex placeholder substitution; an externally reachable test endpoint and configured host-specific secrets are required. None were configured by this run.
- Entire coexistence, native plugin release probes, deterministic handoff review, and T2/T3/T4 product trials. Those are retained implementation gates, not passes from these experiments.

No new cloud session, public endpoint, user study, GitHub App or organization fixture was created. The available local shell cannot prove behavior inside those absent environments; the gaps remain explicit.
