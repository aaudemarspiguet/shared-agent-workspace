// Scratch repositories and real CLI processes; no relay or daemon.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../../packages/cli/bin/saw.js", import.meta.url));
export function scratchRepo(): { root: string; cleanup: () => void } {
  const root = mkdtempSync(join(tmpdir(), "saw-shell-"));
  try { execFileSync("git", ["init", "--quiet", root]); }
  catch (error) { rmSync(root, { recursive: true, force: true }); throw error; }
  return { root, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}
export function runSaw(cwd: string, args: string[], input = "") {
  const result = spawnSync(process.execPath, [cli, ...args], {
    cwd, input, encoding: "utf8", timeout: 10000
  });
  if (result.error) throw result.error;
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}
