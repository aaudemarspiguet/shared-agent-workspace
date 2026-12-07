// Milestone 1: runnable shell. Product commands arrive in later milestones.
import { Command, CommanderError } from "commander";
import { runInit } from "./commands/init.js";
import { parseHookInput, readStdin } from "./hooks/io.js";

const program = new Command()
  .name("saw")
  .description("SAW Stage 1 intent notes — implementation in progress.")
  .version("0.1.0")
  .exitOverride();

program.command("init", { hidden: true })
  .allowUnknownOption().argument("[args...]")
  .action(() => { process.exitCode = runInit(); });

// Existing installations may still invoke these hooks. Parse and discard input.
const hook = program.command("hook", { hidden: true });
for (const event of ["session-start", "prompt-submit", "pre-tool", "stop", "session-end"]) {
  hook.command(event).action(async () => { parseHookInput(await readStdin()); });
}

try {
  await program.parseAsync(process.argv);
} catch (error) {
  if (!(error instanceof CommanderError)) throw error;
  process.exitCode = error.exitCode === 0 ? 0 : 2;
}
