import { describe, expect, it } from "vitest";
import { checkNote, findSmuggledContent, parseNoteJson } from "../src/note-checks.js";
function sample() {
  return {
    schema_version: 1,
    id: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
    task_id: "01ARZ3NDEKTSV4RRFFQ69G5FAW",
    session_id: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
    kind: "decision",
    subject: "Keep the original request",
    source: "cli",
    provenance: "agent",
    client_created_at: "2026-12-07T12:00:00Z",
    reason: "Retries must be stable",
    alternatives: ["Rewrite queued requests"],
    payload: {}
  };
}

describe("supported privacy patterns", () => {
  it.each([
    ["pem_private_key", "-----BEGIN RSA PRIVATE KEY-----"],
    ["github_token", `ghp_${"a".repeat(36)}`],
    ["github_token", `gho_${"a".repeat(36)}`],
    ["github_token", `ghu_${"a".repeat(36)}`],
    ["github_token", `ghs_${"a".repeat(36)}`],
    ["github_token", `ghr_${"a".repeat(36)}`],
    ["github_token", `github_pat_${"a".repeat(40)}`],
    ["aws_access_key", `AKIA${"A".repeat(16)}`],
    ["aws_access_key", `ASIA${"A".repeat(16)}`],
    ["service_key", `sk-proj-${"a".repeat(32)}`],
    ["saw_token", `saw_${"a".repeat(43)}`],
    ["credential_assignment", "api_key=example-credential"],
    ["credential_assignment", "secret: 'hunter2'"],
    ["credential_assignment", "TOKEN=abc"],
    ["credential_assignment", "password=x"]
  ])("rejects %s without echoing the matched text", (rule, value) => {
    const result = checkNote({ ...sample(), reason: value });
    expect(result).toMatchObject({
      ok: false,
      error: "unsafe_content",
      issues: [{ field: "reason", rule, category: "secret" }],
      counts: { secret_matches: 1, rejected_fields: 1 }
    });
    expect(JSON.stringify(result)).not.toContain(value);
  });
  it.each([
    "Discuss the token lifetime",
    "api_key",
    "secret:",
    "password=",
    "ghp_short",
    "AKIA-identifier",
    "sk-short",
    "saw_short"
  ])("accepts negative fixture %s", (reason) => {
    expect(checkNote({ ...sample(), reason }).ok).toBe(true);
  });
  it("documents the accepted limitation: ordinary personal prose can pass", () => {
    expect(
      checkNote({ ...sample(), reason: "I have a private family appointment tomorrow" })
        .ok
    ).toBe(true);
  });
  it("checks nested handoff sections and alternatives", () => {
    const secret = `ghp_${"b".repeat(36)}`;
    expect(checkNote({ ...sample(), alternatives: [secret] })).toMatchObject({
      ok: false,
      issues: [{ field: "alternatives.0" }]
    });
    expect(
      checkNote({
        ...sample(),
        kind: "handoff",
        alternatives: [],
        payload: {
          reviewed: false,
          checked_at_head: null,
          covered: [],
          sections: { done: [], decided: [], dropped: [], open: [], next: [secret] }
        }
      })
    ).toMatchObject({ ok: false, issues: [{ field: "payload.sections.next.0" }] });
  });
  it("returns content-free diagnostics for unknown fields and malformed JSON", () => {
    const marker = "private-field-value";
    const result = checkNote({ ...sample(), [marker]: marker });
    expect(result.ok).toBe(false);
    expect(JSON.stringify(result)).not.toContain(marker);
    expect(parseNoteJson(`{"reason":"${marker}"`)).toMatchObject({
      ok: false,
      error: "not_json"
    });
  });
});

describe("ported code-paste checks", () => {
  const flatten = (text: string) => text.replace(/\s+/g, " ").trim();
  const paste = "```ts\n" + "const x = 1;\n".repeat(30) + "```";
  it.each([
    paste,
    flatten(paste),
    paste.slice(0, -3),
    flatten(paste.slice(0, -3)),
    "``` " + "words ".repeat(100) + "```",
    "a".repeat(512),
    "look: --- a/private.ts",
    "look: +++ b/private.ts",
    "@@ -12,7 +12,9 @@",
    "diff --git a/x b/x"
  ])("detects intact, flattened and truncated code without echoing it", (body) => {
    const verdict = findSmuggledContent(body);
    expect(verdict).not.toBeNull();
    expect(verdict).not.toContain("private.ts");
    expect(verdict).not.toContain("const x");
  });
  it.each([
    "A short snippet: ```\nline\nline\n```",
    "Are the @@ marker and @@ sigil equivalent?",
    "Wrap pastes in ``` next time",
    "Please wrap any paste in ``` first. " + "Settle the branch naming first. ".repeat(20)
  ])("does not misclassify short snippets or prose", (body) => {
    expect(findSmuggledContent(body)).toBeNull();
    expect(findSmuggledContent(flatten(body))).toBeNull();
  });
  it("rejects the entire note containing a diff in an otherwise valid field", () => {
    expect(checkNote({ ...sample(), reason: "look: @@ -1 +1 @@" })).toMatchObject({
      ok: false,
      error: "unsafe_content",
      counts: { code_matches: 1 }
    });
  });
});
