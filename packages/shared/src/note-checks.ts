import { MAX_NOTE_BYTES, NoteSchema, canonicalJson, type Note } from "./note.js";
import { rejectionCounts, type NoteIssue, type RejectionCounts } from "./redact.js";
import type { ZodIssue } from "zod";

export const SECRET_RULES = [
  { rule: "pem_private_key", pattern: /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/ },
  {
    rule: "github_token",
    pattern: /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/
  },
  { rule: "aws_access_key", pattern: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/ },
  { rule: "service_key", pattern: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  // Stage 1 SAW tokens: saw_ + 32 random bytes encoded as unpadded base64url.
  { rule: "saw_token", pattern: /\bsaw_[A-Za-z0-9_-]{43}(?![A-Za-z0-9_-])/ },
  {
    rule: "credential_assignment",
    pattern: /\b(?:api[_-]?key|secret|token|password)\s*[:=]\s*["']?[^\s"'`,;\]}]+/i
  }
] as const;

export type NoteCheckResult =
  | { ok: true; note: Note }
  | {
      ok: false;
      error:
        | "invalid_note"
        | "not_json"
        | "payload_too_large"
        | "unsafe_content"
        | "unsupported_git_format";
      issues: NoteIssue[];
      counts: RejectionCounts;
    };
function rejected(
  error: Extract<NoteCheckResult, { ok: false }>["error"],
  issues: NoteIssue[]
): NoteCheckResult {
  return { ok: false, error, issues, counts: rejectionCounts(issues) };
}

/** All paths come from the strict parsed schema; unknown user keys are not echoed. */
export function checkNote(input: unknown): NoteCheckResult {
  try {
    const encoded = JSON.stringify(input);
    if (encoded === undefined) throw new Error();
    if (Buffer.byteLength(encoded, "utf8") > MAX_NOTE_BYTES) {
      return rejected("payload_too_large", [
        { field: "$", rule: "encoded_bytes", category: "schema" }
      ]);
    }
    canonicalJson(input); // Reject non-JSON JS values instead of silently normalizing them.
  } catch {
    return rejected("not_json", [{ field: "$", rule: "json", category: "schema" }]);
  }
  const parsed = NoteSchema.safeParse(input);
  if (!parsed.success) {
    const flatten = (issue: ZodIssue): ZodIssue[] =>
      issue.code === "invalid_union"
        ? issue.unionErrors.flatMap((error) => error.issues.flatMap(flatten))
        : [issue];
    const schemaIssues = parsed.error.issues.flatMap(flatten);
    const issues = schemaIssues.map((issue): NoteIssue => ({
      field: issue.path.length ? issue.path.join(".") : "$",
      rule: issue.code === "custom" ? issue.message : issue.code,
      category: "schema"
    }));
    // SHA-256 Git repositories are unsupported, rather than silently abbreviated.
    const unsupported = schemaIssues.some((issue) => {
      const key = issue.path.at(-1);
      if (
        ![
          "commit_sha",
          "pending_head",
          "checked_at_head",
          "started_head",
          "ended_head"
        ].includes(String(key))
      )
        return false;
      let value: unknown = input;
      for (const part of issue.path)
        value = (value as Record<string | number, unknown>)?.[part];
      return typeof value === "string" && /^[0-9a-f]{64}$/i.test(value);
    });
    return rejected(unsupported ? "unsupported_git_format" : "invalid_note", issues);
  }
  const issues: NoteIssue[] = [];
  function scan(value: unknown, field: string): void {
    if (typeof value === "string") {
      for (const { rule, pattern } of SECRET_RULES) {
        if (pattern.test(value)) issues.push({ field, rule, category: "secret" });
      }
      if (findSmuggledContent(value))
        issues.push({ field, rule: "code_paste", category: "code" });
    } else if (Array.isArray(value)) {
      value.forEach((entry, index) => scan(entry, `${field}.${index}`));
    } else if (typeof value === "object" && value !== null) {
      for (const [key, entry] of Object.entries(value))
        scan(entry, field === "$" ? key : `${field}.${key}`);
    }
  }
  scan(parsed.data, "$");
  return issues.length
    ? rejected("unsafe_content", issues)
    : { ok: true, note: parsed.data };
}

export function parseNoteJson(encoded: string): NoteCheckResult {
  if (Buffer.byteLength(encoded, "utf8") > MAX_NOTE_BYTES) {
    return rejected("payload_too_large", [
      { field: "$", rule: "encoded_bytes", category: "schema" }
    ]);
  }
  try {
    return checkNote(JSON.parse(encoded));
  } catch {
    return rejected("not_json", [{ field: "$", rule: "json", category: "schema" }]);
  }
}

// The existing code-paste detector is ported below, including flattened and
// unterminated-fence handling. Its descriptive return value never includes text.
// PORTED DETECTOR
const MAX_FENCE_LINES = 20;

const MAX_FLAT_FENCE_CHARS = 400;

const DIFF_MARKERS: RegExp[] = [
  /--- a\//,
  /\+\+\+ b\//,
  /@@ -\d+(?:,\d+)? \+\d+(?:,\d+)? @@/,
  /(?:^|\s)diff --git /
];

function estimateFlatLines(flat: string): number {
  return (flat.match(/[;{}]/g)?.length ?? 0) + 1;
}

function measureFencePayload(inner: string): string | null {
  const firstBreak = inner.indexOf("\n");
  if (firstBreak !== -1) {
    const lines = inner.slice(firstBreak + 1).split("\n").length;
    return lines > MAX_FENCE_LINES ? `code fence with ${lines} lines` : null;
  }
  const flat = inner.trim();
  const estimated = estimateFlatLines(flat);
  if (estimated > MAX_FENCE_LINES) {
    return `flattened code fence, about ${estimated} lines`;
  }
  if (flat.length > MAX_FLAT_FENCE_CHARS) {
    return `flattened code fence with ${flat.length} chars`;
  }
  return null;
}

function measureUnterminatedTail(tail: string): string | null {
  const flat = tail.trim();
  const estimated = estimateFlatLines(flat.replace(/\s+/g, " "));
  if (estimated <= MAX_FENCE_LINES) return null;
  return measureFencePayload(tail);
}

export function findSmuggledContent(body: string): string | null {
  const fence = /```([\s\S]*?)```/g;
  let m: RegExpExecArray | null;
  while ((m = fence.exec(body)) !== null) {
    const verdict = measureFencePayload(m[1] ?? "");
    if (verdict) return verdict;
  }
  const markers = body.match(/```/g)?.length ?? 0;
  if (markers % 2 === 1) {
    const verdict = measureUnterminatedTail(body.slice(body.lastIndexOf("```") + 3));
    if (verdict) return verdict;
  }
  if (DIFF_MARKERS.some((re) => re.test(body))) {
    return "unified diff markers";
  }
  if (/[A-Za-z0-9+/=]{512,}/.test(body)) {
    return "base64 run over 512 chars";
  }
  return null;
}
