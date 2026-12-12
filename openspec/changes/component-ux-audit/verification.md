# Component audit verification

## First integration pass

Measured on the production docs build in Chromium. The 20 routes were the overview, Patterns, Button, Button Group, Checkbox, Radio Group, Switch, Slider, Select, Dropdown Menu, Input, Input Area, Input Group, Input OTP, Date Picker, Pagination, Locale, Tabs, Copy Block and Dialog. Captured the default fixtures at 320, 390, 768 and 1280 CSS pixels wide by 880 high in light and dark, left-to-right and right-to-left. The RTL run also emulated reduced motion. All six Patterns cards shared the same page.

- Local evidence in the ignored review folder uses `reviews/snapshots/<route>-<theme>-<direction>-<width>.jpg`, with `index` for the overview. The additional Patterns captures end in `-menu`, `-dialog` or `-alertdialog` before the extension. The menu starts on Monday, the creation form is empty and removal targets Brand refresh. `results.json` records geometry and focus. The capture script is local in `reviews/visual.mjs`. No binaries are shipped.
- No page had horizontal document overflow. The 320px Locale tile originally ended at x=303 but its field extended to x=309. In RTL the field began at x=11 against x=17. Giving the tile one shrinkable grid column removed both overruns. The long Tabs detail example deliberately scrolls inside the tab list. At 320px End brought Settings into view in both directions without scrolling the document horizontally.
- All 48 open Patterns overlays fit, including their actions. Escape restored the opener. The menu floats over a quiet card border. Wider dialogs use deeper shadows. On a phone the creation form fills the screen and the alert stays inset. The table now keeps focus on the page summary when the active direction becomes unavailable.
- The disabled Select outline measured 2.42:1 against the light popup before the last correction. With an opaque outline and muted text it measured 8.04:1 light and 10.81:1 dark. This is an sRGB canvas calculation using the popup surface, computed outline colour and row opacity.
- A bounds check cannot establish the appearance of a pressed corner, glyph alignment or movement within a tile. The follow-up checks exercise those states. Chromium and axe do not establish physical device or screen-reader behaviour.

## Pending delta reconciliation

Verified against source before archive. Apply these distinctions when merging the pending changes. None of the earlier changes was archived here.

- Keep the shared control surface and size contracts from `one-control-surface`. Its exact decorative border and focus-border class examples are superseded by the separate control border, 2px focus outline and persistent error edge. Preserve the independent Badge and BreadcrumbLink guarantees from `surface-polish` and shared helpers from `shared-component-code`.
- Keep the disabled treatment in `field-control-chrome` at rest. When a disabled radio receives keyboard focus its outline stays opaque while its indicator remains muted. Disabled labels stay readable.
- Preserve `kumo-button-api` icon replacement. The generic leading spinner in `design-eng-polish` applies to buttons with a leading icon. For plain labels, reserve the original width and center the spinner over it.
- Merge the additive example and Patterns requirements with discovery, copying and focus restoration in `redesign-docs-showcase`. Patterns is outside the component registry. Keep the `pagination-kumo` public API, `date-picker-layout` caption geometry and `toaster-select-polish` selection transition. Keyboard highlight is a separate state.
