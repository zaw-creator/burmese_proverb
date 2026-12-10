import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const RAW = "data/raw/mypro_v5.json";
const URL = "https://huggingface.co/datasets/freococo/myanmar_proverbs_lexicon/resolve/main/mypro_v5.json";

// 1. Download once
if (!existsSync(RAW)) {
  await mkdir("data/raw", { recursive: true });
  const res = await fetch(URL);
  if (!res.ok) throw new Error(`Download failed: ${res.status}`);
  await writeFile(RAW, await res.text());
  console.log("Downloaded", RAW);
}

// 2. Read it (works for a JSON array or one JSON object per line)
const text = await readFile(RAW, "utf8");
let rows;
try { rows = JSON.parse(text); }
catch { rows = text.split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l)); }
console.log("First raw row keys:", Object.keys(rows[0]));

// 3. Reshape into our format
const hf = rows.map((r) => ({
  id: `hf-${r.id}`,
  text: r.proverb?.original?.trim(),
  meaning_my: r.meaning?.my?.spoken ?? r.meaning?.my?.written ?? null,
  meaning_en: r.meaning?.en ?? null,
  source: "https://huggingface.co/datasets/freococo/myanmar_proverbs_lexicon",
  license: "CC0 1.0",
})).filter((p) => p.text);

// 4. Merge with Wiktionary, removing duplicates (ignore spaces when comparing)
const wk = JSON.parse(await readFile("data/wiktionary.json", "utf8"));
const key = (s) => s.replace(/\s+/g, "");
const seen = new Map();
for (const p of [...wk, ...hf]) {
  const k = key(p.text);
  if (!seen.has(k)) seen.set(k, p);
  else {
    // Same proverb in both: fill in any missing meanings
    const old = seen.get(k);
    old.meaning_en ??= p.meaning_en;
    old.meaning_my ??= p.meaning_my;
  }
}
const all = [...seen.values()];

// 5. Save and report
await writeFile("data/proverbs.json", JSON.stringify(all, null, 2));
console.log(`Wiktionary: ${wk.length}, Hugging Face: ${hf.length}, merged: ${all.length}`);
console.log("Missing English meaning:", all.filter((p) => !p.meaning_en).length);
console.log("Missing Burmese meaning:", all.filter((p) => !p.meaning_my).length);
console.log(all[30]);