import { expect, it } from "vitest";
import { readIntegrationHealth } from "../src/hooks/health.js";
it("does not report an unfinished integration as healthy", () => {
  expect(readIntegrationHealth("/unused")).toMatchObject({ available: false });
});
