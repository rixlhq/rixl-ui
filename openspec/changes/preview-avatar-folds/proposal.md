## Why

The Avatar examples show initials and photos. Readers need a way to judge whether a generated fallback stays recognizable in a compact row and across themes.

## What Changes

Move the deterministic fold generator into `@rixl/ui/avatar` and remove the `AvatarFallback` and `AvatarFallbackProps` exports. `Avatar` automatically renders generated fold artwork (using `name`, or a child `AvatarImage`'s `alt`) when no image is shown, while it loads, or if loading fails. Lead the Avatar docs page with one responsive gallery using `<Avatar name={name} />` directly and remove the initials/icon fallback example.

## Capabilities

### New Capabilities

- `avatar-preview` covers the interactive example on the Avatar docs page.

### Modified Capabilities

- `avatar` replaces `AvatarFallback` with automatic generated fold artwork on `Avatar`.

## Non-goals

Image upload, saved names, or exporting the low-level generator helper as public API.

## Acceptance

The initial order starts with Max, Yusuf, Toheeb and Elizabeth. Typing updates the first avatar locally. The gallery shows twelve distinct names in the active docs theme. Changing the size preserves the artwork. The stacked group shows the visible members and an overflow count. An `Avatar` with `name` (or an `AvatarImage` with `alt`) renders the generated folds until the image loads.

## Impact

Breaking change in `@rixl/ui/avatar`: removes `AvatarFallback` and `AvatarFallbackProps`. Consumers should drop `<AvatarFallback>` and pass `name` on `<Avatar>` (or `alt` on `<AvatarImage>`). No new dependencies.
