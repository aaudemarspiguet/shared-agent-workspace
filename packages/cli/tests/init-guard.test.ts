import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import { runInit } from "../src/commands/init.js";
it("reports unavailable setup without creating local state", () => {
  const root = mkdtempSync(join(tmpdir(), "saw-init-"));
  const original = process.cwd();
  const output = vi.spyOn(process.stderr, "write").mockReturnValue(true);
  try {
    process.chdir(root);
    expect(runInit()).toBe(2);
    expect(output).toHaveBeenCalledWith(expect.stringContaining("not available yet"));
    expect(readdirSync(root)).toEqual([]);
  } finally { process.chdir(original); output.mockRestore(); rmSync(root, { recursive: true, force: true }); }
});
