## 1. Calendar, feedback and guide surfaces

- [x] 1.1 Anchor the range. The four positioning cases in `date-picker-overview.browser.test.tsx` passed at 16px and 20px in both directions.
- [x] 1.2 Share glass across the calendar, feedback and accordion rows. The 219 focused library tests passed. The 99 glass and calendar layout checks passed after the blur moved to the components layer.
- [x] 1.3 Add guide artwork and verify the four links. All 325 docs tests passed, including image loading in `navigation.browser.test.tsx`.
- [x] 1.4 Replace Alert with Banner. The packed barrel and subpath exposed the same component, the removed subpath rejected imports and all four docs routing checks passed.
- [x] 1.5 Verify translucent feedback and expanded rows. All 114 focused checks passed, including contrast across glass stops, flat and rim badges, and the opaque fallback in both themes. The docs tests measured visible text alignment in both directions at 16px and 20px roots.
- [x] 1.6 Share glass with toast cards. All 86 focused checks passed, including matching Banner stops, toast contrast over black and white, custom fills and reduced transparency.
