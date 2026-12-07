// Milestone 1 process contract. Later milestones extend this to note delivery.
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runSaw, scratchRepo } from "./helpers.js";
let repo: ReturnType<typeof scratchRepo>;
beforeEach(() => { repo = scratchRepo(); });
afterEach(() => repo.cleanup());
describe("runnable shell", () => {
  it("serves help and version through the real package entry point", () => {
    expect(runSaw(repo.root, ["--help"])).toMatchObject({ status: 0, stderr: "" });
    expect(runSaw(repo.root, ["--version"])).toMatchObject({ status: 0, stdout: "0.1.0\n" });
  });
  it("fails retired commands and unavailable setup without writing files", () => {
    const before = readdirSync(repo.root);
    for (const command of ["up", "join", "invite", "thread", "mcp", "share-relay", "init"]) {
      expect(runSaw(repo.root, [command]).status, command).toBe(2);
    }
    expect(readdirSync(repo.root)).toEqual(before);
  });
  it("ignores old hook payloads, including transcript paths and malformed JSON", () => {
    const transcript = join(repo.root, "private.jsonl");
    writeFileSync(transcript, "private fixture: never read by SAW");
    const before = readdirSync(repo.root);
    for (const event of ["session-start", "prompt-submit", "pre-tool", "stop", "session-end"]) {
      for (const input of ["{invalid", JSON.stringify({ transcript_path: transcript, prompt: "private fixture" })]) {
        expect(runSaw(repo.root, ["hook", event], input)).toEqual({ status: 0, stdout: "", stderr: "" });
      }
    }
    expect(readdirSync(repo.root)).toEqual(before);
  });
});
