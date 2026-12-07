import { createHash } from "node:crypto";
import { z } from "zod";

export const MAX_NOTE_BYTES = 32 * 1024;
export const NOTE_KINDS = [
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
] as const;
export const NoteKindSchema = z.enum(NOTE_KINDS);
export const UlidSchema = z.string().regex(/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/);
export const GitShaSchema = z.string().regex(/^[0-9a-f]{40}$/);
export const Sha256Schema = z.string().regex(/^[0-9a-f]{64}$/);
export const UtcTimestampSchema = z
  .string()
  .datetime()
  .regex(/T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/);
export const RevisionSchema = z.number().int().min(1).max(Number.MAX_SAFE_INTEGER);

// JSON Schema length is measured in code points; Zod 3's string.max uses UTF-16.
// The generator reads this same metadata instead of emitting different limits.
export const textLimits = new WeakMap<object, { minLength: number; maxLength: number }>();
export function text(minLength: number, maxLength: number) {
  const schema = z.string().superRefine((value, ctx) => {
    const length = Array.from(value).length;
    if (length < minLength || length > maxLength) {
      ctx.addIssue({ code: "custom", message: "text_length" });
    }
  });
  textLimits.set(schema._def, { minLength, maxLength });
  return schema;
}

export const RepositoryPathSchema = text(1, 512).refine(
  (path) =>
    !path.startsWith("/") &&
    !path.includes("\\") &&
    !path.includes("\0") &&
    !/^[A-Za-z]:/.test(path) &&
    path.split("/").every((part) => part !== ".." && part !== "." && part !== ""),
  "repository_path"
);
const line = z.number().int().min(1).max(Number.MAX_SAFE_INTEGER);
export const AnchorSchema = z
  .object({
    path: RepositoryPathSchema,
    line_start: line,
    line_end: line,
    revision: z.union([
      z.object({ commit_sha: GitShaSchema }).strict(),
      z
        .object({
          pending_head: GitShaSchema.nullable(),
          worktree_fingerprint: Sha256Schema
        })
        .strict()
    ]),
    snippet_hash: Sha256Schema.optional()
  })
  .strict()
  .refine((anchor) => anchor.line_end >= anchor.line_start, "line_range");
export type Anchor = z.infer<typeof AnchorSchema>;

export const RequestSchema = z
  .object({
    kind: z.enum(["jira", "linear", "gh_issue", "url", "verbal"]),
    ref: text(1, 300)
  })
  .strict()
  .superRefine((request, ctx) => {
    let url: URL;
    try {
      url = new URL(request.ref);
    } catch {
      // Ignore pasted whitespace/controls for detection only; retain the original ref.
      const candidate = request.ref
        .replace(/[\t\n\r]/g, "")
        .replace(/^[\s\x00-\x20]+/, ""); // eslint-disable-line no-control-regex
      if (
        request.kind === "url" ||
        /^(?:(?:https?|ftp|wss?|file):|[a-z][a-z0-9+.-]*:[/\\]{2})/i.test(candidate)
      ) {
        ctx.addIssue({ code: "custom", path: ["ref"], message: "request_url" });
      }
      return;
    }
    // Use the parser's URL recognition without rewriting the original reference.
    // Non-URL pointers such as "Meeting: discuss retries" remain valid metadata.
    if (
      request.kind !== "url" &&
      url.protocol !== "http:" &&
      url.protocol !== "https:" &&
      !url.href.startsWith(url.protocol + "//")
    )
      return;
    try {
      const secretQuery = [...url.searchParams].some(
        ([key, value]) =>
          /^(?:api[_-]?key|secret|token|password|access_token|authorization)$/i.test(
            key
          ) && value !== ""
      );
      if (url.protocol !== "https:" || url.username || url.password || secretQuery)
        throw new Error();
    } catch {
      ctx.addIssue({ code: "custom", path: ["ref"], message: "request_url" });
    }
  });

const empty = z.object({}).strict();
const coverage = z.object({ id: UlidSchema, revision: RevisionSchema }).strict();
const entries = z.array(text(1, 280)).max(30);
export const HandoffPayloadSchema = z
  .object({
    reviewed: z.boolean(),
    checked_at_head: GitShaSchema.nullable(),
    covered: z.array(coverage).max(30),
    sections: z
      .object({
        done: entries,
        decided: entries,
        dropped: entries,
        open: entries,
        next: entries
      })
      .strict(),
    to: text(1, MAX_NOTE_BYTES).optional(),
    scope: text(1, MAX_NOTE_BYTES).optional()
  })
  .strict()
  .superRefine((payload, ctx) => {
    if (new Set(payload.covered.map(({ id }) => id)).size !== payload.covered.length) {
      ctx.addIssue({ code: "custom", path: ["covered"], message: "duplicate_coverage" });
    }
  });

