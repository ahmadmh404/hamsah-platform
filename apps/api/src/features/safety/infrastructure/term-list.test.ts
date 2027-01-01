import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadSafetyTerms } from "./term-list";

function tempFile(name: string, content: string): string {
  const dir = mkdtempSync(join(tmpdir(), "safety-terms-"));
  const path = join(dir, name);
  writeFileSync(path, content, "utf8");
  return path;
}

describe("loadSafetyTerms", () => {
  it("loads the draft list from the repo seed folder and it is non empty (AC-2, AC-13)", () => {
    const terms = loadSafetyTerms();
    expect(terms.length).toBeGreaterThan(0);
    expect(terms).toContain("انتحار");
  });

  it("fails loudly when the file is missing (AC-13)", () => {
    expect(() =>
      loadSafetyTerms(join(tmpdir(), "no-such-terms-file.json")),
    ).toThrow();
  });

  it("fails loudly when the list is empty, malformed or has a non string term (AC-13)", () => {
    expect(() =>
      loadSafetyTerms(tempFile("empty.json", JSON.stringify({ terms: [] }))),
    ).toThrow(/no terms/);
    expect(() => loadSafetyTerms(tempFile("bad.json", "{ not json"))).toThrow();
    expect(() =>
      loadSafetyTerms(
        tempFile("nonstring.json", JSON.stringify({ terms: ["دم", 5] })),
      ),
    ).toThrow(/non string/);
    expect(() =>
      loadSafetyTerms(tempFile("notobject.json", JSON.stringify([]))),
    ).toThrow(/no terms/);
  });

  it("accepts a valid custom list", () => {
    expect(
      loadSafetyTerms(
        tempFile("valid.json", JSON.stringify({ terms: ["دم", "نزيف"] })),
      ),
    ).toEqual(["دم", "نزيف"]);
  });
});
