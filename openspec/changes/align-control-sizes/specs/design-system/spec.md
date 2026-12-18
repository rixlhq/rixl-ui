## ADDED Requirements

### Requirement: Controls share a single-line height scale

At the default 16px root, Button, Input, InputGroup and SelectTrigger SHALL measure 28, 32, 36 and 40px from xs to lg. Default single-line search selects and segmented tabs SHALL match the 36px row.

#### Scenario: Desktop toolbar

- **WHEN** a consumer renders the four sizes with short labels
- **THEN** their text is 12px at xs and 14px otherwise, and the native file selector fits inside its field
- **AND** plain and sortable table headings use the same font size

#### Scenario: Segmented and searchable controls

- **WHEN** a segmented list has one line of text
- **THEN** sm measures 32px and base measures 36px with 2px above and below the trigger
- **AND** a single-line search or multiple select measures 36px and wrapped chips can grow the field

### Requirement: Sidebar trailing content clears the label

The sidebar SHALL center the count and action on the menu button and reserve room for them.

#### Scenario: Narrow menu

- **WHEN** a large row with a long label and three-digit count is 224px wide in LTR or RTL
- **THEN** the label truncates before the count with a visible gap and both ends have balanced spacing

### Requirement: Docs demonstrate control density

The docs SHALL expose a Sizes guide and a labeled direction switch in the sidebar.

#### Scenario: Phone navigation

- **WHEN** a visitor opens Sizes on a phone and switches direction in the sidebar
- **THEN** the document mirrors and the examples fit the available width
