// Copy lint: banned phrases + max words per sentence over seed/content/*.json and seed/ar.ts.
// Usage: node scripts/copy-lint.mjs   (exit 1 on any finding)
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const cfg = JSON.parse(readFileSync("seed/banned-phrases.json", "utf8"));
const findings = [];

const check = (where, text) => {
  for (const b of cfg.banned)
    if (text.includes(b)) findings.push(`${where}: banned phrase «${b}»`);
  for (const s of text.split(/[.!؟?\n]+/)) {
    const words = s.trim().split(/\s+/).filter(Boolean).length;
    if (words > cfg.maxWordsPerSentence)
      findings.push(
        `${where}: ${words} words (> ${cfg.maxWordsPerSentence}) «${s.trim()}»`,
      );
  }
};
const walk = (where, v) => {
  if (typeof v === "string") check(where, v);
  else if (Array.isArray(v)) v.forEach((x, i) => walk(`${where}[${i}]`, x));
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v))
      if (!k.startsWith("_")) walk(`${where}.${k}`, x);
};

for (const f of readdirSync("seed/content").filter((n) =>
  n.endsWith(".json"),
)) {
  walk(
    `content/${f}`,
    JSON.parse(readFileSync(join("seed/content", f), "utf8")),
  );
}
// ar.ts: check every double-quoted Arabic string literal
const ar = readFileSync("seed/ar.ts", "utf8");
for (const m of ar.matchAll(/"([^"\n]*[؀-ۿ][^"\n]*)"/g))
  check("seed/ar.ts", m[1]);

if (findings.length) {
  console.error(findings.join("\n"));
  process.exit(1);
}
console.log("copy-lint: ok");
