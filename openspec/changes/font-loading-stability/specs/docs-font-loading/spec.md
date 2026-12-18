## Purpose

Describes how the docs site loads Instrument Sans and IBM Plex Mono on a first visit, so text shows at once and does not move when the webfonts arrive.

## ADDED Requirements

### Requirement: The primary font is requested with the page

The docs SHALL preload the Latin Instrument Sans variable font from each page's HTML, before the stylesheet, at the same URL the stylesheet uses, so the browser fetches it without waiting for the CSS.

#### Scenario: Preload in the head

- **WHEN** the root route's head is rendered
- **THEN** it has a `preload` link for `instrument-sans-latin-wght-normal` with `as="font"`, `type="font/woff2"` and `crossorigin="anonymous"`, ahead of the stylesheet link (`apps/docs/src/__tests__/fonts.test.ts`, `preloads the Latin Instrument Sans variable font before the stylesheet`)

#### Scenario: One download

- **WHEN** `vpr docs:build` finishes
- **THEN** `dist/client/index.html` preloads the same hashed `/assets/instrument-sans-latin-wght-normal-*.woff2` URL that the built CSS references

### Requirement: Text is visible while webfonts load

The docs' Instrument Sans and IBM Plex Mono faces SHALL use `font-display: swap`, so text paints in the metric-matched fallback at once and switches to the webfont whenever it arrives.

#### Scenario: Faces load with swap

- **WHEN** the docs styles load in Chromium and the fonts finish loading
- **THEN** every Instrument Sans Variable and IBM Plex Mono face reports `display` `swap`, and Instrument Sans and IBM Plex Mono 400 and 500 report `loaded` (`apps/docs/src/__tests__/fonts.browser.test.tsx`, `loads Instrument Sans Variable and IBM Plex Mono with font-display: swap`)
