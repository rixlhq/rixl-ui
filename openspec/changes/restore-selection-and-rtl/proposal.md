# Restore selection visibility and RTL spacing

## Why

A selected checkbox looks empty on both light and dark backgrounds. Mirroring the docs can leave the tab pill over the wrong option and remove the inset next to the page outline.

## What Changes

- Paint the full selection behind checkmarks and mixed-state dashes.
- Align the tab indicator after a press or live direction change. Use opacity for tab press feedback so the measured trigger stays still.
- Use logical spacing and direction-aware navigation in the component examples.

## Impact

Non-breaking visual fixes in Checkbox, Tabs and the docs. Consumers keep the same exports and defaults.

## Non-goals

Renaming Alert and changing the default glass treatment are separate design decisions.

## Acceptance

Checked and mixed controls visibly contrast with their marks. Switching the page direction keeps the indicator aligned and preserves the space between the outline rule and its labels.
