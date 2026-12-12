# Component usability and visual hierarchy

## Why

In the Chromium showcase audit, tabbing to an invalid field left its border, fill and ring unchanged. A wide window also hid layout problems in narrow panels, including page controls crossing into another preview and a clipped second calendar month.

## What Changes

- Separate control boundaries, keyboard focus and error feedback. Strengthen secondary destructive text through hover and press.
- Fit Pagination, DatePicker and InputOTP to the space their parent provides. Repair clipping in the showcase itself.
- Distinguish split actions, stabilize loading buttons, clarify menu highlights and offer visible Slider values.
- Keep compact geometry. Document a comfortable touch layout and how pages, cards, controls, floating surfaces and dialogs layer together.
- Give OTP examples accessible names, finish the profile save interaction and add six realistic patterns for regression checks.
- Refine split-button press states, date trigger iconography, tight Copy Block and Pagination layouts, overview stability and popup anchoring during interaction.

## Capabilities

### New Capabilities

- `docs-showcase` covers usable live examples and patterns. This path is also proposed by `redesign-docs-showcase` and is absent from the current spec inventory. Merge the distinct added requirements into that same capability when archiving.

### Modified Capabilities

- `design-system` gains requirements for visual states, constrained layouts and interaction feedback. Its existing export, override, tint and popup guarantees remain in force.

## Impact

The proposal affects the UI preset, shared classes, controls and their browser tests in `packages/ui`, plus examples, layout and tests in `apps/docs`. Dashboard and landing consumers will see updated default styling and reflow on upgrade.

No breaking API change is intended. Keep existing exports, props, size defaults, theme opt-in, accessible names and actions. New tokens and visible Slider values are additive. Existing custom themes may need to tune the new tokens. No new runtime dependency is planned.

## Non-goals

No brand accent, global type or radius change, global density switch, new overlay primitive, production data service or redesign of the docs shell. This proposal records future work only.

## Acceptance

- Keyboard users can locate focus even with errors present. Enabled control boundaries and focus indicators reach 3:1 against their specified surroundings, and secondary destructive text reaches 4.5:1 through press in both preset themes.
- At the audited widths, users can reach all navigation actions, days and digits without adjacent demos overlapping or frames cutting off controls.
- Split actions are distinguishable, loading preserves width for unchanged labels, selected options remain distinguishable from keyboard highlights and optional slider values track input.
- Touch recipes, named examples, functioning local save feedback and six patterns have repeatable checks. The task list identifies the evidence required before each item can close.
