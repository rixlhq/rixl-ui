# Keep a single panel in the tab layout

## Why

An outgoing tab can still occupy space when the next panel appears. The extra panel and gap briefly push content down.

## What Changes

Remove the outgoing panel from layout immediately. Keep the selected panel's entrance fade. This fixes a layout defect without changing exports, props or selection defaults.

## Capabilities

### Modified Capabilities

- `design-system` — tab panel layout during activation.

## Non-goals

Equalizing different content heights, changing focus and scrolling, or setting page dimensions.

## Acceptance

Switching between equal-height panels in either direction keeps the tab group height and panel position stable during the fade.
