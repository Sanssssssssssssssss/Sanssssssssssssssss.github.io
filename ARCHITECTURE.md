# Architecture

## Runtime

This is a static two-page site. There is no framework, package installation,
build step, backend, or live GitHub API requirement for serving the website.

1. HTML provides semantic navigation, identity, contact details and page landmarks.
2. script.js loads assets/content.json and selects zh or en from the URL.
3. Projects sort by verified stars descending, then repository update time and name.
4. The homepage presents two large projects, six compact rows and an expand control.
5. project.html selects an exact repository key and renders reviewed content only.
6. Photography uses the 30 original files, a three-image selection, and a native dialog.

A small approved English shell in script.js preserves navigation and static
information when the content request fails. The error state offers a page retry.
GitHub being unavailable does not affect the locally bundled project catalog.

## Data And Trust

assets/content.json owns bilingual UI labels, project titles, summaries, context,
features, repository metadata, media choices and photograph descriptions.
The snapshot was retrieved on 2026-09-07. Metadata is never fabricated on failure.

Only reviewed text is rendered, escaped before HTML insertion. No README HTML,
remote executable script, runtime external font or third-party analytics is used.
Project media is either a repository image or a decorative Lucide category icon.
Research charts are shown with source captions on detail pages.

The historical assets/photos/manifest.json and scripts/generate-photo-manifest.ps1
are retained as source inventory, not used by the rebuilt website. Generating a
manifest does not approve new photographs or change the displayed catalog.

## Delivery And Tests

The existing GitHub/Cloudflare static file packaging supports the rebuild.
tests/check.mjs checks the content and asset contract using Node built-ins.
tests/browser.cjs checks bilingual layouts, all detail routes and gallery behavior.
Output and research staging files are ignored by Git.
