#!/usr/bin/env node
import { parseArgs } from "node:util";
import { all, random, today, search } from "../src/index.js";
import { showInBrowser } from "../src/web.js";

const seg = new Intl.Segmenter("my", { granularity: "grapheme" });
const width = (s) => [...seg.segment(s)].length;

function wrap(text, indent = "  ") {
  const max = Math.min(process.stdout.columns || 80, 100) - indent.length;
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if (line && width(line + " " + word) > max) {
      lines.push(line);
      line = word;
    } else {
      line = line ? line + " " + word : word;
    }
  }
  if (line) lines.push(line);
  return lines.map((l) => indent + l).join("\n");
}

function printList(list, lang) {
  if (list.length === 0) {
    console.log("No proverbs found.");
    return;
  }
  for (const p of list) {
    console.log(`\n  ${p.text}`);
    const my = p.meaning_my;
    const en = p.meaning_en;
    if (lang === "my") console.log(wrap(my ?? en ?? ""));
    if (lang === "en") console.log(wrap(en ?? my ?? ""));
    if (lang === "both") {
      if (my) console.log(wrap(my));
      if (en) console.log(wrap(en));
    }
  }
  console.log();
}

const { values } = parseArgs({
  options: {
    all: { type: "boolean" },
    today: { type: "boolean" },
    search: { type: "string", short: "s" },
    count: { type: "string", short: "c", default: "1" },
    lang: { type: "string", short: "l", default: process.env.BURMESE_PROVERB_LANG || "my" },
    json: { type: "boolean" },
    web: { type: "boolean", short: "w" },
    help: { type: "boolean", short: "h" },
  },
});

if (values.help) {
  console.log(`Usage: burmese_proverb [options]

  (no option)        one random proverb
  --today            proverb of the day (same for everyone)
  --all              every proverb
  -s, --search WORD  find proverbs that contain WORD
  -c, --count N      show N random proverbs
  -l, --lang my|en|both   language of the meaning (default: my)
  --json             print JSON (for scripts)
  -w, --web          show the result in your web browser
  -h, --help         show this help`);
  process.exit(0);
}

if (!["my", "en", "both"].includes(values.lang)) {
  console.error("--lang must be my, en or both");
  process.exit(1);
}

let list;
if (values.all) list = all();
else if (values.today) list = [today()];
else if (values.search) list = search(values.search);
else list = random(Number(values.count) || 1);

if (values.web) showInBrowser(list);
else if (values.json) console.log(JSON.stringify(list, null, 2));
else printList(list, values.lang);
