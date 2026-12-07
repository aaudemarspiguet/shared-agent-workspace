# Stage 1 implementation adversarial review

Date: 2026-12-07. Status: all accepted findings are resolved. A final fresh-context
review of commit e024d79 returned zero material findings. Windows checks pass;
Linux CI and later product verification remain separate.

Active implementation checkout: `C:\Users\amogh\.codex\worktrees\saw-stage1\rfc-wt`,
branch `codex/saw-stage1-shell`. The main project folder is still the older `pr232`
checkout. This review does not describe changes to PR #232.

## Scope and result

Standalone EGM adversarial diff review of milestones 0-2 against baseline
`9fe933cfa57a1a10e44afcba86719f8d37ef6c1f`, including tracked changes, deletions
and complete untracked files. Six reviewers used native fresh contexts with no
parent conversation. Three initial reviews covered format, cleanup and contracts;
three bounded follow-ups closed the old-code reading gap. The follow-ups read
104 baseline bodies / 20,818 lines and their current surviving counterparts.
Third-party lock records were inspected structurally and validated by a clean
scratch install. Host instruction-file exclusion is not proven.

All 160 reviewed file hashes still matched the input snapshot at completion.
The parent independently reproduced the three format defects and confirmed the
lost helper tests. No author decisions or implementation files were changed.

## Findings from the original review

### Reject credential-bearing URLs even when pasted with whitespace — P1

[RequestSchema](../../../packages/shared/src/note.ts#L75) skips URL validation for
non-`url` request kinds unless the raw reference starts with a URL scheme.
`{kind:"gh_issue",ref:" https://user:pass@example.test"}` passes the complete
checker, while the same URL without leading whitespace is rejected. Parse or
normalize for URL detection without rewriting the original note, then enforce
the existing HTTPS, userinfo and credential-query checks. Add boundary fixtures.
This is a bypass of a promised check, separate from accepted personal-prose risk.

### Require seconds in UTC timestamps — P2

[UtcTimestampSchema](../../../packages/shared/src/note.ts#L21) accepts
`2026-12-07T12:00Z`. The declared RFC3339/generated date-time contract requires
seconds. Require seconds while retaining UTC and optional fractional seconds;
add both rejecting and accepting fixtures.

### Accept Git-valid intermediate branch components — P2

[BranchSchema](../../../packages/shared/src/api.ts#L30) rejects `feature./work`,
which `git check-ref-format --branch` accepts. The terminal-dot restriction belongs
to the complete branch name, while leading-dot and `.lock` restrictions apply to
components. Repair the check and add valid/invalid controls.

### Restore tests for the retained Git metadata helper — P2

[summary.test.ts](../../../packages/cli/tests/summary.test.ts#L2) removes all four
scratch-repository `gitWhat` tests, although the helper remains. Existing tests
only exercise manually supplied status text. Restore the actual-Git coverage for
branch/HEAD, tracked/untracked changes and exclusion of SAW's own files. This is
lost coverage required by the approved cleanup boundary, not a claimed runtime
failure or a demand for new product functionality.

## Verification and limits

The cleanup reviewer reran lint, all workspace typechecks, schema drift checks and
all 127 tests successfully on Windows. The format reviewer separately passed all
99 shared tests, shared types and schema checking. Other reviewers ran targeted
API/CLI checks. Linux CI, later server/capture/GitHub paths, deployment and product
experiments were not run. Existing dependency advisories remain unresolved.

## Evidence

- [Format findings and exact primary coverage](format-review.md)
- [Cleanup checks and original coverage gap](cleanup-review.md)
- [Contract review](contracts-review.md)
- [Retirement follow-up one](retirement-review-1.md)
- [Retirement follow-up two](retirement-review-2.md)
- [Retirement follow-up three](retirement-review-3.md)

The original cleanup report remains unchanged as a historical record; its reading
gap is closed by the three follow-ups. Saved diffs, copied source, previews,
execution scripts and raw intake/baseline dumps are archived outside the
checkouts. These concise reports are the commit candidates. Review-time references
to `current/`, `baseline/` or inventory files refer to that external archive.

## Accepted resolution

The author approved all four fixes and local atomic commits. The fixes preserve
the approved design and author decisions. Each repair has its own commit:

| Finding | Commit | Verification |
| --- | --- | --- |
| Pasted credential-bearing URLs | `900fc39` | Parser-recognized whitespace/noncanonical links reject; safe references retain exact values |
| UTC timestamp seconds | `7af04f8` | Minute-only forms reject; seconds/fractions pass; JSON Schema regenerated |
| Intermediate branch dots | `3a674ee` | Seven branch controls compared directly with Git |
| Retained Git metadata tests | `dd7d484` | Four original scratch-Git cases restored; hook README updated |

Windows checks pass: 152 tests, all workspace typechecks, lint and schema drift
checks. The pre-format cleanup commit was independently exported into a scratch
checkout and passed a cached clean install, lint, types and all 75 original tests.
See [the repair execution record](../../implementation/stage1/review-fixes.md).
No push or Linux CI run occurred. This is an implementation/test resolution, not
a claim that the repaired diff received another independent review.

## Follow-up URL parser-error repair

The focused [repair re-review](repair-review.md) found that URL parsing failures
were accepted for request kinds other than url. The author approved the repair.
Malformed URL-shaped references now reject across all request kinds; ordinary
references retain their original values. Complete-note fixtures include
whitespace/control variants, invalid ports and malformed hosts/escapes. All 170
Windows tests pass, with lint, workspace types and schema drift checks passing.
No push occurred. The latest follow-up has not had another independent review.

## Pasted-prose compatibility follow-up

The [light review](light-review.md) found a false rejection of verbal references
beginning with a non-breaking/em space before an ordinary label such as Meeting:.
The author approved the fix. Parse-failure detection now distinguishes actual URL
prefixes from those prose labels, preserving exact submitted values. All 176 tests,
lint, workspace typechecks and schema checks pass. No push occurred. The latest
small compatibility patch still needs its focused review before the final push.

## Final independent review

The [final fresh-context review](final-review.md) covered all seven changed files
and every diff hunk in commit e024d79. It returned no material findings. The
reviewer independently passed all 89 note tests and 18 direct probe combinations.
The full Windows suite previously passed all 176 tests, lint, workspace types
and schema drift checks. No product code changed after that review. This closes
the review/fix loop for the cleanup and shared-format checkpoint, not the later
server/capture/product milestones. This record is a documentation-only commit.
