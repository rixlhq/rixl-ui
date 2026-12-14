# Spec Delta

## ADDED Requirements

### Requirement: Pagination separates the range and current page

Pagination SHALL show a range at the start and glass navigation at the end of a wide default layout. Full navigation SHALL show the current page alone with a localized accessible page count.

#### Scenario: Round controls

- **WHEN** a user points to a navigation arrow
- **THEN** each arrow has a circular target at least 44 CSS pixels across

#### Scenario: Jump in a narrow panel

- **WHEN** 80 results at 10 per page use full controls in a 254px panel
- **THEN** the range, four navigation targets and editable page fit, and the page field describes eight pages without a visible fraction

### Requirement: Default pagination accepts a size picker

Pagination SHALL offer a labelled size selector when given `perPage` and `setPerPage`. The default layout SHALL support custom size choices and the dropdown page selector.

#### Scenario: Group the size selector with the result range

- **WHEN** the default layout includes a size picker
- **THEN** the range and picker sit together at the start of a wide row with a vertical separator between them, and stack without the separator in narrow panels

#### Scenario: Change size from page three

- **WHEN** a user selects 20 from sizes 10 and 20 on page three of 80 results
- **THEN** the pager requests size 20 and page one, and after the parent updates, shows 1–20 of 80 and offers four pages

#### Scenario: Center the size

- **WHEN** a page size is selected in either reading direction
- **THEN** the trigger fits the selected digits and inline chevron together, with equal outer padding and a consistent gap in either direction

#### Scenario: Custom layout

- **WHEN** a caller supplies children
- **THEN** only those children compose the layout and control how a size change affects the page
