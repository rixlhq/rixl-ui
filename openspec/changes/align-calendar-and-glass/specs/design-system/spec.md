## ADDED Requirements

### Requirement: Stable calendar selection and glass surfaces

The range example SHALL keep its open popup horizontally stationary during selection. DatePicker SHALL use a single outer surface and distinguish selected dates and month navigation from the remaining grid.

#### Scenario: Range label grows

- **WHEN** a reader picks the first and last days of a range in either direction at 16px and 20px root sizes
- **THEN** the open popup keeps its horizontal position as the trigger label changes

#### Scenario: Embedded calendar

- **WHEN** a calendar renders alone and inside a popover, card or dialog
- **THEN** the standalone surface uses glass with 0.75rem default padding and the embedded grid leaves the outer paint, blur and padding to its host

### Requirement: Glass on inline feedback and disclosures

Neutral banners and filled neutral badges SHALL default to glass. Collapsible SHALL support one optional glass surface around both parts.

#### Scenario: Feedback and expanded rows

- **WHEN** the reader compares neutral and status examples and opens a glass row
- **THEN** status colours remain visible and one surface surrounds the expanded trigger and panel

#### Scenario: Open an accordion in either direction

- **WHEN** the reader expands a row
- **THEN** the default panel has no accent line and its text starts at the same 0.75rem inset as the trigger text

### Requirement: Banner names persistent messages

The experimental library SHALL replace Alert with Banner, BannerTitle, BannerDescription, their props and bannerVariants in its barrel, subpath, data slots and documentation.

#### Scenario: An urgent inline message

- **WHEN** an application renders Banner with role alert
- **THEN** the element exposes the alert role while a static Banner has no implicit live role

### Requirement: Design guide artwork

All four home page guide links SHALL display responsive artwork.

#### Scenario: Open the component index

- **WHEN** the index loads
- **THEN** each guide has a labelled link and a decorative image

## MODIFIED Requirements

### Requirement: Feedback tints share one recipe and meet AA

Banner, Badge and rich Toaster messages SHALL use the theme status tokens. Banner SHALL use translucent glass with coloured headings and neutral descriptions. Text SHALL keep at least 4.5:1 on its fill in both themes.

#### Scenario: Text on the tint

- **WHEN** Banner, Badge including hovered links, and Toaster display status text
- **THEN** the text meets 4.5:1 contrast on the rendered fill

#### Scenario: One fill

- **WHEN** an application disables transparency on a standard surface
- **THEN** each status banner has a solid background matching the corresponding rich toast

#### Scenario: Status emphasis

- **WHEN** a reader compares status messages and badges with transparency enabled
- **THEN** light status banners and success and warning badges use a clear highlight with colour concentrated at the rim and lower edge
- **AND** dark status banners use a 14%, 7%, 13% opacity gradient and dark success and warning badges use a 10% tint
- **AND** the destructive badge has a solid fill

#### Scenario: Toast glass

- **WHEN** a styled toast appears with transparency enabled
- **THEN** its card blurs the page and uses popup glass for neutral messages and matching Banner reflections for rich messages
- **AND** the close button keeps its own solid fill
