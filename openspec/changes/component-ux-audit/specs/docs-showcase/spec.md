## Purpose

Help people evaluate components and copy usable examples, including interactions between components in realistic layouts.

## ADDED Requirements

### Requirement: Previews contain their controls

The showcase SHALL keep inline content, including triggers, within its tile or frame at 320, 390, 768 and 1280 CSS pixel viewport widths in both reading directions. Intentional local scrolling of long values and tables SHALL preserve access to their content and actions.

#### Scenario: Constrained overview tiles

- **WHEN** a visitor browses Pagination, the German Locale preview, Copy Block, Tabs and Input OTP
- **THEN** no inline content crosses into another tile, all actions remain reachable and the visitor can read the full copy value by scrolling if needed

#### Scenario: Narrow examples

- **WHEN** a visitor views inline single and two-month calendars, the eight-digit code or the page dropdown at the audited widths
- **THEN** all days, slots and page controls fit horizontally inside their frame, including the last digit and both ends of navigation

#### Scenario: Open overlays

- **WHEN** a visitor opens a calendar popover, menu, listbox or dialog from a narrow preview
- **THEN** the overlay can extend beyond the preview but stays within the viewport, its controls fit its own surface horizontally and vertical scrolling can reach its final action

### Requirement: Examples convey their purpose and result

Live examples and their matching code SHALL supply meaningful control names and demonstrate the outcome of the action being taught.

#### Scenario: Verification codes

- **WHEN** a visitor examines any OTP example or copies its snippet
- **THEN** each code input has a descriptive accessible name supplied by the example, including disabled and controlled cases
- **AND** the invalid example and its snippet mark the actual named input invalid as well as showing the visual state on the slots

#### Scenario: Edit profile

- **WHEN** a visitor edits a name and activates Save changes in the overview or basic profile dialog
- **THEN** the dialog closes, focus returns to its trigger, a status confirms a local demo save and reopening shows the saved name
- **AND** cancelling or dismissing a later edit discards the draft without reporting a save

#### Scenario: Read a price range

- **WHEN** a visitor adjusts either thumb of the price example
- **THEN** both formatted prices are visible and the example code enables that feedback

### Requirement: Patterns demonstrate complete interactions

The showcase SHALL offer a discoverable Patterns section with six local, repeatable examples. Visitors SHALL be able to reach the patterns by keyboard without losing any component entries.

#### Scenario: Keyboard discovery

- **WHEN** a visitor activates a Patterns link by keyboard, including through mobile navigation
- **THEN** focus moves to the destination heading or section after any navigation surface closes

#### Scenario: Forms and preferences

- **WHEN** a visitor opens account settings, create-project dialog and notification preferences
- **THEN** they can correct and save a field, create or cancel a project and toggle labelled preferences respectively, with visible outcomes

#### Scenario: Data and recovery

- **WHEN** a visitor opens the filtered table, destructive confirmation and request states examples
- **THEN** they can filter and page through data, cancel or confirm a removal and exercise loading, empty, error and retry states respectively

#### Scenario: Comfortable touch layout

- **WHEN** a visitor uses the documented comfortable layout for preferences and an action menu
- **THEN** labelled toggle rows, menu items and their trigger each provide at least 44 CSS pixels of target height without overlapping adjacent actions
- **AND** the default compact examples retain their original control sizes

### Requirement: Self-contained documentation examples

Detail pages SHALL wrap long implementation notes within the reading column. The fallback-only Avatar example SHALL demonstrate missing photos without a failed network request.

#### Scenario: Inspect examples on a narrow screen

- **WHEN** a visitor reads the Card notes or opens the Avatar fallback at a 305px content viewport
- **THEN** the notes fit the page in both directions and the initials appear without fetching a missing photo

#### Scenario: Copy a package path on a phone

- **WHEN** a visitor copies a subpath on a 320px screen
- **THEN** the path stays on one line through feedback and the button retains a descriptive accessible name

### Requirement: Stable overview interactions

The overview SHALL keep the activated control and neighbouring tiles in place as example content changes. The date trigger SHALL display a centered down chevron. The search popup SHALL hold its horizontal position through trigger press and release.

#### Scenario: Switch panels or open search

- **WHEN** a visitor changes tabs with differently sized panels or opens Search components
- **THEN** the tab strip and surrounding tiles stay in place and the opening search surface does not follow the trigger press animation sideways

#### Scenario: Date trigger before and after selection

- **WHEN** a visitor opens Pick a date, selects a day and returns to the overview trigger in either reading direction
- **THEN** a decorative SVG chevron remains vertically centered beside the trigger label
