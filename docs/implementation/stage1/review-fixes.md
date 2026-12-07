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
advisories remain unresolved. The repaired diff has not received a new independent
Goldfish review; that is the next EGM step before the final push.
