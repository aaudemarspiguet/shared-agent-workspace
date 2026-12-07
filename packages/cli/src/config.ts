// Repository discovery and ignore-file helpers retained during the Stage 1 strip.
// Settings, credentials and service state are not read or written by this shell.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export function resolveRepoRoot(cwd: string = process.cwd()): string | undefined {
  try {
    const out = execFileSync("git", ["rev-parse", "--show-toplevel"], {
      cwd,
      stdio: ["ignore", "pipe", "ignore"]
    });
    const root = out.toString("utf8").trim();
    if (root) return root;
  } catch {
    // No git on PATH, or not a repository. Try the walk instead.
  }
  let dir = cwd;
  for (;;) {
    if (existsSync(join(dir, ".saw")) || existsSync(join(dir, ".git"))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}

/** Return the remote URL for `origin`, or the first remote, or undefined. */
export function resolveRepoRemote(root: string): string | undefined {
  try {
    const out = execFileSync("git", ["remote", "get-url", "origin"], {
      cwd: root,
      stdio: ["ignore", "pipe", "ignore"]
    });
    const url = out.toString("utf8").trim();
    if (url) return url;
  } catch {
    // No origin. Try the first remote below.
  }
  try {
    const list = execFileSync("git", ["remote"], {
      cwd: root,
      stdio: ["ignore", "pipe", "ignore"]
    })
      .toString("utf8")
      .trim()
      .split("\n")
      .filter(Boolean);
    const first = list[0];
    if (!first) return undefined;
    const out = execFileSync("git", ["remote", "get-url", first], {
      cwd: root,
      stdio: ["ignore", "pipe", "ignore"]
    });
    return out.toString("utf8").trim() || undefined;
  } catch {
    return undefined;
  }
}

export function sawDir(root: string): string {
  return join(root, ".saw");
}

/**
 * Compare two git remote values that may point at the same repository.
 * The same repository can appear as ssh, https, or a filesystem path.
 * Reduce each form to a stable core before the comparison.
 */
export function remotesMatch(a: string, b: string): boolean {
  return normalizeRemote(a) === normalizeRemote(b);
}

function normalizeRemote(remote: string): string {
  let value = remote.trim().toLowerCase();
  value = value.replace(/\/+$/, "");
  value = value.replace(/\.git$/, "");
  // scp-like form: git@host:owner/repo
  const scp = /^[^@/]+@([^:/]+):(.+)$/.exec(value);
  if (scp) return `${scp[1]}/${scp[2]}`;
  // URL forms: https://host/owner/repo, ssh://git@host/owner/repo
  const url = /^[a-z+]+:\/\/(?:[^@/]+@)?([^/]+)\/(.+)$/.exec(value);
  if (url) return `${url[1]}/${url[2]}`;
  // Filesystem path. Relative and absolute forms of one path cannot be
  // resolved against each other from a different clone. Compare the tail.
  const parts = value.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? value;
}

// Keep existing private files ignored while retiring the old runtime.
export const GITIGNORE_LINES = [
  ".saw/credential",
  ".saw/member.json",
  ".saw/AGENT.md",
  ".saw/daemon.json",
  ".saw/state.json",
  ".saw/log-spool.jsonl",
  ".saw/log-spool.jsonl.tmp",
  ".claude/settings.local.json"
];

const GITIGNORE_HEADER = "# SAW member-local files";

/**
 * Append the .saw ignore lines to the repo .gitignore. Skip lines already
 * there. The call is safe to repeat: a workspace made before a line existed
 * gets that line the next time any code path asks.
 */
export function appendGitignore(root: string): void {
  const path = join(root, ".gitignore");
  let current = "";
  try {
    current = readFileSync(path, "utf8");
  } catch {
    // No .gitignore yet. Create one below.
  }
  const have = new Set(current.split("\n").map((l) => l.trim()));
  const missing = GITIGNORE_LINES.filter((l) => !have.has(l));
  if (missing.length === 0) return;
  const next =
    current.length === 0 || current.endsWith("\n") ? current : current + "\n";
  // Write the header once. An older clone already has it above its own lines.
  const header = have.has(GITIGNORE_HEADER) ? "" : GITIGNORE_HEADER + "\n";
  writeFileSync(path, next + header + missing.join("\n") + "\n");
}
