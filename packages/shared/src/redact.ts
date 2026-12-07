// Diagnostics only. Unsafe notes are rejected whole, never redacted and sent.
export interface RejectionCounts {
  rejected_fields: number;
  secret_matches: number;
  code_matches: number;
}
export interface NoteIssue {
  field: string;
  rule: string;
  category: "schema" | "secret" | "code";
}
export function rejectionCounts(issues: readonly NoteIssue[]): RejectionCounts {
  return {
    rejected_fields: new Set(issues.map(({ field }) => field)).size,
    secret_matches: issues.filter(({ category }) => category === "secret").length,
    code_matches: issues.filter(({ category }) => category === "code").length
  };
}
