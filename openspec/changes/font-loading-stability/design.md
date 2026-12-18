# Design

## Context

PR #112 is on `main`: `e9a3a53` adds the fallback faces to `packages/ui/src/styles/preset.css` and raises the preset budget from 3.5 kB to 3.8 kB; `94a05e4` adds the docs preload, copies Fontsource's `@font-face` rules into `apps/docs/src/styles.css` with `font-display: fallback`, adds `apps/docs/public/_headers` and adds `fonts.test.ts` and `fonts.browser.test.tsx`. See proposal.md for why. Requirements are in `specs/`.

## Goals / Non-Goals

**Goals:** keep what removes the shift (the fallback faces and the preload), drop the hand-copied font rules and the tests that read source text.

**Non-Goals:** changing the preset's fallback values or font stacks.

## Decisions

### Metric-matched fallback faces in the preset

- **Chosen:** Keep the `@font-face` rules from `e9a3a53`. Each overrides a local system font's ascent, descent and line gap with the webfont's, and scales it with `size-adjust` to the webfont's average width. The overrides are the webfont's metric divided by `size-adjust`, because Chromium applies `size-adjust` to overridden metrics too. Sans has a regular face (weights 100–500, Arial or Liberation Sans) and a bold face (600–900, Arial Bold or Liberation Sans Bold). Mono has one face over Menlo, DejaVu Sans Mono, Courier New and Liberation Mono.
- **Alternatives considered:** A build plugin that generates fallbacks (Fontaine, Capsize) adds a dependency to every consumer's build for four rules that change only when the fonts do. Leaving fallbacks to each app repeats the same numbers in dashboard, landing and docs.
- **Dropped:** None.
- **Evidence:** Font tables read with fontTools from the shipped binaries: Instrument Sans `hhea` 970 / −250 / 0 per 1000 units; IBM Plex Mono 1025 / −275 / 0; Menlo advance 1233 per 2048. 970 / 1.0256 = 94.58%, 250 / 1.0256 = 24.38%, 970 / 0.995 = 97.49%, 1025 / 0.998 = 102.7%, matching the preset. Advance widths over a 180-character English sample: Instrument Sans at weight 400 is 1.0236 × Arial (preset: 1.0256); at weight 600 it is 0.976 × Arial Bold (preset: 0.995, which also covers weight 700). Menlo gives 600 / 602.05 = 0.9966 (preset: 0.998). The Chromium tests named in `specs/design-system/spec.md` pass on `main`.

### Preset size budget

- **Chosen:** Keep the 3.8 kB limit from `e9a3a53`. The three faces add about 0.24 kB brotlied (3.50 → 3.74 kB, per PR #112) and are the feature, not growth to hide.
- **Alternatives considered:** Moving the faces to a separate `fonts.css` export keeps the preset at 3.5 kB but makes the fix opt-in, so a consumer who misses the import still sees the shift.
- **Dropped:** None.
- **Evidence:** `packages/ui/.size-limit.json`; `vpr budget`.

### Docs keep Fontsource's imports and `swap`

- **Chosen:** Import `@fontsource-variable/instrument-sans/wght.css`, `@fontsource/ibm-plex-mono/latin-400.css` and `latin-500.css`, as before PR #112. With the metric-matched fallback, `swap` paints text at once and the switch keeps line height and moves width by less than 3%.
- **Alternatives considered:** `font-display: fallback` (as in `94a05e4`) hides text for up to about 100ms and keeps the fallback for the rest of the visit when the font takes longer than about 3s. It still swaps between those times, so it does not remove the switch; it only makes it rarer, at the cost of the brand font on slow first visits. `optional` removes the switch entirely but often skips the webfont on the first visit. Both need hand-copied `@font-face` rules, because Fontsource's CSS hard-codes `swap`.
- **Dropped:** The hand-written `@font-face` rules from `94a05e4`: they copy Fontsource's `unicode-range` lists, which then don't follow Fontsource updates, and they drop the `.woff` source for IBM Plex Mono.
- **Evidence:** `node_modules/@fontsource-variable/instrument-sans/wght.css` and `@fontsource/ibm-plex-mono/latin-400.css` (both `font-display: swap`, `font-weight: 400 700` and `400`). [CSS Fonts 4: font-display](https://www.w3.org/TR/css-fonts-4/#font-display-desc).

### Preload one file

- **Chosen:** Keep the preload of `instrument-sans-latin-wght-normal.woff2` only, imported with `?url` so Vite emits the same hashed file the CSS references.
- **Alternatives considered:** Preloading IBM Plex Mono or the latin-ext subset competes with the CSS for bandwidth for text that is rarer above the fold.
- **Dropped:** None.
- **Evidence:** `vpr docs:build` on `main`: `dist/client/index.html` links `/assets/instrument-sans-latin-wght-normal-BbzFLZTg.woff2` and the built CSS references the same URL.

### Tests

- **Chosen:** Delete the two tests in `fonts.test.ts` that read `styles.css` and `public/_headers` as text. Keep the preload test, which checks the root route's rendered head. Change `fonts.browser.test.tsx` to expect `swap`.
- **Alternatives considered:** Keeping the text tests: they pass for any CSS that contains the strings and fail on harmless edits, and the behaviour they stand in for is already checked in Chromium.
- **Dropped:** None.
- **Evidence:** `.agents/rules/testing.md` ("A test that only restates the implementation is slop").

## Risks / Trade-offs

- [A platform without the listed local fonts, such as Android or ChromeOS, gets the unadjusted `system-ui`] → Accepted; adding Roboto faces would need their own measurements and tests.
- [The width tolerance (3% sans) still allows a small horizontal move, most visible on long single-line headings] → Accepted; it is within what the Chromium test checks.
- [`swap` shows the fallback for longer on slow connections than `fallback` would] → Intended: the fallback matches the webfont's line height.

## Migration Plan

Docs-only code change; deploy as usual. No consumer action. Rollback is reverting the commit.
