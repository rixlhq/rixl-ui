# Tasks

Each numbered section is one owner commit. Start each behaviour change with its failing test. The names below identify tests to add or extend, not tests already passing. Use colocated UI test folders, shared checks in `packages/ui/src/lib/__tests__` and docs checks in `apps/docs/src/components/__tests__`. Follow the repository checks and review for every group. Record passing evidence on each item before checking it. Leave blocked work unchecked with a reason.

## 1. Field boundaries and keyboard focus

- [x] 1.1 Add scoped control and focus tokens and document overrides. Verify `control-contrast.browser.test.tsx` — “fields meet 3:1 at rest and hover on page and card without recolouring separators” in both themes, including nested scopes and consumer overrides. Passed all 6 control-contrast cases in Chromium, including the scoped token and consumer class overrides. See README for theme overrides.
- [x] 1.2 Separate focus from invalid styling on Input, InputArea, Select, InputGroup and OTP. Update affected class tests and error examples. Verify `field-focus.browser.test.tsx` — “tabbing shows a 3:1 focus cue independent of error borders, normal fill and associated messages” and “focus follows the active invalid digit”. Include axe with the select open. Passed all 8 field-focus cases in Chromium including axe with Select open. The built Input preview showed no running border or shadow transitions on keyboard focus and no changes to field geometry.
- [x] 1.3 Check earlier `one-control-surface` expectations against the new scenarios. Record which class assertions changed and confirm unchanged size, read-only and override tests with `cd packages/ui && vp test --run`. Changed the shared border, hover, shadow and error assertions. Field focus uses a separate outline, including on the group wrapper and active digit. The unchanged size, read-only presentation and consumer override checks passed in the full UI run with `vp test --run --maxWorkers=2` (1,466 tests).

## 2. Toggles and disabled labels

- [x] 2.1 Apply the boundary and focus tokens to Checkbox, RadioGroupItem and Switch. Verify `control-contrast.browser.test.tsx` — “unchecked and off controls meet 3:1 at rest and hover” and “3:1 keyboard focus preserves checked, unchecked, mixed, on, off and error indicators where supported” on page and card in both themes. Chromium caught a regression where guarding every state selector with `not-aria-invalid` overrode consumer-selected borders. Check valid class overrides and hovered error states together. All 16 control-contrast browser cases passed, including real Tab, hover and class overrides in Chromium.
- [x] 2.2 Separate disabled label contrast from the dimmed control, including Slider. Update state examples. Verify `disabled-labels.browser.test.tsx` — “disabled labels meet 4.5:1 while toggles and sliders stay visibly disabled and inert” in both themes including group disabling. At `0541b96`, Slider applied 50% opacity to both the root and its thumb. Verify a single dimming layer on the track and thumb. Base UI keeps the selected disabled radio focusable in Chromium. Test that arrows and Space leave the selection unchanged. Test the disabled native slider through real focus routing, since synthetic keydown bypasses native disabling. Four disabled-label browser cases passed across both surfaces and themes. The examples pair available and unavailable choices. A 50% opacity layer reduced the focusable disabled radio outline to 2.39:1 in light mode. Test full outline opacity and a dimmed dot separately, retaining the invalid border after focus settles.

## 3. Button contrast

- [x] 3.1 Adjust secondary destructive colours and show the state comparison. Verify `button-contrast.browser.test.tsx` — “secondary destructive text meets 4.5:1 at rest, hover and hold” in both themes with unrounded ratios. Rerun `vp test --run feedback-tint` in the UI package to guard shared colours. Using the existing active danger token on the pressed dark secondary fill measured 4.44:1. Check the dedicated foreground against all three fills. Passed both Chromium contrast cases using the dedicated `--rixl-danger-on-secondary` token and the full feedback tint suite.

## 4. Pagination in narrow containers

- [x] 4.1 Reflow the information, page size and full controls while retaining target sizes. Verify `pagination-layout.browser.test.tsx` — “input and dropdown pagers keep all actions and selected page across 286px and wide hosts” including English, German, RTL and a page-size selector. Confirm the German range text updates with the selected page. Passed all eight Chromium scenarios. Both selectors kept page 5 through resizing, Tab then Enter advanced to 6 and changing page size restored focus. The selector assertion reads the value separately from the decorative arrow.
- [x] 4.2 Adjust the Pagination and Locale demos and narrow frame spacing. Verify `preview-bounds.browser.test.tsx` — “page controls stay inside their own tile and frame” at the four audit widths in both directions. Passed the four widths in both directions and verified German result text after advancing to the last page. The demo now stores its page instead of ignoring navigation.

