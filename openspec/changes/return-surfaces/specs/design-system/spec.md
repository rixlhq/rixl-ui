## ADDED Requirements

### Requirement: Shared materials

The preset SHALL provide Original and Pearl glass surfaces and a Clear selection frame independent of the consumer's rendering framework.

#### Scenario: Nested scopes

- **WHEN** a consumer uses `.rixl-glass` with `data-surface="pearl"` inside a light scope on a dark page
- **THEN** it draws a pale pill with dark ink
- **AND** Original uses white ink over media in either scope

#### Scenario: Reduced transparency

- **WHEN** the browser requests reduced transparency
- **THEN** glass uses opaque fills and Clear indicates selection with a solid edge
- **AND** both disable blur

#### Scenario: Composed frame

- **WHEN** the consumer positions a badge inside a `.rixl-clear` wrapper
- **THEN** the edge blur leaves the image center sharp and the badge interactive
