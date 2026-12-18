## Context

Glass renders on both native fields and elements that support generated content.

Text inputs match `:focus-visible` after a pointer click as well as keyboard navigation. A thin outline leaves the field shadow and error border intact without adding a stripe below the field. Increase the outline width under increased contrast and forced colors.

## Decisions

- Switch previews the drag directly on its thumb. The checked value changes only after release so a user can drag back or scroll without changing a form. Three pixels of movement count as tap tolerance. The thumb travels one width in the inline direction, matching the checked transform. Base UI handles activation because touch browsers can omit the click after a drag.

- Apply the same material directly to the glass class in the nearest theme. Use a neutral gray dark fill and theme-aware ink.
- Use light and shadow on opposing edges. Keep the rim independent of the fill.
- Shade inputs vertically, including groups, text areas and digit slots. Clip the shared rim to the border area so native inputs can paint it without a wrapper. Use a solid boundary for opaque surfaces and browsers without border-area clipping.
- Preserve opaque fallbacks, state colors and class overrides.
- Give primary actions a stronger tint and inverted text so they stand out beside neutral actions. Both use the same blur and rim.
- Clip the edge of scrollable popup panels to the border like native fields. A positioned pseudo-element would move with the contents.
- Safari 27.2 matched neither the reduced-transparency query nor its negation. Apply the opaque fallback when the preference matches explicitly.
- Center two static radial highlights on the top and bottom edges. Clip both to the field border or the masked rim. Keep legacy motion props and imports usable without adding hover targets or tracking the pointer.

## Risks

The public prop type changes. Migrate named values to `glass` and remove manual surface attributes. Verify every gradient stop over contrasting backgrounds.
