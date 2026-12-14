# Proposal

## Why

The page field looks like a fraction beside the item range. The existing size picker requires composing the entire footer.

## What Changes

- Show the current page alone in a Pearl control group and describe the page count to screen readers.
- Let the default layout offer page sizes and a page dropdown. Show both in the docs.

## Capabilities

### New Capabilities

### Modified Capabilities

- `design-system` gains a pagination layout and selection contract.

## Impact

The visual default changes. The API is backward compatible because the new props are optional and existing compositions still own their page changes.

## Non-goals

Data loading and cursor management belong to the caller.

## Acceptance

The range and controls align at opposite ends of a wide footer, fit a narrow panel, and allow keyboard users to jump to a page or change the page size.
