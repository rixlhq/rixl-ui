# Proposal

## Why

On a cold load, text first paints in a system font and moves when Instrument Sans or IBM Plex Mono arrives. PR #112 (`e9a3a53`, `94a05e4`) fixed the move with metric-matched fallback faces in the preset and a font preload in docs, but it landed without a spec. It also rewrote the docs' Fontsource imports by hand only to switch `font-display` from `swap` to `fallback`, and added tests that search source text. This change records the behaviour consumers can now rely on and removes the parts that add upkeep or risk without reducing the shift.

## What Changes

- Spec the preset's metric-matched fallbacks (`Instrument Sans Fallback`, `IBM Plex Mono Fallback`), already shipped in `@rixl/ui` 0.10.x: text keeps its line height and stays within a set width tolerance when the webfont replaces it.
- Docs go back to the Fontsource CSS imports (`@fontsource-variable/instrument-sans/wght.css`, `@fontsource/ibm-plex-mono/latin-400.css` and `latin-500.css`), which use `font-display: swap`. The copied `@font-face` rules and their `unicode-range` lists are removed. The Latin Instrument Sans preload stays.
- Remove the tests that read `styles.css` and `public/_headers` as text. Behaviour is covered by the existing browser tests, updated to expect `swap`.

## Capabilities

### New Capabilities

- `docs-font-loading`: how the docs site loads its webfonts on a cold visit.

### Modified Capabilities

- `design-system`: adds the requirement that the preset's font stacks include metric-matched fallbacks.

## Impact

- `apps/docs/src/styles.css`, `apps/docs/src/__tests__/fonts.test.ts`, `apps/docs/src/__tests__/fonts.browser.test.tsx`.
- No change to `packages/ui` source or exports. Non-breaking: the published preset is unchanged; this change only specifies it.

## Non-goals

- Immutable caching for `/assets/*` (`apps/docs/public/_headers`). It only affects repeat visits, not the cold-load shift, and belongs with the docs deployment (`deploy-docs-cloudflare`). The file stays as it is.
- Fallbacks for platforms without Arial or Liberation Sans (Android, ChromeOS): they fall through to `system-ui` unadjusted.
- Loading fonts in consumer apps (dashboard, landing): each app keeps its own loading and preload.
- `font-display: optional`, which would avoid any swap at the cost of never showing the webfont on a slow first visit.

## Acceptance

- In Chromium, a sans or mono sample rendered before the webfont loads has the same line height (±1px) as after it loads, and its width differs by less than 3% (sans) or 1% (mono).
- The built docs HTML preloads the same hashed `instrument-sans-latin-wght-normal-*.woff2` URL its CSS references.
- The docs' Instrument Sans and IBM Plex Mono faces use `font-display: swap` and come from the Fontsource imports.
- `vpr ci` passes and `openspec validate font-loading-stability --strict` passes.
