// Inactive until Stage 1 lifecycle/outbox support. Never open a transcript.
import { parseHookInput, readStdin } from "./io.js";
export async function runStopHook(): Promise<void> {
  parseHookInput(await readStdin());
}
