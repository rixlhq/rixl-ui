## Why

Selecting a range changes the trigger width and shifts the open calendar under the pointer. Standalone calendars and neutral feedback surfaces look flat alongside the glass popover. Two home page guides use placeholders.

## What Changes

- Anchor the range example to the logical start of its trigger.
- Use one glass surface per calendar or accordion row. Distinguish selected dates and month controls from the grid.
- Give neutral banners and badges glass. Use translucent status glass with coloured headings and neutral descriptions.
- Give transient toast cards the same glass reflections, with a stronger base over page content.
- Use responsive artwork on all four guide links.
- **BREAKING** Replace the experimental Alert exports, slots, package subpath and docs page with Banner.
- Use subtle green and amber badge tints and a solid destructive badge. Align expanded panel content with its trigger.

## Capabilities

### New Capabilities

### Modified Capabilities

- `design-system` covers calendar positioning and surface defaults.

## Impact

DatePicker, Banner, Badge, Toaster, Collapsible and their docs. A glass prop opts a Collapsible into a shared row surface.
