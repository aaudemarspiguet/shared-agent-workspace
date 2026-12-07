import { z } from "zod";
import {
  GitShaSchema,
  RepositoryPathSchema,
  RevisionSchema,
  Sha256Schema,
  UlidSchema,
  text
} from "./note.js";

export const VerificationSchema = z.enum([
  "provider-reported",
  "client-verified",
  "unverifiable"
]);
export type Verification = z.infer<typeof VerificationSchema>;
// Evidence labels do not prove that the associated prose is correct.
export const AssociationSourceSchema = z.enum([
  "github-webhook",
  "github-catch-up",
  "cli-sync"
]);
export const NoteBindingSchema = z
  .object({
    source_note_revision: RevisionSchema,
    anchor_id: Sha256Schema,
    original_sha: GitShaSchema,
    landed_sha: GitShaSchema,
    path: RepositoryPathSchema,
    line_start: RevisionSchema,
    line_end: RevisionSchema,
    snippet_hash: Sha256Schema.optional(),
    source: z.literal("cli-sync"),
    verification: z.enum(["client-verified", "unverifiable"])
  })
  .strict()
  .refine((binding) => binding.line_end >= binding.line_start, "line_range");
export type NoteBinding = z.infer<typeof NoteBindingSchema>;
export const MergeLinkSchema = z
  .object({
    task_id: UlidSchema,
    pairs: z
      .array(z.object({ original_sha: GitShaSchema, landed_sha: GitShaSchema }).strict())
      .min(1)
      .max(250),
    target_tip: GitShaSchema,
    source: AssociationSourceSchema,
    verification: VerificationSchema
  })
  .strict()
  .superRefine((link, ctx) => {
    if (
      (link.source === "cli-sync" && link.verification === "provider-reported") ||
      (link.source !== "cli-sync" && link.verification === "client-verified")
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["verification"],
        message: "verification_source"
      });
    }
    const originals = link.pairs.map(({ original_sha }) => original_sha);
    if (new Set(originals).size !== originals.length) {
      ctx.addIssue({ code: "custom", path: ["pairs"], message: "duplicate_original" });
    }
  });
export type MergeLink = z.infer<typeof MergeLinkSchema>;
export const UnresolvedCommitSchema = z
  .object({ commit: GitShaSchema, reason: text(1, 280) })
  .strict();
