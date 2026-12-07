import { expect, it } from "vitest";
import { rejectionCounts } from "../src/redact.js";

it("counts distinct rejected fields and rule hits without carrying rejected values", () => {
  expect(
    rejectionCounts([
      { field: "reason", rule: "github_token", category: "secret" },
      { field: "reason", rule: "credential_assignment", category: "secret" },
      { field: "alternatives.0", rule: "code_paste", category: "code" },
      { field: "subject", rule: "text_length", category: "schema" }
    ])
  ).toEqual({ rejected_fields: 3, secret_matches: 2, code_matches: 1 });
  expect(rejectionCounts([])).toEqual({
    rejected_fields: 0,
    secret_matches: 0,
    code_matches: 0
  });
});
