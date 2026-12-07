import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ignoreOverride, zodToJsonSchema } from "zod-to-json-schema";
import { NoteSchema, textLimits } from "../src/note.js";

export const noteJsonSchema = {
  ...zodToJsonSchema(NoteSchema, {
    name: "NoteV1",
    target: "jsonSchema7",
    $refStrategy: "none",
    override: (definition) => {
      const limits = textLimits.get(definition);
      return limits ? { type: "string" as const, ...limits } : ignoreOverride;
    }
  }),
  $id: "urn:saw:note:v1",
  description:
    "SAW version 1 client note. Also apply the semantic, byte-size and privacy checks in notes-v1.md; JSON Schema alone is insufficient."
};

const target = new URL("../../../spec/note.v1.json", import.meta.url);
const encoded = `${JSON.stringify(noteJsonSchema, null, 2)}\n`;
if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8") !== encoded)
    throw new Error("Generated note schema is out of date; run npm run spec:build");
} else {
  mkdirSync(fileURLToPath(new URL(".", target)), { recursive: true });
  writeFileSync(target, encoded, "utf8");
}
