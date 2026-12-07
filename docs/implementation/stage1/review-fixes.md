# Stage 1 review fixes and local commit checkpoint

Date: 2026-12-07. Branch: `codex/saw-stage1-shell`.
Active checkout: `C:\Users\amogh\.codex\worktrees\saw-stage1\rfc-wt`.

The author accepted all four implementation-review findings. Credential-bearing
request links now receive the existing protections even with leading whitespace
or noncanonical spellings. Original reference text remains unchanged; non-URL
references still pass. UTC timestamps require seconds and retain fractional
seconds. Git-valid intermediate branch dots are accepted. The four existing
real-Git metadata helper tests are restored.

No author decisions changed. npm remains the package manager. Scratch snapshots,
saved diffs and raw execution dumps remain outside both product checkouts.
The main `pr232` checkout and its existing `.saw/config.json` change are untouched.

## Local commits

- `ed175eb` — docs(design): record approved Stage 1 review resolutions and evidence
- `c38f7ba` — refactor: retire legacy services and retain a runnable Stage 1 shell
- `965f9da` — feat(shared): add versioned intent note format and pre-upload checks
- `900fc39` — fix(shared): reject credentials in pasted request URLs
- `7af04f8` — fix(shared): require seconds in UTC note timestamps
- `3a674ee` — fix(shared): allow Git-valid intermediate branch components
- `dd7d484` — test(cli): restore real-Git coverage for retained metadata helper

A final documentation commit records these results and preserves the concise
review reports. Every task commit uses
`106708408+aaudemarspiguet@users.noreply.github.com` for author and committer.
No commits were pushed.

## Verification

Windows, Node 22:

- Full suite: 152 tests passed in 13 files.
- Lint passed; workspace typechecks passed in all three live workspaces.
- Generated schema rebuilt and `spec:check` passed.
- The corrected reference-preservation fixtures were rerun: 65/65 note tests pass.
- The exact runnable-cleanup commit tree was exported to external scratch and
  installed from the cached lockfile with scripts disabled. Lint, all workspace
  types and the original 75 tests pass there. This verifies the atomic split
  without replacing the live worktree with an earlier state.
- No implementation files remain outside their intended commits.

Linux CI and later live-service/product gates remain pending. Existing dependency
advisories remain unresolved. The initial repair series received a focused independent review at b0bd786;
its follow-up result and repair are recorded below.

## Malformed-URL follow-up

The focused re-review completed all 17 changed files and 29 patch hunks. It found
one parser-error bypass: request kinds other than url accepted malformed URLs
with credentials because parsing failed before credential validation. The author
approved the repair. URL-shaped parse failures now reject across all five request
kinds, including pasted whitespace/control forms. Ordinary references and safe
links retain exact submitted values. New complete-note fixtures assert rejection
without echoing credential-bearing references.

Verification: all 170 tests pass in 13 files, lint passes, all workspace typechecks
pass and schema drift checks pass. The generated schema is unchanged because the
repair concerns semantic URL validation. No author decisions changed, and no push
occurred. This follow-up is a single atomic local fix commit. A fresh-context
review after this latest repair has not run.

## Pasted-prose compatibility fix

The light review of commit 5c5dbe0 found that pasted non-breaking/em-space prose
labels could be rejected by the parse-error fallback. The author approved exec.
Fallback recognition is now limited to web/file scheme prefixes or explicit
scheme/authority prefixes. Complete-note controls cover the exact pasted prose,
byte preservation and continued rejection of malformed credential-bearing links.

All 176 tests pass in 13 files. Lint, all workspace types and schema drift checks
pass. No author decisions changed; npm remains in use; no push occurred. The new
patch has not received another independent review. That focused review is the
remaining pre-push check for this cleanup/format checkpoint. Later product
milestones and live trials are separate; Linux CI runs after pushing.

## Final review and publication checkpoint

The fresh-context review of e024d79 returned no material findings with complete
seven-file/diff coverage. The reviewer ran 89 note tests and 18 additional probe
combinations successfully. The full local Windows checkpoint remains 176 passing
tests plus lint, workspace types and schema checks. No runtime source changed
after the review. The final report is preserved under
[final-review.md](../../reviews/stage1-implementation-2026-12-07/final-review.md).

The cleanup/format checkpoint is ready for a separate draft implementation PR
stacked on the still-open design PR #235. Linux CI will run after publication.
Remaining Stage 1 product milestones are separate follow-up PRs, not prerequisites
for publishing this checkpoint. Existing dependency advisories remain unresolved.
