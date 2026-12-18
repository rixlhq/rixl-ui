# Tasks

## 1. Preset fallbacks (shipped in PR #112)

- [x] 1.1 Confirm the preset scenarios hold on `main`: `font-fallbacks.browser.test.tsx` (`includes metric-adjusted fallback families…`, `matches Instrument Sans and IBM Plex Mono line heights before web fonts load`) passes with `vp test --project browser` in `packages/ui`. Evidence: 3/3 passed in Chromium.

## 2. Docs font loading

- [x] 2.1 Red: change `apps/docs/src/__tests__/fonts.browser.test.tsx` to expect `font-display: swap` (`loads Instrument Sans Variable and IBM Plex Mono with font-display: swap`) and watch it fail against the hand-written `fallback` rules. Evidence: failed with `Expected: "swap"`, `Received: "fallback"`.
- [x] 2.2 Green: replace the hand-written `@font-face` rules in `apps/docs/src/styles.css` with the Fontsource imports; `fonts.browser.test.tsx` passes, including `keeps fallback dimensions aligned with loaded webfonts to prevent layout shift`. Evidence: 2/2 passed in Chromium; the import block matches `styles.css` before `94a05e4`.
- [x] 2.3 Delete the source-text tests in `apps/docs/src/__tests__/fonts.test.ts` (`declares webfont @font-face rules…`, `sets immutable caching…`); `preloads the Latin Instrument Sans variable font before the stylesheet` still passes. Evidence: 1/1 passed (`vp test run --project unit`).
- [x] 2.4 Check the build: after `vpr docs:build`, `dist/client/index.html` preloads the same hashed `instrument-sans-latin-wght-normal-*.woff2` URL the built CSS references. Evidence: both are `/assets/instrument-sans-latin-wght-normal-BbzFLZTg.woff2`; the built CSS has 4 × `font-display:swap`.

## 3. Integration

- [x] 3.1 Run `vp check --fix`, root `vpr ci` and `openspec validate font-loading-stability --strict`. Evidence: no warnings or errors in 279 files; `vpr ci` 10/10 successful; the change is valid.

## Workflow follow-up

- Archive the change after review, so `openspec/specs/` gains `docs-font-loading` and the new `design-system` requirement.
