## Context

Glass renders on both native fields and elements that support generated content.

Text inputs match `:focus-visible` after a pointer click as well as keyboard navigation. A shadow along the bottom edge follows rounded corners and keeps the glass reflection and error border readable. Use the existing focus token for contrast and restore the full outline when increased contrast is requested or the browser suppresses shadows in forced colors.

## Decisions

- Switch previews the drag directly on its thumb. The checked value changes only after release so a user can drag back or scroll without changing a form. Three pixels of movement count as tap tolerance. The thumb travels one width in the inline direction, matching the checked transform. Base UI handles activation because touch browsers can omit the click after a drag.

- Apply the same material directly to the glass class in the nearest theme. Use a neutral gray dark fill and theme-aware ink.
- Use light and shadow on opposing edges. Keep reflection motion optional and separate from the fill.
- Shade inputs vertically, including groups, text areas and digit slots. Clip the shared rim to the border area so native inputs can paint it without a wrapper. Use a solid boundary for opaque surfaces and browsers without border-area clipping.
- Preserve opaque fallbacks, state colors and class overrides.
- Give primary actions a stronger tint and inverted text so they stand out beside neutral actions. Both use the same blur and rim.
- Clip the edge of scrollable popup panels to the border like native fields. A positioned pseudo-element would move with the contents.
- Measure Page-wide proximity from the nearest point on the control. Ease along the shorter arc inside a 112 px radius and return to rest outside it.
- Taper the two highlights along the same masked edge in the Vertical preview. A vertical linear gradient gives every pixel along a horizontal edge identical brightness.

## Risks

The public prop type changes. Migrate named values to `glass` and remove manual surface attributes. Verify every gradient stop over contrasting backgrounds.
