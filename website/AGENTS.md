# AGENTS.md — Website Workspace Rules

1. Read `DESIGN.md` before changing any layout, color, typography, or component styling.
2. All 48 HTML pages, `.md` twins, `/llms.txt`, `/llms-full.txt`, and `/sitemap.xml` are driven from one source of truth (`src/lib/site.ts`, `src/data/oems.ts`, `src/i18n/locales/*.ts`, `src/lib/markdown.ts`). Keep every surface synchronized when adding locales, OEMs, or copy.
3. Language order must always start with English (`en` at `/`), followed immediately by Vietnamese (`vi` at `/vi`), then global languages (`zh`, `es`, `pt`, `ru`, `id`, `ar`).
4. Never introduce em-dashes (`—`), banned marketing cliches, or fabricated metrics.
5. Verify every UI change against `REVIEW.md` at `375`, `768`, and `1440` viewports plus `check-discovery-surfaces.mjs`.
