import { z } from "zod";
import {
  GitShaSchema,
  HandoffPayloadSchema,
  NoteSchema,
  RevisionSchema,
  Sha256Schema,
  UlidSchema,
  UtcTimestampSchema,
  text
} from "./note.js";
import { UnresolvedCommitSchema, VerificationSchema } from "./merge-link.js";
import type { Note, NoteInput } from "./note.js";
import type { RejectionCounts } from "./redact.js";

export const BranchSchema = text(1, 250).refine((name) => {
  // eslint-disable-next-line no-control-regex
  if (/[\s~^:?*[\\\x00-\x1f\x7f]/.test(name)) return false;
  return (
    name !== "@" &&
    !name.startsWith("-") &&
    !name.includes("..") &&
    !name.includes("@{") &&
    name
      .split("/")
      .every(
        (part) =>
          part !== "" &&
          !part.startsWith(".") &&
          !part.endsWith(".") &&
          !part.endsWith(".lock")
      )
  );
}, "branch_name");
export const ResolveTaskRequestSchema = z
  .object({ branch: BranchSchema, proposed_task_id: UlidSchema.optional() })
  .strict();
export const ResolveTaskResponseSchema = z
  .object({
    task_id: UlidSchema,
    branch: BranchSchema,
    accepted_alias: UlidSchema.optional()
  })
  .strict();
export type ResolveTaskRequest = z.infer<typeof ResolveTaskRequestSchema>;
export type ResolveTaskResponse = z.infer<typeof ResolveTaskResponseSchema>;

const metadata = {
  project_id: UlidSchema,
  author_id: UlidSchema,
  created_at: UtcTimestampSchema,
  updated_at: UtcTimestampSchema,
  revision: RevisionSchema,
  edited_at: UtcTimestampSchema.nullable(),
  deleted_at: z.null(),
  visibility: z.literal("team")
};
const metadataSchema = z.object(metadata).strict();
export type StoredNote = Note & z.infer<typeof metadataSchema>;
// Validate the client portion separately to keep strict writer fields strict.
export const StoredNoteSchema = z.unknown().transform((input, ctx): StoredNote => {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    ctx.addIssue({ code: "custom", message: "stored_note" });
    return z.NEVER;
  }
  const body = { ...input } as Record<string, unknown>;
  const server: Record<string, unknown> = {};
  for (const key of Object.keys(metadata)) {
    server[key] = body[key];
    delete body[key];
  }
  const note = NoteSchema.safeParse(body);
  const meta = metadataSchema.safeParse(server);
  if (!note.success || !meta.success) {
    ctx.addIssue({ code: "custom", message: "stored_note" });
    return z.NEVER;
  }
  return { ...note.data, ...meta.data };
});

// These stubs intentionally have no subject, request, anchors or normal payload.
const stubIdentity = {
  id: UlidSchema,
  project_id: UlidSchema,
  author_id: UlidSchema,
  created_at: UtcTimestampSchema,
  updated_at: UtcTimestampSchema,
  revision: RevisionSchema
};
export const DeletedNoteSchema = z
  .object({
    ...stubIdentity,
    create_request_hash: Sha256Schema,
    edited_at: UtcTimestampSchema.nullable(),
    deleted_at: UtcTimestampSchema
  })
  .strict();
export const InvalidatedHandoffSchema = z
  .object({
    ...stubIdentity,
    kind: z.literal("handoff"),
    covered: HandoffPayloadSchema.innerType().shape.covered,
    edited_at: UtcTimestampSchema.nullable(),
    invalidated_at: UtcTimestampSchema,
    invalidation_reason: z.enum(["source_changed", "source_deleted"])
  })
  .strict();
export const NoteRecordSchema = z.union([
  StoredNoteSchema,
  DeletedNoteSchema,
  InvalidatedHandoffSchema
]);
export type NoteRecord = z.infer<typeof NoteRecordSchema>;

export const NotesPageSchema = z
  .object({ items: z.array(NoteRecordSchema), next_cursor: z.string().nullable() })
  .strict();
export const ByCommitRequestSchema = z
  .object({ commits: z.array(GitShaSchema).min(1).max(100) })
  .strict()
  .refine(({ commits }) => new Set(commits).size === commits.length, "unique_commits");
export const ByCommitResponseSchema = z
  .object({
    results: z.array(
      z
        .object({
          commit: GitShaSchema,
          notes: z.array(StoredNoteSchema),
          verification: VerificationSchema
        })
        .strict()
    ),
    unresolved: z.array(UnresolvedCommitSchema)
  })
  .strict();
export const PickupResponseSchema = z
  .object({
    handoff: StoredNoteSchema.nullable().refine(
      (note) => note === null || note.kind === "handoff",
      "handoff_kind"
    ),
    uncovered_notes: z.array(StoredNoteSchema),
    capture_warning: z.string().nullable(),
    verification: VerificationSchema
  })
  .strict();

export interface ApiError {
  error: string;
  message: string; // Fixed server text; never populate from a raw validation exception.
  field?: string;
  counts?: RejectionCounts;
}
export interface OutboxTaskResolution {
  branch: string;
  proposed_task_id: string;
}
export interface NoteEnvelope {
  origin: string;
  project_id: string;
  github_repository_id: string; // Decimal string, never a JavaScript number.
  author_id: string;
  created_at: string;
  expires_at: string;
  note_id: string;
  request_hash: string;
  task_resolution: OutboxTaskResolution;
  request: NoteInput; // Exact original body, before defaults or task alias normalization.
}
