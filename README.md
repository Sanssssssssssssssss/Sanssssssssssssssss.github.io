# Chang Xu Portfolio

A bilingual engineering portfolio built with static HTML, CSS, and JavaScript.
The 2026-09-07 rebuild presents 18 reviewed projects, 30 photographs, a short
profile, and existing contact details. No build step or backend is required.

## Preview

```powershell
python -m http.server 8792 --bind 127.0.0.1
```

Open http://127.0.0.1:8792/. Use ?lang=en for English.
HTTP is required because the site loads its local content snapshot with fetch.

## Files

- index.html: project index, photography, profile, contact.
- project.html?project=REPOSITORY&lang=en: reviewed project detail.
- assets/content.json: approved bilingual copy, GitHub snapshot, and photographs.
- styles.css and script.js: presentation, navigation, collection expansion, lightbox.
- assets/projects/sources.json: source URLs and checksums for researched media.
- assets/icons/lucide/: locally bundled Lucide icons and license.
- assets/fonts/: local Noto Sans SC subsets and OFL license.
- CONTENT_REVIEW.md: independent copy review and evidence limitations.
- PRODUCT.md and DESIGN.md: accepted scope and visual direction.

All project summaries and photograph descriptions require an independent copy
review before they are edited into the site. GitHub descriptions and README text
are not inserted at runtime. Star counts are a dated snapshot, not live counts.
For new Chinese copy, regenerate the CJK subset or use a full licensed font.

## Checks

```powershell
node tests/check.mjs
node --check script.js
node tests/browser.cjs
```

The browser check requires Playwright and the preview server on port 8792.
PLAYWRIGHT_MODULE and PLAYWRIGHT_CHROMIUM optionally select an existing local
Playwright module and browser executable. Results and screenshots go to output/.

## Backup And Deployment

The previous website is preserved on GitHub branch
codex/archive-personal-page-20260907 at
1abb439a979271f7d53e8e2667fb21ca09424755. A verified Git bundle is also stored
locally at output/personal-page-before-rebuild-20260907.bundle.

The rebuild lives on codex/portfolio-rebuild. It has not replaced the public
website. The existing Cloudflare workflow copies both HTML files, styles.css,
script.js and assets; its packaging remains sufficient. Publishing is separate
from local visual approval.
