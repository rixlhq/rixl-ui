# Design

## Context

Verified against source: the docs app is a client-only Vite+ React app (`createRoot` in `src/main.tsx`) deployed as Cloudflare static assets (`apps/docs/wrangler.jsonc`), with routing from `window.location.hash`. Showcase modules already export `path`, `title` and `description`. See proposal.md for scope.

## Decisions

### Path routes with a hand-rolled router

- **Chosen:** `useRoute` reads `location.pathname` through `useSyncExternalStore`, listens to `popstate`, and intercepts same-origin clicks on links to known docs pages to `pushState` instead of reloading. A `#/…` hash on load is replaced with its path. Unknown paths render a "Page not found" view.
- **Alternatives considered:** TanStack Router or React Router add a dependency and route configuration for 36 flat pages that a registry lookup already describes. Keeping hash routes can't give pages distinct URLs, which is the defect.
- **Dropped:** None.
- **Evidence:** `apps/docs/src/hooks/use-route.ts`, `src/hooks/__tests__/use-route.test.tsx`.

### Build-time pre-render with Vite SSR

- **Chosen:** `vp build` builds the client; `vp build --ssr src/entry-server.tsx` builds a render module; `scripts/prerender.ts` fills the client `index.html`'s `<!--app-head-->` and `<!--app-html-->` placeholders with `renderToString` output for each page and writes the crawler files. `main.tsx` hydrates when the root has markup and falls back to `createRoot` under `vp dev`.
- **Alternatives considered:** A prerender plugin or headless-browser snapshot adds a dependency and a browser to the build. Moving the docs to a framework (TanStack Start, Astro) is a rewrite. Static `<meta>` tags without rendered body text leave crawlers that skip JavaScript with no content.
- **Dropped:** None.
- **Evidence:** [Vite SSR guide, pre-rendering](https://vite.dev/guide/ssr.html#pre-rendering-ssg); `src/__tests__/prerender.browser.test.tsx`; measured `dist/` after `vpr docs:build`.

### Hydration-stable browser state

- **Chosen:** Route, theme and direction hooks use `useSyncExternalStore`; their server snapshots are the pre-rendered path, the system theme and LTR, so the first client render matches the HTML and the saved values apply right after. An inline `<head>` script sets `data-theme` and `dir` from `localStorage` before paint to avoid a flash. Date-picker calendars render only after hydration (`useHydrated`), because they show today's month and the build ran on another day.
- **Alternatives considered:** Reading `localStorage` in `useState` initialisers (the previous code) mismatches hydration whenever a preference is saved. Suppressing hydration warnings hides real mismatches. Pinning the calendars to a fixed date changes the demo.
- **Dropped:** None.
- **Evidence:** `src/hooks/use-theme.ts`, `use-direction.ts`, `use-hydrated.ts`; the prerender browser test hydrates every page, including a date-picker page rendered on an earlier day, and asserts no recoverable error.

### Cloudflare asset handling

- **Chosen:** Write `<path>.html` files and set `html_handling: "auto-trailing-slash"` and `not_found_handling: "404-page"`, so `/button` serves `button.html`, `/button/` redirects to `/button`, and unknown paths return `404.html` with status 404.
- **Alternatives considered:** `single-page-application` fallback returns 200 for unknown paths (soft 404s) and isn't needed once every page exists as a file. `<path>/index.html` folders canonicalise to a trailing slash, unlike the router's links.
- **Dropped:** None.
- **Evidence:** [Workers static assets: HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/) and [not found handling](https://developers.cloudflare.com/workers/static-assets/routing/), local `wrangler dev` checks recorded in tasks.md.

## Risks / Trade-offs

- The site URL `https://ui.rixl.com` is a constant in `src/seo.ts`; a domain change needs that edit.
- Each page's HTML carries the full sidebar and examples (about 165 KB uncompressed), which is the content crawlers need.
- Showcases that read the clock or browser APIs during render must stay hydration-safe; the prerender browser test fails when one doesn't.

## Migration Plan

Deploy as usual. Old `/#/button` links land on `/` and redirect to `/button`. Rollback is redeploying the previous build.
