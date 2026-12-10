import { readFileSync } from "node:fs";

const proverbs = JSON.parse(
  readFileSync(new URL("../data/proverbs.json", import.meta.url), "utf8")
);

export function all() {
  return proverbs;
}

export function random(count = 1) {
  const copy = [...proverbs];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export function today(date = new Date()) {
  const day = Math.floor(date.getTime() / 86_400_000);
  return proverbs[day % proverbs.length];
}

export function search(word) {
  const w = word.toLowerCase();
  return proverbs.filter((p) =>
    [p.text, p.meaning_en, p.meaning_my].some((f) => f?.toLowerCase().includes(w))
  );
}