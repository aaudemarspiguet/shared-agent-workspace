# SAW — Stage 1 intent notes

SAW is being rebuilt around team-visible intent notes. The approved plan is in
[the Stage 1 design](docs/designs/saw-intent-notes.md).

This checkout implements the runnable shell and shared note-format milestones. It supports `saw --help`
and `saw --version`. Note writing, authentication, storage and pickup are future
milestones. `saw init` reports that setup is unavailable. Old room, relay, daemon,
MCP, thread and browser commands have been retired and return exit code 2.
Existing hook commands accept input and return silently without capture or network.

## Setup and verification

Use Node 22 and npm. From the repository root:

```sh
npm ci
npm run spec:check
npm run lint
npm run typecheck
npm test
node packages/cli/bin/saw.js --help
```

`npm run build` runs the workspace typechecks. Packages execute source TypeScript
through `tsx`; this milestone does not produce compiled distribution files.
CI checks both Windows and Linux. A declared check is not evidence of a completed run.
The [latest local verification record](docs/implementation/stage1/review-fixes.md)
distinguishes completed Windows checks from pending Linux and live-service gates.

## System overview

The live workspaces are [the CLI](packages/cli/README.md),
[shared helpers](packages/shared/README.md), and the integration process harness.
See [the package guide](packages/README.md) for their boundaries. Historical
specifications remain under `specs/`; the approved Stage 1 design supersedes the
retired product requirements. Directory READMEs describe current code.

## Invariants and side effects

The shell starts no background service, opens no network listener and captures no
prompt or transcript. Help, version and compatibility hooks write no repository
state. Configuration and Git metadata helpers are library functions; they are not
an active product flow. The shared note contract, generated JSON Schema and pre-upload checks are
implemented. See [the format spec](spec/notes-v1.md). These checks recognize a
finite set of secret/code patterns; arbitrary personal prose can still pass.

Changes to each code directory must update its README contract. Use short
sentences, active voice and simple words, as required by the repository constitution.

Licensed under [Apache 2.0](LICENSE), selected by the author for the open core.
