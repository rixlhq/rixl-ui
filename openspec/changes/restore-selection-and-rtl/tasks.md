# Tasks

## 1. Restore selection visibility and direction changes

- [x] 1.1 Restore the fill behind checks and dashes. Both states passed in `checkbox.browser.test.tsx` with `vp test checkbox.browser tabs-rtl --run`.
- [x] 1.2 Align the indicator after a direction change. The round trip in `tabs-rtl.browser.test.tsx` passed in the same 12-test run.
- [x] 1.3 Mirror the outline, import spacing, shortcut and example navigation. All 316 docs tests passed with `vp test --run`, including the 1600px header check in `navigation.browser.test.tsx`. Chromium found zero misplaced indicators after switching 37 pages to RTL.
- [x] 1.4 Keep the selected pill centered after a held press. All 69 focused Tabs and touch tests passed. Chromium measured zero offset for 30 selections in both directions across five display scales.
- [x] 1.5 Verify sentence endings in RTL preview prose, descriptions and captions. The punctuation check in `navigation.browser.test.tsx` passed. Chromium confirmed the final periods in Tabs, Alert, Card and the Table caption.
- [x] 1.6 Verify the relative control scale, inset and shortcut icon at a 20px root and show rem in the Sizes guide. The root font test in `navigation.browser.test.tsx` passed in the 318-test docs suite. Chromium measured 35/40/45/50px heights, 2.5px insets and a 13.75px shortcut icon in both directions.
