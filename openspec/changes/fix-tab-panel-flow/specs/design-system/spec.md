## ADDED Requirements

### Requirement: Only the selected tab panel occupies space

When the selection changes, the outgoing panel SHALL stop taking up layout space as soon as the new panel appears.

#### Scenario: Switch in either direction

- **WHEN** the user switches between two equally tall panels and back
- **THEN** the incoming panel starts at the previous panel's top edge and the tab group keeps its height throughout both switches
