# Proposal

## Why

Every glass control carries its own `backdrop-filter: blur(18px) saturate(175%)`: each field, filled button, badge, checkbox and switch thumb. The browser reruns those filters on every frame that scrolls or animates. On a flat page or card the blur has nothing to soften, so the cost buys no visible effect. Dialogs add a blur over the whole viewport.

With Chromium's software renderer standing in for a weak GPU, blur is nearly the entire frame cost of a docs page, and typing in a dialog at 2560×1440 averages 90 ms per frame. See `design.md` for the measurements.

## What Changes

- Controls and inline surfaces that sit in the layout keep the glass gradient, rim and shadow, and stop blurring what is behind them. This covers fields, filled buttons, badges, toggles, sliders, tabs, pagination, Banner, CopyBlock, the active sidebar item, Collapsible and the standalone calendar.
- Blur stays where content passes behind the surface: Popover, DropdownMenu, Select and toasts, anything inside a `.rixl-clear` media frame, custom elements with the `rixl-glass` class, and a Button or Badge with an explicit `glass` prop.
- The dialog and mobile sidebar overlay dims the page without blurring it. `overlayProps={{className: "backdrop-blur-sm"}}` restores the blur on a dialog.
- A sticky `TableHeader` uses the solid page colour in place of a 90% tint with a blur.
- The slider thumb gets a solid base, so the track no longer needs a blur to stay hidden behind it.
- The docs header follows the same rule.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `design-system`: adds a requirement that limits backdrop blur to surfaces that float over content. It supersedes the "backdrop blur" wording of `unified-glass` for controls in the layout.

## Impact

- `packages/ui`: `preset.css`, `lib/glass.tsx`, `lib/classes.ts`, and the button, badge, tabs, slider, dialog, table and date-picker styles.
- `apps/docs`: header style and the Glass page.
- No export or prop changes. Consumers see a sharp page behind dialogs. An app that places an automatic glass button over a photo outside `.rixl-clear` adds `glass` to keep the blur.

## Non-goals

- Detecting slow devices at runtime. `prefers-reduced-transparency` and `data-opaque` still turn glass off entirely.
- Changing shadows, rims or avatar artwork. Removing the shadows or rim masks saved little next to the blur, and avatars cost under 1 ms per frame once the blur was gone.
