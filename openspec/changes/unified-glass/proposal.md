# Unified glass

## Why

Two material names asked callers to choose a fill for the background. A white reflection disappeared on light surfaces and diagonal shading crossed long text.

## What Changes

- Use a single theme-aware glass material on media and plain surfaces.
- **BREAKING** Replace named glass values with a boolean on Button and Badge. Retire the surface selector and contrast tint.
- Keep directional reflections on compact controls. Use vertical shading on wide fields.
- Let one container light nearby glass edges from a shared pointer position.

## Capabilities

### Modified Capabilities

- `design-system` shares glass across components and custom markup.

## Impact

The preset, controls and docs guide change together. Consumers migrate named values to the bare `glass` prop.

## Non-goals

Video playback behavior is outside this change.

## Acceptance

Verify both themes, text contrast on media, field gradients, reduced transparency, consumer overrides and package budgets.
