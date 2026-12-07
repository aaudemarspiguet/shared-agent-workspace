import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ByCommitRequestSchema,
  DeletedNoteSchema,
  InvalidatedHandoffSchema,
  NoteRecordSchema,
  PickupResponseSchema,
  ResolveTaskRequestSchema,
  ResolveTaskResponseSchema
} from "../src/api.js";
import { MergeLinkSchema, NoteBindingSchema } from "../src/merge-link.js";
import { NoteSchema } from "../src/note.js";

const id = "01ARZ3NDEKTSV4RRFFQ69G5FAV";
const alias = "01ARZ3NDEKTSV4RRFFQ69G5FAW";
const sha = "a".repeat(40);
const time = "2026-12-07T12:00:00Z";
const identity = {
  id,
  project_id: id,
  author_id: id,
  created_at: time,
  updated_at: time,
  revision: 2,
  edited_at: time
};
const note = NoteSchema.parse({
  schema_version: 1,
  id,
  task_id: alias,
  session_id: id,
  kind: "decision",
  subject: "Keep the original request",
  source: "cli",
  provenance: "agent",
  client_created_at: time,
  reason: "Retries must be stable",
  alternatives: ["Rewrite queued requests"],
  payload: {}
});
const stored = { ...note, ...identity, deleted_at: null, visibility: "team" };

describe("shared note API contracts", () => {
  it.each([
    "feature./work",
    "feature/work.",
    "feature/.hidden",
    "feature/topic.lock",
    "feature.lock/work",
    "feature..topic/work",
    "main"
  ])("matches Git branch-name validity for %s", (branch) => {
    const git = spawnSync("git", ["check-ref-format", "--branch", branch], {
      encoding: "utf8"
    });
    expect(git.error).toBeUndefined();
    expect(ResolveTaskRequestSchema.safeParse({ branch }).success).toBe(git.status === 0);
  });
  it("accepts offline proposals and returns a canonical task and immutable alias", () => {
    expect(
      ResolveTaskRequestSchema.parse({ branch: "feature/notes", proposed_task_id: alias })
    ).toHaveProperty("proposed_task_id", alias);
    expect(
      ResolveTaskResponseSchema.parse({
        branch: "feature/notes",
        task_id: id,
        accepted_alias: alias
      })
    ).toHaveProperty("task_id", id);
    expect(ResolveTaskRequestSchema.safeParse({ branch: "-invalid" }).success).toBe(
      false
    );
    expect(
      ResolveTaskRequestSchema.safeParse({ branch: "feature/.hidden" }).success
    ).toBe(false);
  });
  it("separates server fields from the strict create request", () => {
    expect(NoteRecordSchema.safeParse(stored).success).toBe(true);
    expect(NoteSchema.safeParse(stored).success).toBe(false);
    expect(
      NoteRecordSchema.safeParse({ ...stored, arbitrary: "not allowed" }).success
    ).toBe(false);
    expect(NoteRecordSchema.safeParse({ ...stored, visibility: "public" }).success).toBe(
      false
    );
  });
  it("uses content-free deletion and handoff invalidation stubs", () => {
    const deleted = {
      ...identity,
      create_request_hash: "b".repeat(64),
      deleted_at: time
    };
    const invalidated = {
      ...identity,
      kind: "handoff",
      covered: [{ id: alias, revision: 1 }],
      invalidated_at: time,
      invalidation_reason: "source_deleted"
    };
    expect(DeletedNoteSchema.safeParse(deleted).success).toBe(true);
    expect(NoteRecordSchema.safeParse(deleted).success).toBe(true);
    expect(InvalidatedHandoffSchema.safeParse(invalidated).success).toBe(true);
    expect(NoteRecordSchema.safeParse(invalidated).success).toBe(true);
    for (const stub of [deleted, invalidated]) {
      expect(
        NoteRecordSchema.safeParse({ ...stub, subject: "old private prose" }).success
      ).toBe(false);
      expect(
        NoteRecordSchema.safeParse({ ...stub, payload: { sections: {} } }).success
      ).toBe(false);
    }
    expect(
      PickupResponseSchema.safeParse({
        handoff: invalidated,
        uncovered_notes: [],
        capture_warning: null,
        verification: "unverifiable"
      }).success
    ).toBe(false);
    expect(
      PickupResponseSchema.safeParse({
        handoff: stored,
        uncovered_notes: [],
        capture_warning: null,
        verification: "unverifiable"
      }).success
    ).toBe(false);
  });
  it("binds associations to a source revision and anchor identity", () => {
    const binding = {
      source_note_revision: 2,
      anchor_id: "b".repeat(64),
      original_sha: sha,
      landed_sha: "c".repeat(40),
      path: "src/app.ts",
      line_start: 1,
      line_end: 2,
      source: "cli-sync",
      verification: "client-verified"
    };
    expect(NoteBindingSchema.safeParse(binding).success).toBe(true);
    const missingRevision: Record<string, unknown> = { ...binding };
    const missingAnchor: Record<string, unknown> = { ...binding };
    delete missingRevision.source_note_revision;
    delete missingAnchor.anchor_id;
    expect(NoteBindingSchema.safeParse(missingRevision).success).toBe(false);
    expect(NoteBindingSchema.safeParse(missingAnchor).success).toBe(false);
    expect(NoteBindingSchema.safeParse({ ...binding, line_end: 0 }).success).toBe(false);
    expect(NoteBindingSchema.safeParse({ ...binding, snippet: "code" }).success).toBe(
      false
    );
  });
  it("rejects duplicate commit queries and mismatched verification sources", () => {
    expect(ByCommitRequestSchema.safeParse({ commits: [sha] }).success).toBe(true);
    expect(ByCommitRequestSchema.safeParse({ commits: [sha, sha] }).success).toBe(false);
    expect(ByCommitRequestSchema.safeParse({ commits: [] }).success).toBe(false);
    const link = {
      task_id: id,
      pairs: [{ original_sha: sha, landed_sha: sha }],
      target_tip: sha,
      source: "github-webhook",
      verification: "provider-reported"
    };
    expect(MergeLinkSchema.safeParse(link).success).toBe(true);
    expect(
      MergeLinkSchema.safeParse({ ...link, verification: "client-verified" }).success
    ).toBe(false);
  });
  it("publishes all ten strict kind variants with code-point string limits", () => {
    const schema = JSON.parse(
      readFileSync(new URL("../../../spec/note.v1.json", import.meta.url), "utf8")
    );
    expect(schema.$id).toBe("urn:saw:note:v1");
    const variants = schema.definitions.NoteV1.anyOf;
    expect(variants).toHaveLength(10);
    for (const variant of variants) {
      expect(variant.additionalProperties).toBe(false);
      expect(variant.required).toContain("alternatives");
      expect(variant.required).not.toContain("anchors");
      if (variant.properties.subject.const === undefined) {
        expect(variant.properties.subject).toMatchObject({
          type: "string",
          minLength: 1,
          maxLength: 120
        });
      }
    }
  });
});
