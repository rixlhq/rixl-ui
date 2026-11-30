# Tasks

## 1. Routing

- [x] 1.1 Replace hash routes with path routes, legacy `#/` redirect, click interception and a 404 view. Evidence: `src/hooks/__tests__/use-route.test.tsx` and the updated `navigation.browser.test.tsx` pass.

## 2. Pre-render and crawler files

- [x] 2.1 Add the SSR entry, prerender script and hydration entry; make theme, direction and date-picker rendering hydration-stable. Evidence: `src/__tests__/prerender.browser.test.tsx` hydrates all 37 pages with no recoverable error, including a date-picker page rendered with the clock set to 2020-01-15; example code is in the static HTML (hidden until the Code tab is chosen) and markup is inserted with a replacer function so `$&` stays literal.
- [x] 2.2 Generate per-page head tags (kept in sync by `applyHead` after client navigation), `robots.txt`, `sitemap.xml` and `llms.txt`. Evidence: `src/__tests__/seo.test.ts`; measured `dist/` after `vpr docs:build`: 37 HTML files plus the three crawler files.
- [x] 2.3 Configure Cloudflare asset handling. Evidence: local `wrangler dev` on the build returned 200 for `/` and `/button`, 307 from `/button/` and `/button.html` to `/button`, 404 with the "Page not found" title for `/nope`, and 200 for `/robots.txt`, `/sitemap.xml` and `/llms.txt`; `vpr cf:deploy --dry-run` read 43 asset files.

## 3. Integration

- [x] 3.1 Document the build output and URL scheme in README.
- [x] 3.2 Run integration checks. Evidence: root `vpr ci` and `vpx openspec validate docs-seo --strict`.

## Workflow follow-up

- After deploy, check `https://ui.rixl.com/button` and `/robots.txt` in production and submit the sitemap in Google Search Console; check the Cloudflare zone's AI-crawler blocking settings so verified GPTBot and ClaudeBot are not sent 403.
