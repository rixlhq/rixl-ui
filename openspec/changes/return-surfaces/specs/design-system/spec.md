## ADDED Requirements

### Requirement: Shared materials

The preset SHALL provide Original and Pearl glass surfaces and a Clear selection frame independent of the consumer's rendering framework.

#### Scenario: Nested scopes

- **WHEN** a consumer uses `.rixl-glass` with `data-surface="pearl"` inside a light scope on a dark page
- **THEN** it draws a pale pill with dark ink
- **AND** Original uses white ink over media in either scope

#### Scenario: Transparent controls

- **WHEN** Original renders on a photo
- **THEN** it filters the photo through a transparent fill
- **AND** `data-contrast` opts into a dark tint for bright footage

#### Scenario: Optional motion

- **WHEN** the consumer loads glass motion and requests Glow or Sweep
- **THEN** the highlight responds to hover without interrupting clicks
- **AND** reduced motion, reduced transparency and opaque controls suppress movement

#### Scenario: Reduced transparency

- **WHEN** the browser requests reduced transparency
- **THEN** glass uses opaque fills and Clear indicates selection with a solid edge
- **AND** both disable blur

#### Scenario: Composed frame

- **WHEN** the consumer positions a badge inside a `.rixl-clear` wrapper
- **THEN** the edge blur leaves the image center sharp and the badge interactive
