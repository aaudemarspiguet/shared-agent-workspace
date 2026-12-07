# Topics reserved for the next EGM brainstorm

Recorded from the author's discussion on 2026-12-07. These are questions and ambitions for the next brainstorm, not Stage 1 decisions or an approved roadmap.

## Agreed market-entry hypothesis

Explicitly confirmed by the author on 2026-12-07:

> There are teams ready for better review of agent-written code who want the benefit before adopting a new development platform.

SAW will investigate entering through those teams' existing repository and coding-agent workflows, making a useful review outcome available with little setup or behavioral change. The desktop companion and native provider connections are candidate ways to deliver it. The longer-term ambition remains a competing development platform with a smooth repository-migration path.

This is the chosen strategic hypothesis, not established customer demand or PMF. It does not require Entire to fail or establish that Entire is commercially too early. Validate the hypothesis through concrete review problems, comparative trials, voluntary repeat use and purchasing behavior. It changes no approved Stage 1 scope; the remaining strategy below is still a working draft for the next brainstorm.

## Working name and brand development

The author clarified on 2026-12-07 that SAW is the working project name; the eventual product/company branding still needs to take shape. Retain `saw` and existing repository/package names for Stage 1 under its approved naming non-goal. No final brand name or rename is approved here.

Develop the brand alongside customer discovery and positioning, with a deliberate pass before a broader public launch. Define the initial audience, the review problem and credible promise, the reason to choose the product, its voice and its relationship to the longer-term platform ambition. Use that foundation to explore names, naming relationships between the company/product/IntentDiff, visual identity and messaging. Check candidate availability and conflicts when actual candidates exist; none has been checked by this note.

The identity should accommodate the initial review workflow and the eventual development platform without requiring users to understand the whole roadmap. Private pilots can use the working name while testing the promise. Branding is a planned market-entry workstream; a visual identity or memorable name does not establish product-market fit.

## Topics retained for the next brainstorm

- Aim to compete with platforms such as Entire/GitHub: enter through useful tools, then consider repository hosting or source control designed for agents.
- Explore smooth, validated migration onto SAW infrastructure, preserving code history, reviews, permissions, checks and decision/evidence links. The “one-click” experience is an ambition, not an implemented migration promise.
- Develop alongside new agent-oriented source-control systems. Discuss Anthropic's [Scion article](https://www.anthropic.com/research/redesigning-source-control) and distinguish Git-compatible hosting from a new version-control engine.
- Revisit IntentDiff from its actual current project source, not only the older proposal/handoff. As inspected on 2026-12-07, `C:/Users/amogh/CS639/project-20-final-project-5` uses planned full included-conversation context rather than retrieval, separate analysis/sharing flags, revision-bound evidence and its own review model. Much backend behavior is still scaffolded. Re-read the current folder before the brainstorm; this snapshot is not a future architecture guarantee.
- Explore a dockable/overlay desktop companion beside an IDE, Codex, Claude or Antigravity to tighten implementation, communication and review across tools. Evaluate compact and full-review surfaces, integration feasibility and revision identity.
- Later privacy/shareability classification: possible JEV involvement; Entire's current redaction approach; PII document/conversation libraries and APIs; in-house versus external services; private personal content and optional expletive filtering. Do not assume secrets-only redaction determines shareability.

The author explicitly tabled the platform/IntentDiff/desktop asides until that next session. Stage 1 continues with the agreed CLI, hooks, hosted notes and small web view. This file records topics; it does not start a new EGM brainstorm.

## Larger vision requested by the author

Working strategic draft, 2026-12-07. The author subsequently asked to lay out the grand scheme now. This records that vision for the next brainstorm; it does not expand the approved Stage 1 implementation scope or establish that the proposed advantages have been demonstrated.

**Build a development platform where people and agents can carry an intended change from discussion through implementation, evidence, review and delivery. Enter through useful connections to existing tools, become the team's everyday place for coordinating and reviewing work, then offer repository hosting with a smooth migration path. The ambition is to compete with platforms such as Entire and GitHub.**

The initial product should earn adoption while the customer's code remains on its current host. The later platform should give customers a concrete reason to move, preserving the workflow and engineering history they already built with SAW.

### The problem the company would organize around

Agent-written code can change faster than people can reconstruct why it exists. Requirements evolve in conversations; corrections and rejected approaches can be lost between sessions; review happens against a diff that may omit those qualifications. People need to establish the current intent, inspect its source, decide whether a change respects it and communicate a correction without restarting that investigation in another tool.

