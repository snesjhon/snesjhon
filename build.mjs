// Zero-dependency static build: `node build.mjs` renders ./content into ./dist.
// See AGENTS.md for how content is organized.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(ROOT, "dist");
const SITE = "https://snesjhon.com";

const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const write = (p, s) => {
  fs.mkdirSync(path.dirname(path.join(OUT, p)), { recursive: true });
  fs.writeFileSync(path.join(OUT, p), s);
};
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function frontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: src.trim() };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].replace(/^["']|["']$/g, "").trim();
  }
  return { data, body: src.slice(m[0].length).trim() };
}

// ---------- markdown: the small subset these pages use ----------
function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(esc(c)) - 1}\u0000`);
  s = s
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, u) => `<img src="${u}" alt="${esc(a)}" loading="lazy">`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) =>
      `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noreferrer"' : ""}>${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*\w])\*([^*]+)\*/g, "$1<em>$2</em>");
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
}

function md(src = "") {
  const lines = src.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0;
  const isList = (l) => /^\s*([-*]|\d+\.)\s+/.test(l);
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith("```")) {
      const buf = [];
      for (i++; i < lines.length && !lines[i].startsWith("```"); i++) buf.push(lines[i]);
      i++;
      out.push(`<pre><code>${esc(buf.join("\n"))}</code></pre>`);
      continue;
    }
    const h = l.match(/^(#{1,4})\s+(.*)/);
    if (h) { out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out.push("<hr>"); i++; continue; }
    if (l.startsWith(">")) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith(">")) buf.push(lines[i++].replace(/^>\s?/, ""));
      const cite = buf.length && /^--\s/.test(buf.at(-1)) ? buf.pop().replace(/^--\s*/, "") : null;
      out.push(`<blockquote>${md(buf.join("\n"))}${cite ? `<cite>${inline(cite)}</cite>` : ""}</blockquote>`);
      continue;
    }
    if (isList(l)) {
      const tag = /^\s*\d/.test(l) ? "ol" : "ul";
      const items = [];
      while (i < lines.length && isList(lines[i])) items.push(`<li>${inline(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ""))}</li>`);
      out.push(`<${tag}>${items.join("")}</${tag}>`);
      continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|>|```)/.test(lines[i]) && !isList(lines[i])) buf.push(lines[i++]);
    out.push(`<p>${inline(buf.join(" "))}</p>`);
  }
  return out.join("\n");
}

// ---------- tile art: one drawing per page, keyed by slug ----------
const BLUE = "#2f3cff", RED = "#ff5b3a", INK = "#17151f";
const ART = {
  about: `<svg viewBox="0 0 200 110" aria-hidden="true"><circle class="sun" cx="100" cy="70" r="34" fill="${RED}"/><rect y="78" width="200" height="40" fill="${BLUE}"/><path d="M0 84q25-8 50 0t50 0 50 0 50 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><path d="M0 98q25-8 50 0t50 0 50 0 50 0" stroke="#fff" stroke-width="3" fill="none" opacity=".4"/></svg>`,
  tools: `<svg viewBox="0 0 200 110" aria-hidden="true"><rect x="16" y="10" width="168" height="92" rx="14" fill="${INK}"/><circle cx="34" cy="26" r="5" fill="${RED}"/><circle cx="50" cy="26" r="5" fill="#fff" opacity=".35"/><circle cx="66" cy="26" r="5" fill="#fff" opacity=".35"/><text x="32" y="70" fill="#fff" font-family="ui-monospace,monospace" font-size="22" font-weight="700">~ $</text><rect x="84" y="53" width="14" height="22" fill="${RED}"/></svg>`,
  recs: `<svg viewBox="0 0 200 110" aria-hidden="true"><g transform="translate(100 104)"><rect class="c1" x="-36" y="-92" width="72" height="88" rx="10" fill="${RED}" transform="rotate(-8)"/><rect class="c3" x="-36" y="-92" width="72" height="88" rx="10" fill="${INK}" transform="rotate(8)"/><rect x="-36" y="-96" width="72" height="88" rx="10" fill="${BLUE}"/><path d="M0-70l7 14 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2z" fill="#fff"/></g></svg>`,
  quotes: `<svg viewBox="0 0 200 110" aria-hidden="true"><g class="q"><text x="100" y="168" text-anchor="middle" fill="#fff" font-family="Fraunces,serif" font-weight="800" font-size="190">&#8220;</text></g></svg>`,
};
const TONES = ["blue", "red-tint", "blue-tint", "red"];
const fallbackArt = (title) =>
  `<svg viewBox="0 0 200 110" aria-hidden="true"><text x="100" y="96" text-anchor="middle" fill="currentColor" font-family="Fraunces,serif" font-weight="800" font-size="110">${esc(title[0] || "?")}</text></svg>`;

