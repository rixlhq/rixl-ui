# Design

## Context

Consumers already import the Tailwind preset and supply their own media and fonts.

## Goals / Non-Goals

Share Return across native elements and React components. Keep player state and font delivery in each app.

## Decisions

- **Chosen** Use CSS pseudo-elements for edge blur and vertical reflections. Add a scrim for white labels over bright media and let the nearest theme scope supply Pearl.
- **Alternatives considered** Extra child nodes complicate composition and pointer tracking adds work to every frame. An untinted filter can leave white text over bright footage.
- **Dropped** None.
- **Evidence** The study defines a 40px Original and 22px Pearl filter. Chromium can verify computed filters and stacking at a control's hit target.

## Risks / Trade-offs

The scrim darkens the original colors. Keep it local to controls. The raw preset already uses 3.42 kB of the 3.5 kB Brotli allowance, so keep comments concise and check the budget.