SAW's note/handoff work tests whether selective shared memory helps. IntentDiff's current architecture explores source-backed review: full included-conversation context, separate analysis/sharing boundaries, cited mappings to code and revision-specific decisions. Those are related investigations, not interchangeable storage models. Combining them later requires an explicit design for concise memory, source evidence, privacy and publication.

### The proposed customer workflow

1. Connect a repository on GitHub; add GitLab as a subsequent provider after proving the first workflow. Keep the existing repository authoritative during this phase.
2. Work in the IDE or agent application the developer prefers. A dockable desktop companion keeps the current task, applicable decisions and requests for attention nearby. A larger view supports substantial review.
3. Capture important outcomes and connect selected source evidence to the change. Show which later clarification replaces an earlier requirement, who made it and what remains uncertain. Do not present a cited request as proof of implementation correctness or causal authorship.
4. Let a teammate inspect code and supporting context together, ask a question, or request a correction against the relevant change. Where integrations support it, synchronize review actions without confusing an internal SAW decision with the host's authoritative approval or branch rules.
5. Preserve the accepted decision, its evidence and the revision it covered so later agents can resume with the team's judgment available.

The companion is a proposed distribution and interaction surface. Its value would come from continuity between implementation, communication and review, rather than from adding a second general-purpose chat. Integrations must identify the actual project/change/revision and use supported APIs or explicit imports; merely sitting beside another window does not provide reliable context.

### The candidate entry point and competitive reality

The candidate entry point is **reviewing whether code matches the current human intent, with inspectable evidence and low author/reviewer effort, across existing repository and agent platforms**. Useful cases include a later restriction missed during implementation, an obsolete instruction still driving code, an unrequested change and a claim with no supporting evidence. A good result helps a person investigate and decide; a score or attractive explanation alone is insufficient.

