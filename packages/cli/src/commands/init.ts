// Setup must not report success before the Stage 1 integration exists.
export function runInit(): number {
  process.stderr.write("saw init is not available yet. Stage 1 implementation is in progress.\n");
  return 2;
}
