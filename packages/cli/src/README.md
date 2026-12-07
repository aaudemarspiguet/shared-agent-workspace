# CLI source

## Local interface

cli.ts registers the shell commands. index.ts exports repository, hook-input and process-launch helpers. [Commands](commands/README.md), [hooks](hooks/README.md) and [templates](templates/README.md) describe the retained modules.

## Invariants and side effects

No module imports the removed relay, daemon, MCP or browser runtime. Config helpers retain repository discovery, remote comparison and ignore-file updates only.

## Verification

From the repository root, run `npm run lint`, `npm run typecheck` and `npm test`.
These commands describe the required checks; see the milestone report for actual results.
