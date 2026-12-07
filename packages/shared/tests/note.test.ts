import { describe, expect, it } from "vitest";
import {
  NoteSchema,
  anchorId,
  applyNotePatch,
  canonicalHash,
  canonicalJson,
  createRequestHash,
  ExportedNoteSchema,
  type NoteInput
} from "../src/note.js";
import { checkNote, parseNoteJson } from "../src/note-checks.js";

export const id = "01ARZ3NDEKTSV4RRFFQ69G5FAV";
export const otherId = "01ARZ3NDEKTSV4RRFFQ69G5FAW";
export const sha = "a".repeat(40);
function sample() {
  return {
    schema_version: 1,
    id,
    task_id: otherId,
    session_id: id,
    kind: "decision",
    subject: "Keep note requests immutable",
    source: "cli",
    provenance: "agent-approved",
    client_created_at: "2026-12-07T12:00:00Z",
    reason: "Retries must preserve the original identity",
    alternatives: ["Rewrite queued requests"],
    payload: {}
  } satisfies NoteInput;
}

describe("version 1 note format", () => {
  it.each([
    "https://user:pass@example.test:bad/issues/1",
    "https://user:pass@bad host.test/issues/1",
    "https://user:pass@%zz.example.test/issues/1",
    " https://user:pass@example.test:bad/issues/1",
    "\thttps://user:pass@example.test:bad/issues/1",
    "\u0000\u001fhttps://user:pass@example.test:bad/issues/1",
    "\u00a0\u0000https://user:pass@example.test:bad/issues/1",
    "\u2003https://user:pass@example.test:bad/issues/1",
    "h\tttps://user:pass@example.test:bad/issues/1",
    "https:user:pass@example.test:bad/issues/1",
    "https:\\\\user:pass@example.test:bad/issues/1",
    "ftp://user:pass@example.test:bad/issues/1",
    "\u00a0wss:user:pass@example.test:bad/issues/1",
    "\u00a0custom://user:pass@example.test:bad/issues/1"
  ])("rejects malformed URL references across request kinds: %j", (ref) => {
    for (const kind of ["jira", "linear", "gh_issue", "url", "verbal"]) {
      const result = checkNote({ ...sample(), request: { kind, ref } });
      expect(result).toMatchObject({
        ok: false,
        error: "invalid_note",
        issues: [{ field: "request.ref", rule: "request_url", category: "schema" }]
      });
      expect(JSON.stringify(result)).not.toContain("user:pass");
      expect(JSON.stringify(result)).not.toContain("example.test");
    }
  });
  it.each([
    { kind: "jira", ref: "SAW-12" },
    { kind: "linear", ref: "ENG-12" },
    { kind: "gh_issue", ref: "owner/repo#12" },
    { kind: "verbal", ref: "Working doc: revisit this tomorrow" },
    { kind: "verbal", ref: "Meeting: discuss retries" },
    { kind: "verbal", ref: "\u00a0Meeting: discuss retries" },
    { kind: "verbal", ref: "\u2003Meeting: discuss retries" },
    { kind: "verbal", ref: "\u00a0\u0000Meeting: discuss retries" },
    { kind: "verbal", ref: "\u2003Reminder: discuss retries" },
    { kind: "url", ref: " https://example.test/issues/12 " }
  ])("retains identifiers, prose and valid pasted links exactly: %j", (request) => {
    const result = checkNote({ ...sample(), request });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.note).toMatchObject({ request });
  });
  it.each(["2026-12-07T12:00Z", "2026-12-07T12:00.5Z", "2026-12-07T12:00:00+00:00"])(
    "rejects non-UTC-RFC3339 timestamp %s",
    (client_created_at) => {
      expect(checkNote({ ...sample(), client_created_at }).ok).toBe(false);
    }
  );
  it.each([
    "2026-12-07T12:00:00Z",
    "2026-12-07T12:00:00.1Z",
    "2026-12-07T12:00:00.123456Z"
  ])("accepts second and fractional-second timestamps %s", (client_created_at) => {
    expect(checkNote({ ...sample(), client_created_at }).ok).toBe(true);
  });
  it.each([
    " https://user:pass@example.test",
    "\thttps://user:pass@example.test",
    "h\tttps://user:pass@example.test",
    "https:user:pass@example.test",
    " https://example.test/a?access_token=abc",
    " http://example.test/a",
    " ftp://user:pass@example.test/a"
  ])("rejects parser-recognized unsafe links: %j", (ref) => {
    for (const kind of ["url", "gh_issue"]) {
      expect(checkNote({ ...sample(), request: { kind, ref } }).ok).toBe(false);
    }
  });
  it("preserves safe pasted links and non-URL request references exactly", () => {
    for (const request of [
      { kind: "gh_issue", ref: " https://example.test/issues/12 " },
      { kind: "verbal", ref: "Meeting: discuss retries" },
      { kind: "jira", ref: "SAW-12" }
    ]) {
      const result = checkNote({ ...sample(), request });
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.note).toMatchObject({ request: { ref: request.ref } });
    }
  });
  it("requires only the two explicitly defaulted arrays to default", () => {
    expect(NoteSchema.parse(sample())).toMatchObject({ anchors: [], supersedes: [] });
    const missing: Record<string, unknown> = { ...sample() };
    delete missing.alternatives;
    expect(checkNote(missing).ok).toBe(false);
  });
  it.each([
    "decision",
    "dropped",
    "done",
    "question",
    "next_step",
    "take",
    "release",
    "handoff",
    "session_start",
    "session_end"
  ])("accepts the documented %s payload", (kind) => {
    let note: unknown = {
      ...sample(),
      kind,
      alternatives: kind === "decision" ? ["Wait"] : []
    };
    if (kind === "handoff")
      note = {
        ...(note as object),
        payload: {
          reviewed: true,
          checked_at_head: null,
          covered: [],
          sections: { done: [], decided: [], dropped: [], open: [], next: [] }
        }
      };
    if (kind.startsWith("session_")) {
      const base: Record<string, unknown> = { ...(note as object) };
      delete base.reason;
      note = {
        ...base,
        subject: kind === "session_start" ? "Session started" : "Session ended",
        payload: kind === "session_start" ? { started_head: null } : { ended_head: sha }
      };
    }
    expect(checkNote(note)).toMatchObject({ ok: true });
  });
  it.each([
    { schema_version: 2 },
    { kind: "future_kind" },
    { project_id: id },
    { subject: "" },
    { subject: "x".repeat(121) },
    { id: "Z".repeat(26) },
    { commit_sha: "abcd123" },
    { commit_sha: "A".repeat(40) },
    { client_created_at: "2026-12-07T12:00:00+01:00" },
    { reason: "" },
    { alternatives: [] },
    { alternatives: ["a", "b", "c", "d"] },
    { payload: { arbitrary: "data" } },
    { supersedes: [id] }
  ])("rejects invalid or server-owned fields (%j)", (change) => {
    expect(checkNote({ ...sample(), ...change }).ok).toBe(false);
  });
  it("counts Unicode code points and caps the actual encoded bytes", () => {
    expect(checkNote({ ...sample(), subject: "🙂".repeat(120) }).ok).toBe(true);
    expect(checkNote({ ...sample(), subject: "🙂".repeat(121) }).ok).toBe(false);
    const huge = {
      ...sample(),
      kind: "handoff",
      alternatives: [],
      payload: {
        reviewed: false,
        checked_at_head: null,
        covered: [],
        sections: { done: [], decided: [], dropped: [], open: [], next: [] },
        scope: "🙂 ".repeat(7000)
      }
    };
    expect(checkNote(huge)).toMatchObject({ ok: false, error: "payload_too_large" });
    expect(parseNoteJson(" ".repeat(32768) + JSON.stringify(sample()))).toMatchObject({
      ok: false,
      error: "payload_too_large"
    });
  });
  it("reports unsupported Git formats explicitly", () => {
    expect(
      checkNote({
        ...sample(),
        anchors: [
          {
            path: "src/app.ts",
            line_start: 1,
            line_end: 1,
            revision: {
              pending_head: "a".repeat(64),
              worktree_fingerprint: "b".repeat(64)
            }
          }
        ]
      })
    ).toMatchObject({ ok: false, error: "unsupported_git_format" });
    expect(checkNote({ ...sample(), commit_sha: "a".repeat(64) })).toMatchObject({
      ok: false,
      error: "unsupported_git_format"
    });
  });
  it("enforces reason and alternatives by kind and detects a repeated commit subject", () => {
    expect(
      checkNote({ ...sample(), kind: "dropped", reason: undefined, alternatives: [] }).ok
    ).toBe(false);
    expect(checkNote({ ...sample(), kind: "question" }).ok).toBe(false);
    expect(
      checkNote({
        ...sample(),
        kind: "done",
        alternatives: [],
        subject: "  Fix   pickup  ",
        payload: { commit_subject: "fix pickup" }
      }).ok
    ).toBe(false);
    expect(
      checkNote({
        ...sample(),
        kind: "done",
        alternatives: [],
        payload: { commit_subject: "fix pickup" }
      }).ok
    ).toBe(true);
  });
  it.each([
    "/tmp/app.ts",
    "../app.ts",
    "src/../app.ts",
    "C:/app.ts",
    "src\\app.ts",
    "src/\0app.ts",
    "src//app.ts"
  ])("rejects non-repository paths %s", (path) => {
    expect(
      checkNote({
        ...sample(),
        anchors: [{ path, line_start: 1, line_end: 2, revision: { commit_sha: sha } }]
      }).ok
    ).toBe(false);
  });
  it("accepts pending anchors but rejects reversed ranges and mixed revisions", () => {
    const anchor = {
      path: "src/app.ts",
      line_start: 1,
      line_end: 2,
      revision: { pending_head: null, worktree_fingerprint: "b".repeat(64) }
    };
    expect(checkNote({ ...sample(), anchors: [anchor] }).ok).toBe(true);
    expect(checkNote({ ...sample(), anchors: [{ ...anchor, line_end: 0 }] }).ok).toBe(
      false
    );
    expect(
      checkNote({
        ...sample(),
        anchors: [{ ...anchor, revision: { ...anchor.revision, commit_sha: sha } }]
      }).ok
    ).toBe(false);
    expect(anchorId(anchor)).not.toBe(anchorId({ ...anchor, line_end: 3 }));
  });
  it.each([
    "http://example.test/a",
    "https://user:pass@example.test/a",
    "https://example.test/a?token=abc"
  ])("rejects unsafe request URL %s", (ref) => {
    expect(checkNote({ ...sample(), request: { kind: "url", ref } }).ok).toBe(false);
  });
  it("allows ordinary request identifiers and safe HTTPS links", () => {
    for (const request of [
      { kind: "jira", ref: "SAW-12" },
      { kind: "url", ref: "https://example.test/issues/12" }
    ]) {
      expect(checkNote({ ...sample(), request }).ok).toBe(true);
    }
  });
  it("forbids lifecycle prose outside the fixed subject", () => {
    const note = {
      ...sample(),
      kind: "session_start",
      subject: "Session started",
      alternatives: [],
      payload: { started_head: null }
    };
    expect(checkNote(note).ok).toBe(false); // The inherited reason is prohibited.
    const safe: Record<string, unknown> = { ...note };
    delete safe.reason;
    expect(checkNote(safe).ok).toBe(true);
    expect(checkNote({ ...safe, subject: "Working on something personal" }).ok).toBe(
      false
    );
  });
  it("merges a patch then requires a valid complete note; cannot change identity", () => {
    const note = NoteSchema.parse(sample());
    expect(checkNote(applyNotePatch(note, { reason: null })).ok).toBe(false);
    expect(
      checkNote(applyNotePatch(note, { subject: "Keep the original request hash" })).ok
    ).toBe(true);
    expect(() => applyNotePatch(note, { id: otherId } as never)).toThrow();
    const withRequest = NoteSchema.parse({
      ...sample(),
      request: { kind: "verbal", ref: "Author discussion" }
    });
    expect(applyNotePatch(withRequest, { request: null })).not.toHaveProperty("request");
  });
  it("retains future exports as opaque attributed data", () => {
    expect(
      ExportedNoteSchema.parse({
        schema_version: 2,
        id,
        kind: "future",
        source: "future",
        author_id: otherId,
        future: { text: "untrusted" }
      })
    ).toHaveProperty("future");
    expect(checkNote({ ...sample(), schema_version: 2 }).ok).toBe(false);
  });
});

