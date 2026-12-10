import { writeFile } from "node:fs/promises";

const UA = "burmese_proverb/0.1 (https://github.com/zaw-creator/burmese_proverb)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getTitles() {
  const params = new URLSearchParams({
    action: "query", list: "categorymembers",
    cmtitle: "Category:Burmese_proverbs", cmlimit: "500", format: "json",
  });
  const res = await fetch(`https://en.wiktionary.org/w/api.php?${params}`, { headers: { "User-Agent": UA } });
  const json = await res.json();
  return json.query.categorymembers.map((m) => m.title);
}

async function getMeaning(title) {
  const url = `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(title)}`;
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) return null;
  const json = await res.json();
  const defs = (json.my ?? []).flatMap((part) => part.definitions.map((d) => d.definition));
  const clean = defs.map((d) => d.replace(/<[^>]+>/g, "").trim()).filter(Boolean);
  return clean.join("; ") || null;
}

const titles = await getTitles();
const proverbs = [];
for (const [i, title] of titles.entries()) {
  proverbs.push({
    id: `wk-${String(i + 1).padStart(3, "0")}`,
    text: title,
    meaning_en: await getMeaning(title),
    source: `https://en.wiktionary.org/wiki/${encodeURIComponent(title)}`,
    license: "CC BY-SA 4.0",
  });
  await sleep(300);
}

await writeFile("data/wiktionary.json", JSON.stringify(proverbs, null, 2));
console.log(`Saved ${proverbs.length} proverbs`);
console.log(proverbs[0]);