# Proposal

## Why

A default toolbar pairs a 36px field with 40px segmented tabs and a 38px search select. Compact field text sits low, and a sidebar count can overlap a long label.

## What Changes

Align single-line controls, sidebar trailing content and table header type. Document sizes with live examples. Move the direction setting to the docs sidebar and align the search shortcut and theme controls.

## Capabilities

### Modified Capabilities

- `design-system` gains consistent row sizing and spacing.

## Impact

The default segmented list shrinks by 4px. Consumers relying on its measured height or on compact and large field text widths may need layout adjustments. Public props and default size names stay compatible.

## Non-goals

Dashboard adoption, new size props and changes to pagination targets are separate work.

## Acceptance

The browser scenarios below the design-system delta cover shared sizes, narrow navigation and label clearance. Verify the docs guide on phones and desktop.
