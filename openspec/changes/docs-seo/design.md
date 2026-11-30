# Design

## Context

Verified against source: before this change the docs app was a client-only Vite+ React app (`createRoot` in `src/main.tsx`) deployed as Cloudflare static assets (`apps/docs/wrangler.jsonc`), with routing from `window.location.hash`. Showcase modules already export `path`, `title` and `description`. See proposal.md for scope.

## Decisions

### TanStack Start file routes and prerender

- **Chosen:** The docs app becomes a TanStack Start app, set up like `rixlhq/docs` and `rixlhq/landing`. File routes `/` and `/$path`, with each page's tags in the route's `head()`; `/$path` renders the "Page not found" view for an unknown path, `/$` catches paths with more segments, and `/404` renders the same view. `robots[.]txt`, `sitemap[.]xml` and `llms[.]txt` are server routes. `tanstackStart({prerender, pages})` pre-renders `/`, `/404`, the crawler files and every showcase it reaches through the sidebar links (`crawlLinks`); `/404` becomes `404.html`, so the static 404 response has the "Page not found" heading, title and `noindex`. Header and sidebar state come from the router's `path` param. `<Link>` handles in-app navigation. A `#/…` hash on load is replaced with its path by the inline head script before React hydrates (a redirect from an effect interrupted hydration in the production build); on `hashchange` the layout replaces it through the router.
- **Alternatives considered:** A hand-rolled router plus a Vite SSR entry and a prerender script (the first version of this change) duplicates what the framework the other Rixl sites use already does, and adds a build step of its own. The SPA shell as `404.html` (as `rixlhq/docs` does) serves a 404 without a title, `noindex` or text before JavaScript.
- **Dropped:** `entry-server.tsx`, `scripts/prerender.ts`, `index.html`, `main.tsx`, `use-route.ts` and `applyHead`.
- **Evidence:** `apps/docs/vite.config.ts`, `src/routes/`; measured `dist/client` after `vpr docs:build`.

### Hydration-stable browser state

- **Chosen:** Theme and direction hooks use `useSyncExternalStore`; their server snapshots are the system theme and LTR, so the first client render matches the HTML and the saved values apply right after. An inline `<head>` script sets the theme class and `dir` from `localStorage` before paint to avoid a flash. Date-picker calendars render only after hydration (`useHydrated`), because they show today's month and the build ran on another day. Titles sort with an explicit `"en"` collation (`byTitle`) and Progress examples that show a value pass `locale="en"`, so a browser in another locale renders the same text. Hydration leaves focus alone; a finished navigation moves focus to the new heading.
- **Alternatives considered:** Reading `localStorage` in `useState` initialisers (the previous code) mismatches hydration whenever a preference is saved. Suppressing hydration warnings hides real mismatches. Pinning the calendars to a fixed date changes the demo.
- **Dropped:** None.
- **Evidence:** `src/hooks/use-theme.ts`, `use-direction.ts`, `use-hydrated.ts`; measured with Playwright against `wrangler dev`: all 36 sitemap pages hydrate in en-US, cs-CZ, de-DE and ar-EG with no console error and the pre-rendered `<h1>` kept, and `/date-picker` hydrates with the browser clock set to 2031-06-15.

### Cloudflare asset handling

- **Chosen:** Write `<path>.html` files and set `html_handling: "auto-trailing-slash"` and `not_found_handling: "404-page"`, so `/button` serves `button.html`, `/button/` redirects to `/button`, and unknown paths return `404.html` with status 404.
- **Alternatives considered:** `single-page-application` fallback returns 200 for unknown paths (soft 404s) and isn't needed once every page exists as a file. `<path>/index.html` folders canonicalise to a trailing slash, unlike the router's links.
- **Dropped:** None.
- **Evidence:** [Workers static assets: HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/) and [not found handling](https://developers.cloudflare.com/workers/static-assets/routing/), local `wrangler dev` checks recorded in tasks.md.

## Risks / Trade-offs

- The site URL `https://ui.rixl.com` is a constant in `src/seo.ts`; a domain change needs that edit.
- Each page's HTML carries the full sidebar and examples (about 165 KB uncompressed), which is the content crawlers need.
- Showcases that read the clock, locale or browser APIs during render must stay hydration-safe. The tests render routes through a plain router without TanStack Start, so `vp test` and CI don't catch a hydration mismatch; the Playwright check against the build recorded in tasks.md was run by hand and is not in the repo.
- An unknown path is served `404.html`, which was rendered for `/404`. On `/nope` React often logs a recoverable mismatch (#418, measured on about half of fresh loads and on every load with saved RTL), and on `/button/extra`, which renders through `/$`, it always does; React then re-renders the same "Page not found" view. On every load of an unknown path, with or without that mismatch, the client adds a second not-found `<title>` and `noindex` to the head, and one copy stays after navigating away in the app; the static HTML has one of each. `/404` itself hydrates cleanly. The browser tests render without SSR or hydration, so they don't see either effect. The HTTP status and the static HTML are correct and crawlers fetch each URL fresh, so indexing is unaffected.

## Migration Plan

Deploy as usual. Old `/#/button` links land on `/` and redirect to `/button`. Rollback is redeploying the previous build.
