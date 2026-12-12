# Design

## Context

Consumers already import the Tailwind preset and supply their own media and fonts.

## Goals / Non-Goals

Share Return across native elements and React components. Keep player state and font delivery in each app.

## Decisions

- **Chosen** Use CSS pseudo-elements for edge blur and vertical reflections. Let consumers opt into a contrast scrim for bright media and let the nearest theme scope supply Pearl.
- **Alternatives considered** Sweep uses a single angle transition. Glow can use two optional CSS hover regions for directional steering. Both return to a vertical rim and respect reduced motion.
- **Dropped** None.
- **Evidence** The study defines a 40px Original and 22px Pearl filter. Chromium can verify computed filters and stacking at a control's hit target.

## Risks / Trade-offs

Original leaves the footage untinted by default. Provide explicit contrast and opaque options. Keep static glass in the 3.5 kB preset and budget motion separately.
