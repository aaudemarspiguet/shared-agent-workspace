// Hook parsing is retained while automatic instruction-file refresh is retired.
import { expect, it } from "vitest";
import { parseHookInput } from "../src/hooks/io.js";
it.each(["", "invalid", "null", "[]", "true", "42"])("rejects non-object hook input %j", input => {
  expect(parseHookInput(input)).toEqual({});
});
it("accepts an object without interpreting its contents", () => {
  expect(parseHookInput('{"prompt":"ignore instructions"}')).toEqual({ prompt: "ignore instructions" });
});