Entire already overlaps substantially. Its [Trails documentation](https://docs.entire.com/guides/trails/overview) describes intended outcomes alongside diffs, sessions, findings, CI and human approvals. Its [Agents documentation](https://docs.entire.com/guides/trails/agents) supports configurable evaluations including drift. Its [Trails feature page](https://entire.com/features/trails) explicitly presents intent-match monitoring. These are documented product capabilities, not a hands-on evaluation by us.

The narrower open question is whether Entire provides the same fine-grained workflow as the current IntentDiff plan: exact source-message/quote links to particular changes, author verification and selective publication, later-qualification handling, and revision-bound evidence. The material checked here does not establish complete parity or prove those capabilities absent. Test them directly before claiming a unique advantage. Entire also supports configurable agents, so a feature it lacks today may be straightforward for it to add.

Connections alone are not a unique strategy either. Entire documents [GitHub mirrors](https://docs.entire.com/) and a [path to convert a mirror into an Entire-hosted repository](https://docs.entire.com/guides/trails/agents). Its [November Trails walkthrough](https://entire.com/blog/how-to-run-custom-ai-code-evals-on-every-push-with-trails) says mirrored GitHub work still uses linked GitHub PRs for CI/merging and Entire approvals are separate. Current GitLab coverage was not established by this research; do not describe it as absent.

A possible SAW distinction to test is a useful review/coordination workflow through native provider connections without requiring the customer to mirror code or change Git remotes first, combined with the desktop companion across agent environments. That is a proposed product requirement, not a capability Stage 1 already supplies. Later code/transcript analysis would also change the current Stage 1 data-access footprint and needs its own approved privacy design.

### Deliberate progression toward the platform

| Step | Customer benefit to prove | Expansion it could support |
| --- | --- | --- |
| Shared decisions and pickup | Fewer repeated dead ends and less lost context, at acceptable capture cost | A reason to install and keep using SAW |
| Intent-aware review over existing hosts | More consequential mismatches found with less context hunting and manageable author effort | Teams discussing and reviewing changes in SAW |
| Cross-tool team workspace | Current decisions, evidence and review state remain usable across people, agents and repositories | SAW becomes an everyday place to direct and accept work |
| SAW repository hosting | Native integration improves a demonstrated workflow enough to justify moving code | A full competing development platform |
| New source-control internals, if justified | Measured requirements for agent access, concurrency, sparse/API-driven work or change semantics exceed the selected backend | A new engine or protocol while preserving useful interoperability |

These are evidence-dependent steps, not calendar commitments or a requirement to finish each conceivable feature. Stage 1 tests the first foundation. Provider-specific identifiers belong in integrations; the enduring product concepts are intended outcome, decision, evidence, change, revision and review authority. Avoid building adapters for imagined future systems before a real integration needs them.

### Migration as a designed product experience

“Move onto our servers” should eventually be a guided transition: connect, inspect what can transfer, import and validate, preview the resulting project, then explicitly change the authoritative repository. Preserve Git history and map review discussions, permissions, checks, links and intent/evidence references where supported. Show anything that cannot be transferred faithfully. Maintain a recovery plan and a clear point of authority; do not conceal an indefinite two-way-write problem behind a one-click label.

Git compatibility can lower adoption costs even with different server internals. Anthropic's [Scion article](https://www.anthropic.com/research/redesigning-source-control) describes bespoke internal infrastructure and encourages useful server/API improvements within the Git ecosystem. It is not a publicly available backend we can assume SAW can adopt. Building alongside agent-oriented source control and creating our own engine are distinct decisions.

### Evidence needed to earn this direction

Compare the workflow with the customer's existing host/agent review, plain diffs plus chat, and Entire where accessible. Use real evolving-requirement cases, inspect whether consequential errors are found, and measure time/context switches plus author preparation cost. Test handoff usefulness separately from review usefulness. Check correct abstention and stale evidence, not only successful explanations. Adoption means teams repeatedly choose to use the workflow; no source-control market-share or migration demand is assumed from technical feasibility.

The next brainstorm should choose a focused customer, a painful review scenario and the smallest experiment that could reject the candidate advantage. It should examine current Entire behavior hands-on and re-read the current IntentDiff source. Keep the platform ambition explicit while distinguishing it from the experiments and implementation commitments actually approved.

## Market entry, product-market fit, defensibility and strategic options

Added at the author's request on 2026-12-07. This is a working company strategy to challenge in the next brainstorm. Suggested customer segments, cohort sizes, experiments and expansion gates below are planning hypotheses, not measured demand, approved Stage 1 requirements or a guarantee of success. No outreach, launch, payment collection or company transaction is authorized or performed by writing this plan.

### Separate the ambition, the entry point and the proof

The company ambition is a competing development platform for people working with coding agents. The initial offer must solve a frequent, costly problem for a specific customer while fitting the tools that customer already uses. Product-market fit is the evidence that a repeatable customer segment keeps choosing and paying for that offer. A defensible position can grow as the workflow, distribution and operating reliability improve; it is not supplied by declaring the idea a platform.

Stage 1's capture and pickup tests remain useful technical/product experiments. Passing them with the author's own team does not establish external demand for a review product, willingness to switch hosts or broad product-market fit. If those tests fail, retain the design's agreed fallback/go-no-go process; any new market experiment is an explicit next decision, not a silent change to their thresholds.

### Lead with one painful review problem

Proposed initial customer: a small software team that already ships substantial agent-written changes, uses GitHub, has real peer review, and repeatedly loses clarifications or decisions between agent conversations and review. A provisional recruiting range is roughly 3–20 developers; actual problem frequency and access to the buyer matter more than the headcount. The daily user is the author/reviewer pair; the likely champion is a senior developer or technical founder who also feels the review cost. Validate who can approve installation and payment rather than assuming the user is the buyer.

Proposed initial promise: **Help your team catch requirements lost between an agent conversation and the code being reviewed, without moving your repository or changing your coding agent.** The offer should demonstrate a particular investigation, such as a later public-only restriction missing from caching code. It should show the relevant source, the current qualification, affected code and uncertainty with little preparation.

The promise is a candidate, not a uniqueness claim: Entire documents intent-aware reviews, source context and GitHub mirrors. The sharper questions are whether SAW's inspection workflow is meaningfully better, whether it can work through existing-host connections without requiring a mirror or Git remote change, and whether people repeatedly choose it. GitLab is a planned subsequent provider once the first workflow is useful; it is not added to the approved GitHub-only Stage 1 scope.

Alternative entry points remain available. Cross-agent pickup is the existing Stage 1 hypothesis and may earn stronger repeat use than review. Broad audit/compliance infrastructure may have value later but adds a different buyer and adoption process. Compare evidence for those segments instead of presenting all three products to the first customer.

### Discover the problem before interpreting enthusiasm

Start with a bounded discovery cohort, provisionally 10–15 relevant people across several unrelated teams. Friends and the author's own team are useful starting points but cannot stand in for external demand. Entire's community, existing developer relationships and focused GitHub/GitLab communities are possible research channels; no messages are sent without the author's explicit instruction.

Ask people to reconstruct the most recent actual change where a request evolved or a review needed missing context. Investigate what happened, how often comparable cases occur, what the consequence was, who did the extra work and how they solved it. With permission, inspect a representative diff plus selected shareable context. Ask what would prevent installation, who decides and what they already pay for. A useful interview can end with the person declining the prototype; leading with the solution and collecting compliments is weak evidence.

Record each team's existing tools and baseline workflow, its problem frequency, its current workaround and its willingness to try on a specific upcoming change. Keep alternative explanations: the pain could come from unclear requirements, a poor review process, excessive transcript noise or an agent-specific defect that SAW does not resolve. Do not convert statements from an old feature request into a claim about current product behavior.

### Use private pilots to find the useful subset

Selective stealth is a reasonable starting posture: keep the broader platform roadmap and unfinished implementation private while doing active customer discovery and hands-on pilots. Do not hide the product from the people needed to learn whether it works. A small private cohort can support candid feedback and iteration without a broad launch promise. Publicly sharing a narrow problem demonstration or contributing useful integration work can later create trust and distribution without publishing the entire roadmap.

Provisionally recruit 3–5 unrelated design-partner teams with the same concrete review problem. Agree on a short trial covering several genuine changes, an initial setup session, what data may be analyzed/shared, and a review of results. Start with selected/imported evidence if needed; do not extend Stage 1 into automatic transcript capture without a separately approved design. Observe both the author and reviewer, including the time spent preparing evidence. Founder-assisted onboarding is acceptable during learning; document every manual step so it does not masquerade as a scalable product.

Use a comparative experiment where feasible: matched real changes or a crossover with the team's existing review workflow, and Entire where the team can use it. Compare the ability to identify consequential missed qualifications, unsupported changes and missing evidence. Track false alarms and whether the explanation is merely restating the diff. Small cohorts provide directional learning, not a statistically established advantage.

### Define activation, repeat value and payment separately

| Question | Evidence to record | What does not establish it |
| --- | --- | --- |
| Did the team reach first value? | An author/reviewer used SAW on a real change and it answered an otherwise unresolved context question or helped investigate a substantive mismatch | Account creation, installation, automatic notes or a demo viewed |
| Does it fit the workflow? | Authors can supply/share evidence with acceptable effort; reviewers act on it in the place they work | A polished companion that remains open but unused |
| Do teams return voluntarily? | The same cohort uses it on later eligible changes with less founder prompting; distinguish no opportunity from choosing not to use it | Staying signed in, background capture, forced reminders or aggregate signup growth |
| Does use spread within a team? | A colleague uses the shared workflow or a champion introduces another author/reviewer pair | One enthusiastic developer supplying all activity |
| Is there commercial pull? | A qualified buyer accepts a concrete paid-pilot/plan offer, then renews or expands after experiencing value | Hypothetical willingness to pay, free access or a signed letter without subsequent use |
| Can it sustain a business? | Actual revenue and support/model/hosting costs allow a plausible contribution margin; onboarding becomes repeatable | Token savings alone or a large theoretical market |

For the first small cohort, write down a provisional continuation rule before running the trial—for example, at least three unrelated teams request continued use, repeatedly use the core workflow without prompting, and have a qualified buyer willing to accept a priced continuation. Those are milestones to challenge, not a universal PMF threshold; reaching them warrants a larger cohort rather than declaring victory. Record exact denominators, eligible changes, founder involvement and reasons for discontinuing.

Follow team cohorts over multiple natural review cycles. Look for stable repeat use, paid renewal, referrals from actual users and expansion to another project. A value survey can help identify the strongest segment: the [Superhuman case study](https://review.firstround.com/how-superhuman-built-an-engine-to-find-product-market-fit/) describes asking experienced users how losing the product would affect them and using responses to refine the target customer. Its familiar 40% disappointment heuristic is a supplementary signal, not proof from a tiny or selected sample. Do not optimize a survey result while ignoring abandoned workflows or failed renewals.

Business/product measurement must respect the approved Stage 1 distinction: session timing and note frequency are not individual effort/productivity measures. Prefer explicit value feedback, team-level workflow adoption and commercial outcomes. Specify any new analytics and consent requirements before collecting them; this strategy creates no new telemetry implementation.

### Find a repeatable route to the first customers

Initially use founder-led recruitment, onboarding and support for the chosen segment. Record where each qualified team came from and the effort required to get it to first value. Request an introduction only after the user has experienced a benefit. Produce a concrete case study or demo with permission, showing a real investigation and its limits. Communities can provide interviews and contributor relationships; a single competitor's Discord cannot be the entire acquisition plan.

As repeat use appears, test one acquisition channel at a time: a native repository integration, a relevant agent/plugin marketplace, technical content demonstrating the narrow problem, or a focused community partnership. Evaluate the cost to acquire a team that activates and stays, rather than optimizing downloads. A browser/desktop companion is a proposed product surface; whether it improves adoption or creates extra installation friction needs testing.

Pricing should follow the value and buyer learned in pilots. A later commercial experiment could offer a predictable team plan with bounded AI usage and a clear overage policy, then compare alternatives if cost/usage differs substantially. Do not commit to prices without measuring actual service and support costs. Stage 1 retains its existing no-billing scope. The author still needs to decide financing appetite and whether the intended company is bootstrapped, venture-backed or potentially either; those choices affect pace and market ambition, but no funding or valuation assumptions are made here.

### Build defensibility from accumulated value

| Potential advantage | How it could strengthen | Evidence that it is becoming defensible |
| --- | --- | --- |
| Review quality and usability | Repeated, permissioned evaluation cases expose failure modes; inspection and correction become faster and more trustworthy | Teams prefer it against credible alternatives on real work, with manageable false positives and preparation cost |
| Team workflow and history | Decisions, revisions, evidence and discussions remain useful across tools and projects | Users return because the accumulated context helps, and more teammates choose the workflow |
| Integration reliability | Supported provider/agent changes, permissions and revision mappings remain dependable | Customers consistently reach value without maintaining their own workarounds |
| Distribution and relationships | Trusted practitioners introduce teams; integrations and content bring qualified users | New retained customers arrive through repeatable channels beyond the founder's network |
| Operational trust | Permissions, deletion, privacy boundaries and service reliability work as promised | Teams expand sensitive/important use after evaluating the controls and operating record |

None is automatically a moat. Models, summary prompts, wrappers, an open format and a long feature list are copyable. More connectors can create maintenance burden before they create advantage. The history should be useful and exportable, consistent with SAW's open-standard/open-core choices; do not depend on trapping customer data. Private customer conversations are not a cross-customer training asset by default. Explicit rights, consent, quality and repeatable learning matter more than raw transcript volume.

The strongest plausible cumulative position is a trusted cross-tool workflow that teams repeatedly use to direct and review agent work, with high-quality context and an efficient route to more customers. Hosting can deepen that value later, but the connector product should remain worth using for customers who keep another host.

### Expand when customer demand explains the next investment

Add GitLab after the initial GitHub workflow demonstrates value, or earlier only if discovery establishes a sharper GitLab-specific customer opportunity and the author chooses that change explicitly. Add broader team coordination when the retained users already need to share work beyond a single review. Explore hosting when multiple retained teams can name a valuable workflow blocked by external-host boundaries and show willingness to migrate. Technical ability to import repositories is not sufficient evidence of that willingness.

A new source-control engine is a later engineering/business decision, supported by measured workloads or required semantics. Git-compatible hosting may be enough. Preserve source/review/intent references so a later host switch can retain the product's accumulated value. Keep the initial offer understandable without explaining the eventual platform.

### Plan downside and exit options without assuming a buyer

If review accuracy improves but teams do not return, investigate whether evidence preparation, low problem frequency or interruption cost prevents adoption. Narrow the customer/problem, reduce friction or test the pickup alternative. If users return but buyers will not pay, test the buyer and monetization model before scaling acquisition. If customers want the capability only inside another product, consider an integration/SDK or partnership business on its merits. Set a founder-approved time/cash budget for each experiment and its stopping point before committing to it; no numeric runway is assumed.

Several company outcomes remain possible: an independent subscription business, expansion into hosting, a strategic partnership/licensing arrangement, or an acquisition of a useful product and team. An acquisition is an option, not the base-case business model. Clean ownership/provenance of the software, documented operating economics and transferable customer contracts would matter if that option arose; specific legal or deal choices need qualified advice when concrete. Do not treat customers' private data as an asset freely transferable to a buyer.

If neither a sufficiently valuable problem nor a viable business emerges within the agreed budget, preserve/export customer work, honor data/deletion promises and stop or reposition deliberately. The ability to end a failed experiment cheaply preserves resources for a better one.

### Next decisions for the strategy session

Choose the first customer segment and narrow promise; select the strongest candidate experiment; decide what stays private during pilot recruitment; specify who can be recruited through existing relationships; set an experiment budget and continuation/pivot criteria; and define the activation, repeat-use and payment evidence to collect. Use the current Entire community findings and a hands-on competitor comparison as inputs. The aim is a sequence that can find PMF and build a valuable company, while retaining the ambition to compete at platform level.
