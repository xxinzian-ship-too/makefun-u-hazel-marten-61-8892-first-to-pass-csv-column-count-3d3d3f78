import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const inputNames = readdirSync(inputDir)
  .filter((name) => name.endsWith(".in"))
  .sort();

if (inputNames.length === 0) {
  throw new Error(`No .in file found in ${inputDir}`);
}

const inputName = inputNames[0] as string;
const raw = readFileSync(join(inputDir, inputName), "utf8");

// Empty file produces no lines. A trailing newline terminates the last
// line instead of starting an extra one, so drop the final empty segment
// that String.split would otherwise create for it.
let lines: string[];
if (raw.length === 0) {
  lines = [];
} else {
  lines = raw.split("\n");
  if (raw.endsWith("\n")) {
    lines.pop();
  }
  // Tolerate CRLF input by removing a carriage return at each line end.
  lines = lines.map((line) => (line.endsWith("\r") ? line.slice(0, -1) : line));
}

// Count the CSV fields on one line: commas separate fields only when
// they appear outside a double-quoted section. Inside such a section a
// doubled "" is a literal quote and does not close the section.
// Boundary case: an empty line still counts as one (empty) field.
function countFields(line: string): number {
  let commas = 0;
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];

    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i++; // skip the second quote of the escaped pair
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      commas++;
    }
  }

  return commas + 1;
}

const results = lines.map((line) => String(countFields(line)));

if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}

const outputName = inputName.slice(0, -".in".length) + ".out";
const outputText = results.length === 0 ? "" : results.join("\n") + "\n";
writeFileSync(join(outputDir, outputName), outputText, "utf8");