describe("canonical request identity", () => {
  it("sorts object keys recursively while preserving strings and array order", () => {
    expect(canonicalJson({ z: [{ b: 2, a: 1 }], a: " a  b " })).toBe(
      '{"a":" a  b ","z":[{"a":1,"b":2}]}'
    );
    expect(canonicalJson({ "2": 2, "10": 10 })).toBe('{"10":10,"2":2}');
    expect(canonicalHash({ a: 1, b: 2 })).toBe(canonicalHash({ b: 2, a: 1 }));
    expect(canonicalHash([1, 2])).not.toBe(canonicalHash([2, 1]));
    expect(() => canonicalJson(new Array(1))).toThrow("invalid_json");
  });
  it("hashes the original alias and distinguishes defaults from omitted fields", () => {
    const original = sample();
    expect(createRequestHash(original)).not.toBe(
      createRequestHash(NoteSchema.parse(original))
    );
    expect(createRequestHash(original)).not.toBe(
      createRequestHash({ ...original, task_id: id })
    );
    expect(createRequestHash(original)).toBe(createRequestHash({ ...original }));
  });
  it.each([NaN, Infinity, 0.5, undefined, new Date(), { a: undefined }])(
    "rejects non-JSON or non-integer values",
    (value) => {
      expect(() => canonicalJson(value)).toThrow("invalid_json");
    }
  );
});
