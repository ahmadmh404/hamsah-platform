import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Candidate paths to the draft note keyword list. The first one resolves from
 * the source file to the repo seed folder so a test runner works whatever the
 * cwd is; the rest cover a compiled build and a process started from the repo
 * root. The first file that exists wins.
 */
function candidatePaths(): string[] {
  const here = typeof __dirname === "string" ? __dirname : process.cwd();
  return [
    resolve(
      here,
      "..",
      "..",
      "..",
      "..",
      "..",
      "..",
      "seed",
      "safety-note-terms.ar.json",
    ),
    resolve(
      here,
      "..",
      "..",
      "..",
      "..",
      "..",
      "seed",
      "safety-note-terms.ar.json",
    ),
    resolve(process.cwd(), "..", "..", "seed", "safety-note-terms.ar.json"),
    resolve(process.cwd(), "seed", "safety-note-terms.ar.json"),
  ];
}

function defaultTermsPath(): string {
  const found = candidatePaths().find((path) => existsSync(path));
  if (!found)
    throw new Error(
      `Safety term list not found. Checked: ${candidatePaths().join(", ")}`,
    );
  return found;
}

/**
 * Loads the draft note keyword list and fails loudly on a missing, malformed
 * or empty file, so a broken screen cannot silently pass submissions (AC-13).
 */
export function loadSafetyTerms(filePath?: string): readonly string[] {
  const path = filePath ?? process.env.SAFETY_TERMS_PATH ?? defaultTermsPath();
  const raw = readFileSync(path, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null)
    throw new Error(`Safety term list at ${path} is not an object`);
  const terms = (parsed as { terms?: unknown }).terms;
  if (!Array.isArray(terms) || terms.length === 0)
    throw new Error(`Safety term list at ${path} has no terms`);
  const cleaned = terms.filter(
    (term): term is string =>
      typeof term === "string" && term.trim().length > 0,
  );
  if (cleaned.length !== terms.length)
    throw new Error(`Safety term list at ${path} contains a non string term`);
  return cleaned;
}
