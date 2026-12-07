import { expect, it } from "vitest";
import { renderAgentMd } from "../src/templates/agent-md.js";
it("does not tell agents to use the retired tool surface", () => {
  const text = renderAgentMd();
  expect(text).toContain("not available yet");
  expect(text).not.toMatch(/room_post|work_log|MCP/);
});
