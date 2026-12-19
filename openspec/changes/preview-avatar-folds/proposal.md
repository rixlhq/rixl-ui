## Why

The Avatar examples show initials and photos. Readers need a way to judge whether a generated fallback stays recognizable in a compact row and across themes.

## What Changes

Move the deterministic fold generator into `@rixl/ui/avatar`. Add an optional `name` prop to `Avatar` and `AvatarFallback` so an `Avatar` without an explicit `AvatarFallback` automatically shows fold artwork (using `name`, or a child `AvatarImage`'s `alt`) while loading or when an image fails. Lead the Avatar docs page with one responsive gallery using `<Avatar name={name} />` directly. Keep explicit `AvatarFallback` children (initials or icons) as overrides.

## Capabilities

### New Capabilities

- `avatar-preview` covers the interactive example on the Avatar docs page.

### Modified Capabilities

- `avatar` gains automatic generated fold fallbacks on `Avatar` and `AvatarFallback`.

## Non-goals

Image upload, saved names, or exporting the low-level generator helper as public API.

## Acceptance

The initial order starts with Max, Yusuf, Toheeb and Elizabeth. Typing updates the first avatar locally. The gallery shows twelve distinct names in the active docs theme. Changing the size preserves the artwork. The stacked group shows the visible members and an overflow count. An `Avatar` with `name` (or an `AvatarImage` with `alt`) and no `AvatarFallback` renders the generated folds until the image loads, and explicit `AvatarFallback` children still override it.

## Impact

Minor additive feature in `@rixl/ui/avatar` (optional `name` prop on `Avatar` and `AvatarFallback`, automatic fallback when omitted) plus docs showcase updates. Existing consumers using `AvatarFallback` with children are unchanged. No new dependencies or breaking changes.
