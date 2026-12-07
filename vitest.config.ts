// Discover live workspace directories, excluding README files and retired empty folders.
import { existsSync, readdirSync } from "node:fs";
import { defineConfig } from "vitest/config";
const projects = ["packages", "tests"].flatMap(base =>
  readdirSync(base, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && existsSync(`${base}/${entry.name}/package.json`))
    .map(entry => `${base}/${entry.name}`)
);
export default defineConfig({ test: { projects } });
