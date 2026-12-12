# Design

## Context

Measured in Chromium against the locally built docs at base `a970d34`. The audit swept 35 showcase routes plus the overview at 320, 390, 768 and 1280 CSS pixels. It sampled light and dark themes and specific keyboard paths. It did not exercise every state in every combination. The numbers below are observations to reproduce, not automated test results for the proposed changes.

## Audit index

Use the checkboxes in [tasks.md](tasks.md) for implementation status and evidence. The original measurements are under Decisions below. Add new observations to their matching task, or add a scenario and task when the existing checks do not cover them.

| What to look for                                                               | Tasks     |
| ------------------------------------------------------------------------------ | --------- |
| Faint field edges, missing focus on errors, active OTP digit                   | 1.1–1.3   |
| Unclear checkbox, radio and switch states, dim labels and slider               | 2.1–2.2   |
| Destructive button text fading on hover and press                              | 3.1       |
| Pagination overlapping the next tile, narrow German page controls              | 4.1–4.2   |
| Clipped calendar columns and second month, popup reachability                  | 5.1–5.2   |
| Last code digits cut off, unnamed examples, invalid state missing on the input | 6.1–6.2   |
| Tabs and Copy Block escaping previews                                          | 7.1       |
| Split button seam and secondary versus outline hierarchy                       | 8.1       |
| Loading button width and motion                                                | 9.1       |
| Keyboard highlight versus selection in popups                                  | 10.1      |
| No visible price range while adjusting Slider                                  | 11.1–11.2 |
| Profile save has no visible result                                             | 12.1      |
| Touch spacing, surface elevation and six complete examples                     | 13.1–15.1 |
| Cross-component regression review, responsive bounds and reduced motion        | 16.1–16.2 |

## Goals / Non-Goals

Preserve the neutral palette, compact 28/32/36/40px size scale at the default root size, 8px medium radius, existing motion and reduced-motion support. Keep component fixes independent of docs wrappers. The suggested numeric targets are project acceptance criteria, including disabled label readability. They do not constitute a general accessibility certification.

## Decisions

### 1. Give each visual cue one job

- **Chosen** — Add scoped light and dark `--rixl-control-border` and `--rixl-focus-ring` tokens in `packages/ui/src/styles/preset.css`. Keep `--rixl-border` for decoration. Use a separated, high-contrast focus indicator on fields and toggles, with an inset treatment where adjoining slots would clip it. Preserve invalid borders and messages on blur. Remove the persistent error halo and tint from fields. Keep the group wrapper and active OTP slot in sync with the actual input. Dim disabled controls independently of their labels.
- **Alternatives considered** — Darkening all lines would emphasize table rules and card edges. Replacing the error border on focus would obscure validation. Changing the existing ring globally would affect unrelated links and sidebar controls.
- **Dropped** — None.
- **Evidence** — Measured by painting computed preset colours to an sRGB canvas and comparing relative luminance. The border against the page was 1.31:1 light and 1.37:1 dark. Invalid Input, InputArea and Select had the same painted border, fill and shadow before and during keyboard focus. Axe reported 3.41:1 for the disabled Slider label in light mode. Verified against source in `src/lib/classes.ts`, `components/input/input-variants.ts`, `input-group/input-group-class-name.ts` and `input-otp/slot.tsx` under the UI source tree.

### 2. Size for the parent

- **Chosen** — Let information and navigation wrap independently. Tighten gaps before reducing available input space and keep the 44px pagination buttons. Use available inline space to stack full months and let OTP groups share the remaining width after the separator. Reduce docs padding for narrow frames. Preserve focus and selection across resizing. Keep intentional scrolling within the Copy Block value and table.
- **Alternatives considered** — A viewport breakpoint cannot detect a narrow panel on desktop. Clipping hides actions. Dropping the second month or first and last page actions changes what the caller requested. Avoid inline-size containment on a shrink-to-fit calendar without an explicit sizing strategy.
- **Dropped** — None.
- **Evidence** — Measured 114px of excess scroll width in the Pagination overview tile at 1280px, 139px in the two-month example at 768px and 58px in the eight-digit example at 320px. Verified against source in `pagination/pagination.tsx`, `date-picker/date-picker-caption-class-names.ts` and `apps/docs/src/styles.css`. With default spacing, seven 36px columns need 252px, or 278px including standalone padding and borders. The 320px example stage currently leaves 238px after padding. Test the ordinary seven-column calendar without optional week numbers.

