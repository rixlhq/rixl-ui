# Proposal

## Why

`ui.rixl.com` serves one empty `<div id="root">` for every page, with no description, no `robots.txt` and no sitemap (measured: production HTML and `/robots.txt` returned 404 on 2026-11-30). Crawlers that don't run JavaScript, such as GPTBot, ClaudeBot and PerplexityBot, see an empty site, and hash routes (`#/button`) give every component the same URL, so search engines can't index a component page at all.

## What Changes

- Component pages move from hash routes (`/#/button`) to paths (`/button`). Old hash links redirect to the path on load.
- The production build pre-renders the overview and every showcase page to static HTML, plus the "Page not found" view as `404.html`. Each page has its own title, description, canonical URL and Open Graph tags, and the client hydrates that HTML.
- The build writes `robots.txt` (allow all), `sitemap.xml` and `llms.txt`.
- Cloudflare serves `/button` from `button.html` and answers unknown paths with `404.html` and status 404.

## Capabilities

### New Capabilities

- `docs-seo`: crawlable, page-specific documentation pages and crawler files.

### Modified Capabilities

None.

## Impact

Docs app only (`apps/docs`): routing, the Vite/TanStack Start config and Wrangler asset settings. No library exports or defaults change; non-breaking for library consumers. Old `#/` links keep working through the redirect.

## Non-goals

Social preview images, structured data (JSON-LD), per-example deep links, and server-side rendering at request time.

## Acceptance

- `vpr docs:build` writes one HTML file per showcase plus `index.html`, `404.html`, `robots.txt`, `sitemap.xml` and `llms.txt`, and each page's HTML contains its heading and description without JavaScript.
- Every page in the sitemap hydrates without a mismatch.
- `/#/button` ends on `/button`; in-app links navigate without a full reload.