## 5. Calendar layout

- [x] 5.1 Stack complete months when two cannot fit. Extend `date-picker-layout.browser.test.tsx` — “keeps range and keyboard navigation across 286px, 367px and 640px hosts” and “all days are reachable in a 252px inner popover” with fixed dates, RTL, short height and axe. All 137 DatePicker tests passed in the scoped run. At baseline a two-month calendar exceeded a 286px panel by about 247px. Complete months now stack, with mirrored keyboard navigation through DirectionProvider.
- [x] 5.2 Fit the single, range and preset examples by adjusting layout and padding. Verify `calendar-bounds.browser.test.tsx` — “inline calendars fit the frame and calendar popovers fit the viewport with every column and both navigation actions reachable” including the 320px and 768px reproductions. All eight Chromium viewport and direction cases passed, including the last day, presets and restored trigger focus after dismissal. The 320px case also checked the two-month popup with axe.

## 6. Verification code entry

- [x] 6.1 Let slots shrink and tighten group gaps. Verify `input-otp-layout.browser.test.tsx` — “four, six and eight digits fit 238px and entry preserves code order” by typing and pasting in both directions, checking the active slot and last digit. Passed all six keyboard and native paste cases at 238px in Chromium, including the last digit. The upstream transparent input may reserve extra space for password managers. The visible slots stay inside the host.
- [x] 6.2 Name every OTP input in the demos and copied snippets. Mark the named input itself aria-invalid in the invalid demo and snippet, retaining the visual slot feedback. Verify `otp-examples.browser.test.tsx` — “OTP inputs expose meaningful names and the correct validity with a visible final slot” with axe. Check inactive invalid slots against the danger token as well as the active digit. Inspect every OTP Code tab for the matching accessible name and input validity. Passed six docs browser cases. Eight detail inputs had names, including the invalid input. Checked all six Code tabs, including the previously incomplete Lengths snippet, with mocked clipboard writes.

## 7. Remaining preview overflow

- [x] 7.1 Fit Tabs and Copy Block in their tiles while retaining local value scrolling. Extend `preview-bounds.browser.test.tsx` — “tabs and copy actions stay operable without crossing tile edges” in both directions at all audit widths. Shared adaptive preview padding from 4.2 fixed both tiles. The two direction cases passed at all four widths, including changing tabs, scrolling a long value locally and copying it through a mocked clipboard.

## 8. Split and lower priority actions

- [x] 8.1 Add a single stable divider to filled split actions and document the distinction between secondary and outline. Verify `button-group.browser.test.tsx` — “each segment focuses and presses independently across one divider” in both themes and directions, including a wrapped trigger. The wrapped trigger also left an 8px inner radius on the preceding button at baseline. Check both corners, touching edges and a real menu opened from the keyboard in each theme and direction. Check the Buttons showcase for distinct secondary fill and outline border. Chromium passed the four primary and secondary split cases in both directions. The Buttons preview explains when to use fill or outline. The split action and wrapped trigger retained independent focus, press and click behaviour.

## 9. Loading buttons

- [x] 9.1 Keep width stable for unchanged labels with and without a standard icon. Show the transition in the demo. Verify `button-loading.browser.test.tsx` — “loading preserves width, sibling position and name while blocking repeat activation” across sizes and reduced motion. Chromium passed the loading matrix across four sizes, with and without a standard leading icon, including emulated reduced motion, busy state, accessible name and unchanged layout. The demo has a live Loading control. A direct SVG lost 16px in the first implementation. Include direct SVG and trailing hint children in the geometry checks. The xs spinner also moved its sibling by 2px when replacing a plain SVG. Check both plain and sized leading icons.

## 10. Popup navigation

