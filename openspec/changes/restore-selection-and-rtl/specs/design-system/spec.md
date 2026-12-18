## ADDED Requirements

### Requirement: Selected checkbox marks stay visible

Checkbox SHALL paint the selection fill behind its check or dash.

#### Scenario: Glass field in a browser with border-area clipping

- **WHEN** a checkbox is checked or indeterminate
- **THEN** the solid selection fill covers the center of the control and the indicator contrasts with it

### Requirement: Direction changes preserve visual alignment

Tabs and the docs SHALL mirror their selected indicators and logical spacing when the direction changes.

#### Scenario: Switch direction with a selected tab

- **WHEN** a visitor switches from LTR to RTL and back
- **THEN** the pill edges stay aligned with the selected trigger and the outline labels retain 16px of space from their rule at a 16px root

#### Scenario: Mirror a wide docs header

- **WHEN** the Search shortcut is visible and the page switches to RTL
- **THEN** the keycap keeps the same inset from the trailing edge and the shortcut reads left to right

#### Scenario: English example in a mirrored page

- **WHEN** a visitor reads an English paragraph, caption or description in a component preview in RTL
- **THEN** the period appears after the last word and the surrounding controls follow the page direction

### Requirement: Tab selection stays centered after a press

Tabs SHALL provide visible press feedback while keeping the measured trigger stationary.

#### Scenario: Hold and release a segmented tab

- **WHEN** a visitor holds a different tab through the press transition and releases it
- **THEN** the settled indicator aligns with the selected trigger on both axes and keeps the same inset above and below it

#### Scenario: Larger root font

- **WHEN** the root font size increases from 16px to 20px
- **THEN** a base button, input, select and segmented track grow from 36px to 45px and the pill inset grows from 2px to 2.5px on both sides
- **AND** the Sizes guide gives heights in rem and identifies the root font used for pixel examples