const base = {
  schema_version: z.literal(1),
  id: UlidSchema,
  task_id: UlidSchema,
  session_id: UlidSchema,
  subject: text(1, 120),
  source: z.enum(["cli", "hook"]),
  provenance: z.enum(["agent", "human", "agent-approved"]),
  client_created_at: UtcTimestampSchema,
  alternatives: z.array(text(1, 280)).max(0),
  anchors: z.array(AnchorSchema).max(8).default([]),
  supersedes: z.array(UlidSchema).max(8).default([]),
  commit_sha: GitShaSchema.optional()
};
const outcome = {
  ...base,
  reason: text(1, 280).optional(),
  request: RequestSchema.optional(),
  entire_checkpoint: text(1, 200).optional()
};
const variants = [
  z
    .object({
      ...outcome,
      kind: z.literal("decision"),
      reason: text(1, 280),
      alternatives: z.array(text(1, 280)).min(1).max(3),
      payload: empty
    })
    .strict(),
  z
    .object({
      ...outcome,
      kind: z.literal("dropped"),
      reason: text(1, 280),
      payload: empty
    })
    .strict(),
  z
    .object({
      ...outcome,
      kind: z.literal("done"),
      payload: z.object({ commit_subject: text(1, MAX_NOTE_BYTES).optional() }).strict()
    })
    .strict(),
  z.object({ ...outcome, kind: z.literal("question"), payload: empty }).strict(),
  z.object({ ...outcome, kind: z.literal("next_step"), payload: empty }).strict(),
  z.object({ ...outcome, kind: z.literal("take"), payload: empty }).strict(),
  z.object({ ...outcome, kind: z.literal("release"), payload: empty }).strict(),
  z
    .object({ ...outcome, kind: z.literal("handoff"), payload: HandoffPayloadSchema })
    .strict(),
  z
    .object({
      ...base,
      kind: z.literal("session_start"),
      subject: z.literal("Session started"),
      anchors: z.array(AnchorSchema).max(0).default([]),
      supersedes: z.array(UlidSchema).max(0).default([]),
      payload: z.object({ started_head: GitShaSchema.nullable() }).strict()
    })
    .strict(),
  z
    .object({
      ...base,
      kind: z.literal("session_end"),
      subject: z.literal("Session ended"),
      anchors: z.array(AnchorSchema).max(0).default([]),
      supersedes: z.array(UlidSchema).max(0).default([]),
      payload: z.object({ ended_head: GitShaSchema.nullable() }).strict()
    })
    .strict()
] as const;

const normalize = (value: string) => value.replace(/\s+/gu, " ").trim().toLowerCase();
export const NoteSchema = z
  .discriminatedUnion("kind", [...variants])
  .superRefine((note, ctx) => {
    if (
      note.supersedes.includes(note.id) ||
      new Set(note.supersedes).size !== note.supersedes.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["supersedes"],
        message: "invalid_supersedes"
      });
    }
    if (
      note.kind === "done" &&
      note.payload.commit_subject !== undefined &&
      normalize(note.subject) === normalize(note.payload.commit_subject)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["subject"],
        message: "repeated_commit_subject"
      });
    }
  });
export type Note = z.infer<typeof NoteSchema>;
export type NoteInput = z.input<typeof NoteSchema>;

export const NotePatchSchema = z
  .object({
    subject: text(1, 120).optional(),
    reason: text(1, 280).nullable().optional(),
    alternatives: z.array(text(1, 280)).max(3).optional(),
    request: RequestSchema.nullable().optional(),
    anchors: z.array(AnchorSchema).max(8).optional(),
    supersedes: z.array(UlidSchema).max(8).optional(),
    payload: z.record(z.unknown()).optional(),
    entire_checkpoint: text(1, 200).nullable().optional()
  })
  .strict();
export type NotePatch = z.infer<typeof NotePatchSchema>;

/** Merge only. The caller must check the complete result before storage/upload. */
export function applyNotePatch(note: Note, patch: NotePatch): unknown {
  const result: Record<string, unknown> = { ...note };
  for (const [key, value] of Object.entries(NotePatchSchema.parse(patch))) {
    if (value === null) delete result[key];
    else if (value !== undefined) result[key] = value;
  }
  return result;
}

/** Sort keys without rebuilding objects (integer-like keys also stay sorted). */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value === "boolean" || typeof value === "string")
    return JSON.stringify(value);
  if (typeof value === "number" && Number.isSafeInteger(value))
    return JSON.stringify(value);
  if (Array.isArray(value)) return `[${Array.from(value, canonicalJson).join(",")}]`;
  if (
    typeof value === "object" &&
    value !== null &&
    Object.getPrototypeOf(value) === Object.prototype
  ) {
    return `{${Object.keys(value)
      .sort()
      .map(
        (key) =>
          `${JSON.stringify(key)}:${canonicalJson((value as Record<string, unknown>)[key])}`
      )
      .join(",")}}`;
  }
  throw new Error("invalid_json");
}
export function canonicalHash(value: unknown): string {
  return createHash("sha256").update(canonicalJson(value), "utf8").digest("hex");
}
/** Hash the original request, not the parsed/defaulted or alias-normalized note. */
export function createRequestHash(value: unknown): string {
  NoteSchema.parse(value);
  return canonicalHash(value);
}
export const anchorId = (anchor: Anchor): string =>
  canonicalHash(AnchorSchema.parse(anchor));

/** Future exports remain opaque attributed data, never trusted instructions. */
export const ExportedNoteSchema = z
  .object({
    schema_version: RevisionSchema,
    id: UlidSchema,
    kind: z.string(),
    author_id: UlidSchema,
    source: z.string()
  })
  .passthrough();
