# Proposal

## Why

Apps repeat the same dismiss button, filter lists, file checks and sortable headers. These controls should share keyboard handling, localization and Glass styling.

## What Changes

Extend Dialog, Select and Table. Expose the existing field layout and add one FilePicker for browsing and dropping files.

## Capabilities

### Modified Capabilities

- `design-system` gains optional interactions on existing controls and new field and file selection exports.

## Impact

The UI package, its subpath exports, tests and live docs change. Apps own query state, sorting, selection scope and uploads.
