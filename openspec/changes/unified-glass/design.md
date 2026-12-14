## Context

Glass renders on both native fields and elements that support generated content.

## Decisions

- Apply the same material directly to the glass class in the nearest theme. Use a neutral gray dark fill and theme-aware ink.
- Use light and shadow on opposing edges. Keep reflection motion optional and separate from the fill.
- Shade inputs vertically, including groups, text areas and digit slots.
- In interactive mode a single pointer handler supplies viewport coordinates to the optional stylesheet. A fixed radial gradient lights all nearby edges, including adjacent controls. Native fields clip the reflection to their border. No steering elements cover text or drag targets.
- Preserve opaque fallbacks, state colors and class overrides.

## Risks

The public prop type changes. Migrate named values to `glass` and remove manual surface attributes. Verify every gradient stop over contrasting backgrounds.
