# Tasks

## 1. Limit backdrop blur

- [x] 1.1 Update browser tests to the new blur rules and watch them fail. Evidence: 15 browser tests failed on the old styles, all on blur or see-through assertions.
- [x] 1.2 Apply the blur only to floating surfaces, media controls and explicit glass. Evidence: `glass-blur.browser.test.tsx` covers layout controls, popups, media and explicit glass.
- [x] 1.3 Drop the blur from the dialog overlay, sticky table header and docs header, and give the slider thumb a solid base. Evidence: `glass-blur.browser.test.tsx` covers the header and thumb; `dialog.browser.test.tsx` covers the overlay.
- [x] 1.4 Document when to pass `glass`. Evidence: The Glass docs page and the `glass` prop comment.
- [x] 1.5 Compare frame cost and screenshots before and after. Evidence: Frame costs are in `design.md`. Screenshots of slider, switch, tabs, input, banner, calendar and dialog in both themes showed visible changes only in the slider thumb and dialog backdrop.
