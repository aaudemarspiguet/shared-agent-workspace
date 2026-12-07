import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { appendGitignore, GITIGNORE_LINES, remotesMatch } from "../src/config.js";
let root: string;
beforeEach(() => { root = mkdtempSync(join(tmpdir(), "saw-config-")); });
afterEach(() => rmSync(root, { recursive: true, force: true }));
describe("remotesMatch", () => {
  it("matches the ssh and https forms of one GitHub repo", () => {
    expect(
      remotesMatch("git@github.com:acme/app.git", "https://github.com/acme/app.git")
    ).toBe(true);
  });

  it("ignores a .git suffix and a trailing slash", () => {
    expect(
      remotesMatch("https://github.com/acme/app.git", "https://github.com/acme/app")
    ).toBe(true);
    expect(
      remotesMatch("https://github.com/acme/app/", "https://github.com/acme/app")
    ).toBe(true);
  });

  it("matches relative and absolute paths to one bare repo by tail", () => {
    expect(remotesMatch("../remote.git", "/srv/git/remote.git")).toBe(true);
  });

  it("does not match different repos", () => {
    expect(
      remotesMatch("git@github.com:acme/app.git", "git@github.com:acme/other.git")
    ).toBe(false);
    expect(
      remotesMatch("https://github.com/acme/app.git", "https://gitlab.com/acme/app.git")
    ).toBe(false);
  });
});

describe("appendGitignore", () => {
  it("ignores the per-member files", () => {
    // These two name one member. Git must never carry them to the peer.
    expect(GITIGNORE_LINES).toContain(".saw/member.json");
    expect(GITIGNORE_LINES).toContain(".saw/AGENT.md");
    // The shared file stays committable.
    expect(GITIGNORE_LINES).not.toContain(".saw/config.json");
  });

  it("creates .gitignore with the .saw lines", () => {
    appendGitignore(root);
    const content = readFileSync(join(root, ".gitignore"), "utf8");
    for (const line of GITIGNORE_LINES) {
      expect(content, `line ${line} must appear`).toContain(line);
    }
  });

  it("adds nothing on a second call", () => {
    appendGitignore(root);
    const before = readFileSync(join(root, ".gitignore"), "utf8");
    appendGitignore(root);
    const content = readFileSync(join(root, ".gitignore"), "utf8");
    expect(content).toBe(before);
    expect(content.split(".saw/credential").length - 1).toBe(1);
  });
});
