# Design

## Context

The library already has Base UI dialog and selection primitives, field chrome and native tables. The compiled entry points share a 53 kB Brotli budget.

## Goals / Non-Goals

Make common interactions available through the existing families. Applications choose their data and transport.

## Decisions

- A nonblank localized close label opts into a DialogClose rendered as a circular ghost Button. Logical placement follows writing direction. Alerts stay centered.
- Field shares InputField validation and label associations. Select uses Base UI Combobox for editable queries over known choices. Keep query text independent from selection and preserve compound Select callers.
- Sort buttons sit inside column headers. Checkboxes expose mixed selection. Compose these with Pagination in the docs.
- FilePicker checks files from both the native chooser and drop events before invoking callbacks. Native controls remain keyboard accessible.

## Risks / Trade-offs

Check focus restoration, RTL and small viewports in Chromium. Measure the packaged output and keep the existing budget and source maps.
