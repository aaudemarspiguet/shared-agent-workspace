import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { installHooks } from "../src/hooks/install.js";
it("refuses installation instead of writing inactive hook settings", () => {
  const root = mkdtempSync(join(tmpdir(), "saw-install-"));
  try {
    expect(() => installHooks(root)).toThrow("not available yet");
    expect(readdirSync(root)).toEqual([]);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