### 3. Make actions predictable

- **Chosen** — Tune secondary destructive foreground against each settled fill, preserving shared feedback tints. Show a single logical divider on adjoining filled actions and preserve focus across it. For standard buttons, keep the unchanged label's layout contribution while showing the spinner and keeping the accessible name. Use an independent highlight cue beside the persistent selection mark in popups.
- **Alternatives considered** — Retuning global danger risks regressions in alerts and badges. Fixed button widths fail with translations. A shared fill alone makes a split action look like one menu button.
- **Dropped** — None.
- **Evidence** — Measured secondary destructive text against its computed fill after transitions using the same canvas method. Light rest, hover and press were 4.89, 4.49 and 3.93 to one. Dark values were 5.06, 4.32 and 3.74. Verify unrounded ratios in tests. The rendered Deploy group lacked a visible seam. Width stability and popup clarity are proposed improvements. See `button/button.tsx`, `button-group/button-group.tsx` and `src/lib/classes.ts`.

### 4. Add optional feedback and document density

- **Chosen** — Propose opt-in `Slider showValue`, default off, with the existing format and locale. Follow Progress for label alignment. Document comfortable layouts with existing class overrides, larger labelled rows and roomier menu targets. Keep compact defaults. Use the page background, bordered card surface, stronger control edges with minimal shadow, raised popup shadows and the strongest elevation on inset dialogs. Demonstrate secondary fill versus outline in context.
- **Alternatives considered** — Always showing numbers changes layouts. A global density provider would introduce inheritance and portal decisions before the recipes are tested.
- **Dropped** — None.
- **Evidence** — Verified against source in `slider/slider.tsx`, `card/card.tsx`, `dialog/dialog-variants.ts`, and the Slider and Progress showcases. The current price example supplies two values and names without a visible readout. Density and elevation are design recommendations.

### 5. Exercise compositions in docs

- **Chosen** — Use local state and deterministic fixtures. Keep patterns separate from package import metadata. Track the six examples in the docs delta. Combine interaction and geometry assertions with a repeatable visual review of both themes.
- **Alternatives considered** — Isolated specimens miss clipping by ancestors. Live services make save and retry examples unpredictable. Pixel comparisons alone cannot check focus or accessible names.
- **Dropped** — None.
- **Evidence** — Axe on the light example stages reported seven unnamed OTP inputs. In the basic profile example, activating Save changes left the dialog open. Verified the bare button in `apps/docs/src/showcases/dialog.tsx` and omitted names in `input-otp.tsx`. The registry derives a package import for component entries.

## Risks / Trade-offs

- Older pending changes such as `one-control-surface` describe exact class names. Reconcile those examples and tests with this later visual contract during implementation and check archive order before merging deltas. Preserve shared sizing, consumer overrides and existing component semantics.
- A custom theme that only overrides the existing border or ring may need new overrides. Document the scoped tokens and test nested light and dark surfaces. Keep unrelated shadow, tint and ring rules intact.
- Frame clipping can mask overflow even when the page width passes. Compare inline control bounds with clipping ancestors. For open overlays check viewport and popup bounds and exercise the final action in both directions. Use fixed dates for calendar checks.

## Migration Plan

Land each numbered task group independently after its checks and owner commit. Document visual defaults and new tokens in the examples. Roll back an affected group with its tests and dependent examples together. No data migration is needed.

## Follow-up from use of the live examples

The owner reported square split controls on click, a broken calendar caret, cramped Copy Block values, awkward Pagination, moving overview examples and lateral movement of search and anchored popups. Treat these as interaction reports. Reproduce each before attributing a cause. Static bounds miss moving controls and changes to a corner during a press.

Keep the restrained Rixl palette and the Kumo pagination interaction model. Align the summary and navigation as a unit, use tabular figures, group related actions and let the host width determine reflow. Avoid a stack of isolated heavy outlines. Keep the copy title, scrollable value and pinned actions on one line. The first two-row treatment was rejected. Keep active controls in place while text and example panels change. For anchored overlays separate the layout reference from press transforms or suppress scaling on that trigger, preserving the popup's own entrance and reduced-motion behaviour. Prefer CSS and existing primitives over observers or per-frame updates.
