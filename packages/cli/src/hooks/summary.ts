// Reusable local Git metadata helpers. Nothing invokes these from a hook.
// Transcript parsing and automatic run-log capture were retired.
import { execFileSync } from "node:child_process";
interface GitMetadata {
  branch?: string;
  head?: string;
  files_changed?: number;
}

function git(cwd: string, args: string[]): string | undefined {
  try {
    return execFileSync("git", args, { cwd, stdio: ["ignore", "pipe", "ignore"] })
      .toString("utf8")
      .trim();
  } catch {
    return undefined;
  }
}

/**
 * The paths SAW writes itself.
 *
 * Historical installations wrote `.saw/`, `.claude/` and ignore rules.
 * These paths remain excluded from the retained metadata helper.
 * The shell does not install or run automatic capture.
 */
const SAW_OWN_PATHS = [".saw", ".claude", ".gitignore"];

/** True when a status path belongs to SAW itself. */
function isSawOwnPath(path: string): boolean {
  const clean = path.endsWith("/") ? path.slice(0, -1) : path;
  return SAW_OWN_PATHS.some((own) => clean === own || clean.startsWith(`${own}/`));
}

/**
 * The path of one `git status --porcelain` line.
 * The first three characters are the two status letters and a space. A
 * rename reads `ORIG -> NEW`; the new path is the one that changed. Git
 * quotes a path that holds an unusual character.
 */
function statusPath(line: string): string {
  const rest = line.slice(3);
  const arrow = rest.lastIndexOf(" -> ");
  const path = arrow === -1 ? rest : rest.slice(arrow + 4);
  const trimmed = path.trim();
  return trimmed.startsWith('"') && trimmed.endsWith('"')
    ? trimmed.slice(1, -1)
    : trimmed;
}

/**
 * Count the files one run changed, from `git status --porcelain` output.
 *
 * Counts only. A path never leaves this function (Principle II).
 */
export function countChangedFiles(porcelain: string): number {
  const changed = new Set<string>();
  for (const line of porcelain.split("\n")) {
    if (line.length < 4) continue;
    // `!!` is an ignored file. It is build output or local state, not work.
    if (line.startsWith("!!")) continue;
    const path = statusPath(line);
    if (!path || isSawOwnPath(path)) continue;
    changed.add(path);
  }
  return changed.size;
}

/** Collect branch name, head SHA, and the changed-file count. */
export function gitWhat(cwd: string): GitMetadata {
  const branch = git(cwd, ["rev-parse", "--abbrev-ref", "HEAD"]);
  const head = git(cwd, ["rev-parse", "HEAD"]);
  // `--untracked-files=all` lists each new file. The default collapses a new
  // directory into one entry, which would count a whole feature as one file
  // and would also hide the SAW paths inside a directory that is new.
  const status = git(cwd, ["status", "--porcelain", "--untracked-files=all"]);
  return {
    branch: branch && branch !== "HEAD" ? branch : undefined,
    head: head || undefined,
    files_changed: status === undefined ? undefined : countChangedFiles(status)
  };
}
