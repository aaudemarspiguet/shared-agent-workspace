// The shell has no active integration to report as healthy.
export function readIntegrationHealth(_root: string): { available: false; reason: string } {
  return { available: false, reason: "Stage 1 hook integration is not implemented yet." };
}
