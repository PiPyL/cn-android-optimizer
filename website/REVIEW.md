# REVIEW.md — UX & AX Verification Checklist

Before shipping UI or content changes to `website/`:

1. **Content & i18n Integrity:**
   - Run `node scripts/verify-content.mjs` (100% key parity across `en`, `vi`, `zh`, `es`, `pt`, `ru`, `id`, `ar`; zero em-dashes; zero banned copy words).
   - Run `npx tsc --noEmit && npm run build`.
2. **Discovery & GEO/AX Surfaces:**
   - Run `check-discovery-surfaces.mjs` against a built production server with `--site-origin https://cn-android-optimizer.dev` (must exit 0).
   - Verify `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, per-page `.md` twins (`text/markdown` + `X-Robots-Tag: noindex`), `Accept: text/markdown` negotiation with `Vary: Accept`, canonical/hreflang links, JSON-LD, and `1200x630` PNG OG cards.
3. **Visual & Responsive Verification:**
   - Capture screenshots at `375x812`, `768x1024`, and `1440x900` across English (`/`), Vietnamese (`/vi`), Arabic RTL (`/ar`), and an OEM profile (`/oems/vivo-originos`) using `render-check.mjs`.
   - Confirm 0 horizontal overflow, >= 44px touch targets, >= 4.5:1 contrast, clean Vietnamese diacritics, and mirrored RTL layout.
