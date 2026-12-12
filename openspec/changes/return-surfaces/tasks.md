# Tasks

## 1. Shared UI

- [x] 1.1 Add theme tokens and glass classes. Verify with `glass.browser.test.tsx` in Chromium. The static browser checks passed.
- [x] 1.2 Refresh controls and navigation. `vpr ci:ui` passed 1,550 tests, pack, budget and publint. JS measured 52.13 kB and the preset 2.93 kB Brotli.
- [x] 1.3 Verify transparent controls, a rounded Clear fade, optional Glow and Sweep, click handling and fallbacks. The package gate passed 1,557 tests and measured 3.13 kB static plus 1.14 kB optional motion Brotli.
- [x] 1.4 Integrate glass props and verify secondary buttons, split controls, links and tabs in Chromium.
- [x] 1.5 Verify menu spacing, switch alignment, selection fills and focus contrast in Chromium.

## 2. Showcase

- [x] 2.1 Add Colors and Glass, typography and media examples. `vpr ci:docs` passed tests and prerendered all three guides.
- [x] 2.2 Compare Original and Pearl, motion and transparency on six covers. All 24 navigation tests passed, including playing the reel through a Glow control.
- [x] 2.3 Show the package props in Glass and in Button, Badge and Tabs. All 27 navigation tests passed.
