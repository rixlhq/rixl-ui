# Spec Delta

## ADDED Requirements

### Requirement: Dialog controls

DialogContent SHALL support opt-in dismissal and logical panel placement.

#### Scenario: Named dismissal

- **WHEN** a caller passes a nonblank closeLabel
- **THEN** the dialog offers a named icon button that closes through DialogClose and restores focus to the trigger
- **AND** omitting the label leaves closing actions to the caller

#### Scenario: Dismissal on a display with a cutout

- **WHEN** the dialog touches a screen edge with a safe-area inset
- **THEN** the entire close button stays inside the safe area in LTR and RTL

#### Scenario: Edge panel

- **WHEN** a dialog requests start, end or bottom placement
- **THEN** it attaches to the corresponding edge in LTR and RTL and an alertdialog stays centered

### Requirement: Field and selection

Field SHALL associate labels, descriptions and errors with controls. Select SHALL support searchable known values and multiple selections.

#### Scenario: Field validation

- **WHEN** a field has an active error
- **THEN** the control exposes the error in place of its description

#### Scenario: Filter options

- **WHEN** a user types into searchable Select
- **THEN** the list filters by label, distinguishes loading and empty states and commits only listed choices
- **AND** multiple selection allows individual removals

#### Scenario: Cancel a search

- **WHEN** the user clears a query and dismisses the list or presses Escape with the list closed
- **THEN** committed choices and submitted IDs are preserved

#### Scenario: Clear a single choice

- **WHEN** the user activates the clear button enabled by a localized clearLabel on searchable Select
- **THEN** the selected ID and displayed label clear and focus returns to the input

#### Scenario: Refresh selected options

- **WHEN** loading starts with a selected option and previous results still supplied
- **THEN** the selected label remains visible and the popup shows the loading message without stale choices

### Requirement: Table interaction

Table SHALL expose sortable headers, sticky columns and selectable rows.

#### Scenario: Sort and select

- **WHEN** the user activates the sort button or the select-all checkbox
- **THEN** the app receives the action and controls the displayed sort and checked states including partial selection

### Requirement: File selection

FilePicker SHALL handle native selection and drops with the same validation.

#### Scenario: Mixed files

- **WHEN** a user chooses or drops files
- **THEN** accepted files reach the application and rejected files have reasons for type, size or excess count