// ---------- load content ----------
const home = frontmatter(read("content/home.md"));
const pages = fs.readdirSync(path.join(ROOT, "content"))
  .filter((f) => f.endsWith(".md") && f !== "home.md")
  .map((f) => {
    const { data, body } = frontmatter(read(`content/${f}`));
    const slug = f.replace(/\.md$/, "");
    return { slug, title: data.title || slug, blurb: data.blurb || "", order: Number(data.order) || 99, body };
  })
  .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))
  .map((p, i) => ({ ...p, tone: TONES[i % TONES.length], art: ART[p.slug] || fallbackArt(p.title) }));

// ---------- layout ----------
const FONTS = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,500..800,100,1&family=Familjen+Grotesk:wght@400;500;600&display=swap";
const SOCIAL = [["GitHub", "https://github.com/snesjhon"], ["Instagram", "https://www.instagram.com/snesjhon/"]];

const shell = ({ title, desc, body, cls, path: p = "/" }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/img/avatar.jpg">
<meta property="og:url" content="${SITE}${p}">
<link rel="canonical" href="${SITE}${p}">
<link rel="icon" href="/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="/style.css">
</head>
<body class="${cls}">
${body}
</body>
</html>`;

const intro = md(home.body).replace(/^<p>|<\/p>$/g, "");
const name = home.data.name || "Jhonatan";

const homeBody = `<main class="home">
  <section>
    <img class="me" src="/img/avatar.jpg" alt="${esc(name)}" width="112" height="112">
    <h1>Hi, I'm ${esc(name)}</h1>
    <p class="intro">${intro}</p>
    <div class="social">${SOCIAL.map(([l, u]) => `<a href="${u}" target="_blank" rel="noreferrer">${l}</a>`).join("")}<span id="clock"></span></div>
  </section>
  <nav class="doors" aria-label="Pages">
    ${pages.map((p) => `<a class="door ${p.tone}" href="/${p.slug}">${p.art}<div><h2>${esc(p.title)}</h2><p>${esc(p.blurb)}</p></div></a>`).join("\n    ")}
  </nav>
</main>
<script>
{const c=document.getElementById("clock");const t=()=>{try{c.textContent=new Date().toLocaleTimeString("en-US",{timeZone:"America/Los_Angeles",hour:"numeric",minute:"2-digit"}).toLowerCase()+" in Sacramento"}catch(e){}};t();setInterval(t,30000)}
</script>`;

const pageBody = (p) => `<header class="bar">
  <a class="back" href="/"><img src="/img/avatar.jpg" alt="" width="36" height="36">${esc(name)}</a>
  <nav>${pages.map((x) => `<a href="/${x.slug}"${x.slug === p.slug ? ' aria-current="page"' : ""}>${esc(x.title)}</a>`).join("")}</nav>
</header>
<main class="page">
  <section class="banner">
    <span class="chip ${p.tone}">${p.art}</span>
    <div><h1>${esc(p.title)}</h1><p>${esc(p.blurb)}</p></div>
  </section>
  <article class="prose">
${md(p.body)}
  </article>
</main>
<footer class="foot"><a href="/">Back home</a><span>${SOCIAL.map(([l, u]) => `<a href="${u}" target="_blank" rel="noreferrer">${l}</a>`).join("")}</span></footer>`;

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, "static"), OUT, { recursive: true });
fs.cpSync(path.join(ROOT, "site"), OUT, { recursive: true });

const desc = `${name}: ${home.body.replace(/\*\*/g, "")}`;
write("index.html", shell({ title: `Hi, I'm ${name}`, desc, body: homeBody, cls: "is-home" }));
for (const p of pages)
  write(`${p.slug}.html`, shell({ title: `${p.title} | ${name}`, desc: p.blurb || desc, body: pageBody(p), cls: "is-page", path: `/${p.slug}` }));
write("404.html", shell({ title: `Not found | ${name}`, desc, cls: "is-page", body: `<main class="page"><section class="banner"><span class="chip red">${ART.quotes}</span><div><h1>Not here</h1><p>That page doesn't exist. <a href="/">Head home</a>.</p></div></section></main>` }));

console.log(`built home + ${pages.length} pages -> dist/`);
