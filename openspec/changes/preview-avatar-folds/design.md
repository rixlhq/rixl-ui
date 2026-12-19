## Context

The docs registry separates the home tile from the ordered detail examples. Base UI's `AvatarFallback` renders whenever `imageLoadingStatus !== "loaded"`.

## Goals / Non-Goals

Ship the deterministic fold generator inside `@rixl/ui/avatar` so avatars without an explicit fallback show generated artwork automatically, and keep the docs gallery showcasing that real component API. Leave the low-level generator internal and keep existing `AvatarFallback` children as overrides.

## Decisions

**Chosen** — Keep `avatarFolds` internal in `packages/ui/src/components/avatar/avatar-folds.ts`. Add optional `name` props to `Avatar` and `AvatarFallback`. When `Avatar` has no `AvatarFallback` child (direct or inside a `Fragment`), render Base UI's `AvatarPrimitive.Fallback` with the generated folds seeded by `name` or the first child `AvatarImage`'s `alt`. Explicit empty `<AvatarFallback />` inherits `Avatar`'s `name` via context without rendering a duplicate fallback; explicit `children` override the artwork.

**Chosen** — Use one docs gallery that inherits the docs theme. Show six columns when space permits and wrap on narrow screens. Use local input state, per-instance gradient IDs and a thin theme-aware inset rim.

**Alternatives considered** — Theme-specific palettes would change a person's visual identity when switching themes. A published generator would commit consumers to an experimental design.

**Dropped** — Rotating a fixed outline made names look too similar. Vary curve geometry instead. Darken the deepest red fold to distinguish it at row size.

**Dropped** — Repeating the selected person at every size crowded the preview. The first revision kept one profile per theme.

**Dropped** — Side-by-side panels repeated the same people and left less room for different colors. Use one set of names and resize the whole set together.

**Dropped** — Scoring each candidate by its smallest visible layer produced competing intersections. A broad central highlight between two offset curves restores the original depth. Vary the Bézier controls by name and turn the whole composition together so the light follows the folds.

**Dropped** — Fixed palettes and six starting angles repeated too often. Derive hue, nearby highlight and shadow tones, rotation and curve controls from the normalized name hash. Calibrate the generator once for the requested starting colors and the original tilt for the first avatar without checking individual names. Keep the same gradient layering and circular crop across people.

**Evidence** — The original Classic folds gallery showed two rows of six people. The browser test checks the rendered geometry, gradient stops and layout.

## Risks / Trade-offs

Different names can share a color or similar curves. Always show the selected name alongside its avatar.
