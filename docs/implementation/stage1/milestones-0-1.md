# SAW Stage 1 — setup and runnable cleanup

Date: 2026-12-07. Branch: `codex/saw-stage1-shell`.

Implementation checkout: `C:\Users\amogh\.codex\worktrees\saw-stage1\rfc-wt`.
Base: `9fe933cfa57a1a10e44afcba86719f8d37ef6c1f`.

The author selected Apache 2.0. The official license text is in the root
LICENSE. The decision log records the selection without erasing A9's history.

## Implemented

- Closed the 69 open legacy task tickets as not planned, without posting comments.
  The historical design estimate was 71. The other nine issues remain open:
  207, 215, 219, 222, 223, 225, 226, 227 and 230.
- Marked FR-015 retired for Stage 1 while retaining its historical wording.
- Archived the existing relay database outside the repository. The SQLite backup
  includes committed WAL data and passed an integrity check. The archive also
  contains a JSON export and a hash manifest. Its ACL permits only the current
  Windows user and SYSTEM. The original database remains in place.
- Carried all 31 approved documentation files into the implementation branch.
  Verified that their source copies remain unchanged.
- Removed the 93 exact approved legacy paths, including generated directory guides.
  No recursive deletion or automatic removal of untracked personal files occurred.
- Replaced the product CLI with a runnable shell. Help and version work.
  Retired commands and unavailable setup return exit code 2. Compatibility hooks
  parse and discard input, emit nothing, and perform no network or capture work.
- Kept reusable repository, launch and validation helpers. Removed transport and
  daemon imports from public exports. Replaced integration helpers with scratch
  repositories and real CLI processes.
- Regenerated the npm lockfile, added explicit check configs for all three live
  workspaces, and configured Windows/Linux CI. Root build runs typechecks.
- Updated surviving directory contracts. Fixed Vitest workspace discovery so the
  package README is not treated as a test config. Recorded that extra root-config
  change in the implementation boundary; no author policy changed.

## Verification

Windows, Node 22.23.3 and npm 10.9.9:

| Check | Result |
| --- | --- |
| Clean npm install from lockfile | Passed |
| Lint | Passed |
| Typecheck, every live workspace | Passed |
| Unit and real-process tests | 75 passed in 10 files |
| CLI help and public helper import | Passed |
| Every live workspace declares typecheck | Passed |
| Git whitespace check | Passed |
| Functional changes within recorded boundary | Passed |
| Private archive hashes and SQLite integrity | Passed |

Linux CI is configured but has not run. This is local Windows verification,
not a claim that the CI acceptance gate has completed.

The dependency audit reports 17 advisories: eight moderate, six high and three
critical. The affected package versions are inherited from the baseline.
They remain unresolved; this cleanup does not force major Vitest or Zod upgrades.
The approved design explicitly retains Zod 3, so changing that choice requires
discussion with the author. Raw audit details are preserved with the external review archive, outside
the product checkout.

No commits or pushes were made. The implementation worktree's commit email is
`106708408+aaudemarspiguet@users.noreply.github.com`. The original checkout's
pre-existing `.saw/config.json` change was untouched.

Next implementation milestone: shared note format and its validation contract.
Identity, note delivery, pickup, deployment and the usefulness experiments remain
later work under the approved dependency order.
