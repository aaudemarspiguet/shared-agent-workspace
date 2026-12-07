import { describe, expect, it } from "vitest";
import { countChangedFiles } from "../src/hooks/summary.js";
describe("countChangedFiles", () => {
  it("skips SAW paths, ignored files, and blank lines", () => {
    const porcelain = [
      "?? .saw/",
      "?? .claude/settings.json",
      "?? .gitignore",
      " M .saw/config.json",
      "!! dist/bundle.js",
      " M src/app.ts",
      "A  src/new.ts",
      ""
    ].join("\n");
    expect(countChangedFiles(porcelain)).toBe(2);
  });

  it("counts a rename once, under its new path", () => {
    expect(countChangedFiles("R  src/old.ts -> src/new.ts")).toBe(1);
    expect(countChangedFiles("R  .saw/a.json -> .saw/b.json")).toBe(0);
  });

  it("counts a path that git quoted", () => {
    expect(countChangedFiles('?? "src/a file.ts"')).toBe(1);
  });

  it("reads a path after a two-letter status", () => {
    expect(countChangedFiles("MM src/app.ts")).toBe(1);
  });

  it("returns 0 for empty output", () => {
    expect(countChangedFiles("")).toBe(0);
  });
});