- [x] 10.1 Make highlighted Select and DropdownMenu rows distinct from selected rows. Verify `popup-focus.browser.test.tsx` — “arrow navigation shows a 3:1 cue, retains selection and returns focus on Escape” with axe, both themes, disabled options and keyboard-opened examples. All 28 focused Chromium tests passed, including six highlight cases and the RTL submenu. Wait for the submenu trigger before focusing it. Base UI can retain option nodes after closing, so verify aria-expanded and focus return.

## 11. Slider values

- [x] 11.1 Add optional value display. Verify `slider.browser.test.tsx` — “single and range readouts follow drag, keys and controlled changes without renaming thumbs” including the off default, locale and number formatting. All 37 Slider tests passed. The readout follows Base UI formatting without a second copy of the value. Tested drag, keys, controlled updates, off default and thumb names.
- [x] 11.2 Update the Price example and matching snippet. Verify `number-locale.browser.test.tsx` in `apps/docs/src/__tests__` — “both formatted prices update independently”. Run `vp pack && vpr budget` in the UI package. Both locale browser tests passed with the Price example using en-US USD for predictable pre-rendering. Package build and budget passed at 52.03 kB JS and 3.42 kB CSS.

## 12. Profile demo

- [x] 12.1 Wire local save, status, cancel and dismissal on both profile previews and update matching code. Verify `profile-demo.browser.test.tsx` — “save confirms, restores focus and persists locally while cancel and Escape discard edits” with axe on the open dialog. Four Chromium cases passed, including Enter, outside press, restored focus, saved values, axe and code copying. The Basic example originally lacked a Code tab.

## 13. Patterns and touch guidance

- [x] 13.1 Add keyboard discovery of Patterns plus account settings and notification preferences. Verify `patterns.browser.test.tsx` — “desktop and mobile keyboard navigation focuses the destination after navigation closes and preserves component discovery” and “patterns support correction, save and labelled toggles”. The new /patterns route is linked beside Overview. The combined pattern and SEO run passed all 18 tests, including keyboard navigation from the mobile sheet and desktop sidebar, component search, correction and save.
- [x] 13.2 Show comfortable touch spacing and scoped control tokens. Verify `patterns.browser.test.tsx` — “comfortable toggle rows, menu trigger and items have disjoint 44px high or larger targets while compact sizes remain unchanged”. Click the padded area of each row. Tested the edges of both 48px labels, 32px compact switches and 44px menu targets at 320px. Wait for the opening transition to finish before measuring the menu items. The form scopes the control border separately from the card. The fixed trigger name hid the chosen day. Include the current schedule in its accessible name and mark the selected menu radio item.

## 14. Dialog patterns

- [x] 14.1 Add create-project and destructive confirmation examples with deterministic outcomes. Verify `patterns.browser.test.tsx` — “create, cancel and confirm affect only local fixtures and restore focus” with axe. Document and inspect card borders, field edges, popup elevation and inset dialog shadow together in both themes. Four dialog-patterns.browser.test.tsx cases passed at 320px in both themes with axe, explicit confirmation, cancellation, reset and restored focus. Compared the built cards, stronger form edges, floating menu and wider inset dialogs. On phones the creation dialog fills the screen and the removal alert stays inset. All 48 overlay checks fit and returned focus.

## 15. Data patterns

- [x] 15.1 Add the filtered, paginated table and request states. Verify `patterns.browser.test.tsx` — “filter and page through results, then exercise loading, empty, error and retry” with deterministic data and reachable actions at 320px. Four data-patterns.browser.test.tsx cases passed, including filtering and page reset, narrow controls, loading completion, empty, error, retry, focus and axe. The empty state is the default. Complete and Retry both return Website refresh locally. Chromium dropped focus to the body when the last Next button became disabled. Keep focus in the pager on reaching either end.

## 16. Integration check

- [ ] 16.1 Run `vpr ci` at the root and `vpx openspec validate component-ux-audit --strict`. Check active deltas for conflicting requirements before archive, especially `redesign-docs-showcase` and `one-control-surface`.
- [ ] 16.2 Compare the built overview, affected detail pages and six patterns at 320, 390, 768 and 1280px in both themes and directions. Record viewport, fixture state and screenshots for visual regression review. Check inline controls against their frames, open overlays against the viewport and their own scrollable surfaces, focus return, hierarchy and reduced motion. Record any remaining exceptions on this task.
