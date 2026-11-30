# Tasks

## 1. Routing

- [x] 1.1 Move the docs app to TanStack Start file routes with a legacy `#/` redirect and a 404 view. Evidence: `src/__tests__/routing.test.tsx` and `navigation.browser.test.tsx` (sidebar clicks, head tags after navigation, 404 noindex, `#/switch` on load and on `hashchange`) pass, without SSR or hydration, so they don't cover the hydrated 404 head (design.md, Risks); on a fresh load the inline head script replaces `/#/switch` with `/switch` before hydration.

## 2. Pre-render and crawler files

- [x] 2.1 Pre-render with `tanstackStart({prerender, pages})`; make theme, direction, sorting, number formatting and date-picker rendering hydration-stable. Evidence (a manual Playwright run, not in the repo or CI): against `wrangler dev` it hydrates all 36 sitemap pages in en-US, cs-CZ, de-DE and ar-EG with no console error and the pre-rendered `<h1>` kept, and `/date-picker` with the clock at 2031-06-15; `/button` HTML contains the example code in a `hidden` `<pre>`; `sort.test.ts` and `number-locale.browser.test.tsx` pass.
- [x] 2.2 Per-page `head()` tags and the `robots.txt`, `sitemap.xml` and `llms.txt` server routes. Evidence: `src/__tests__/seo.test.ts`; measured `dist/client` after `vpr docs:build`: 37 HTML files (36 pages and `404.html`) plus the three crawler files, 36 sitemap URLs.
- [x] 2.3 Configure Cloudflare asset handling. Evidence: local `wrangler dev` on the build returned 200 for `/` and `/button`, 307 from `/button/` and `/button.html` to `/button`, 404 with the "Page not found" heading, title and `noindex` in the HTML for `/nope`, `/nope/deep/x` and `/button/extra`, and 200 for `/robots.txt`, `/sitemap.xml` and `/llms.txt`; `/404` returns 200 with `noindex`.

## 3. Integration

- [x] 3.1 Document the build output and URL scheme in README.
- [x] 3.2 Run integration checks. Evidence: root `vpr ci` and `vpx openspec validate docs-seo --strict`.

## Workflow follow-up

- After deploy, check `https://ui.rixl.com/button` and `/robots.txt` in production and submit the sitemap in Google Search Console; check the Cloudflare zone's AI-crawler blocking settings so verified GPTBot and ClaudeBot are not sent 403.
