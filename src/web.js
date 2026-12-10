import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";

const escape = (s = "") =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function showInBrowser(list) {
  const cards = list
    .map(
      (p) => `
    <article>
      <h2>${escape(p.text)}</h2>
      ${p.meaning_my ? `<p class="my">${escape(p.meaning_my)}</p>` : ""}
      ${p.meaning_en ? `<p class="en">${escape(p.meaning_en)}</p>` : ""}
      <a href="${escape(p.source)}">source</a>
    </article>`
    )
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="my">
<head>
<meta charset="utf-8">
<title>burmese_proverb</title>
<style>
  body { font-family: "Myanmar Sangam MN", "Noto Sans Myanmar", "Padauk", system-ui, sans-serif;
         max-width: 720px; margin: 40px auto; padding: 0 16px; line-height: 1.9;
         background: #111; color: #eee; }
  article { border-bottom: 1px solid #333; padding: 16px 0; }
  h2 { font-size: 1.6rem; margin: 0 0 8px; }
  .en { color: #aaa; }
  a { color: #6cf; font-size: 0.8rem; }
</style>
</head>
<body>
${cards}
</body>
</html>`;

  const file = join(tmpdir(), "burmese_proverb.html");
  writeFileSync(file, html);

  const opener =
    process.platform === "darwin" ? "open" :
    process.platform === "win32" ? "explorer" : "xdg-open";
  const child = spawn(opener, [file], { stdio: "ignore", detached: true });
  child.on("error", () => console.log(`Open this file in your browser: ${file}`));
  child.unref();
  console.log(`Saved ${list.length} proverb(s) to ${file}`);
}
