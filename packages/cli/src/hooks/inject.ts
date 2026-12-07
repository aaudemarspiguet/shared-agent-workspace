// Inactive until the Stage 1 pickup implementation. Existing hooks stay harmless.
import { parseHookInput, readStdin } from "./io.js";
export async function runInjectHook(_event: "session-start" | "prompt-submit"): Promise<void> {
  parseHookInput(await readStdin());
}
