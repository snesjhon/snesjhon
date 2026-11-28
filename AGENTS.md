# snesjhon.com

Jhonatan's personal site. Plain static HTML built by a zero-dependency Node script and served by Vercel. Nobody edits it by hand: changes come from agents and GitHub Actions, so keep it simple and keep it building.

## How it works

- `content/home.md`: homepage. Frontmatter `name`, body is the one-paragraph intro (`**bold**` for emphasis).
- `content/<slug>.md`: every other file becomes a page at `/<slug>` and a tile on the homepage.
  - Frontmatter: `title`, `blurb` (one short line under the title), `order` (tile position, 1-4).
  - Body: Markdown. Supported: headings, paragraphs, links, images, `-` lists, `>` blockquotes (a final `> -- Name` line becomes the citation), `**bold**`, `*italic*`, inline code, fenced code, `---`.
- `site/style.css`: the only stylesheet.
- `static/`: copied as-is (images live in `static/img/`).
- `build.mjs`: renders everything into `dist/`. Run `node build.mjs`; it needs no install.

## Rules

- No frameworks, no npm dependencies, no client JS beyond the tiny clock on the homepage.
- The homepage is designed for exactly four tiles in a 2x2 grid. Don't add a fifth page without being asked.
- Palette is fixed: white, ink, cobalt `#2f3cff`, tomato `#ff5b3a` and their tints. Fonts: Fraunces (display) and Familjen Grotesk (text).
- Resize images before committing (about 1600px wide max, JPEG quality ~80).
- Run `node build.mjs` before committing; CI runs it on every push and PR.

## Other folders

`about/`, `weekly/`, `presentations/` and `lib/` are notes that are not part of the site. Leave them alone unless asked.
