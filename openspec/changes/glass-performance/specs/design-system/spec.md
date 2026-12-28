# design-system

## ADDED Requirements

### Requirement: Backdrop blur is limited to surfaces over content

The library SHALL blur the backdrop only for surfaces that float over other content: popups, toasts, glass inside a `.rixl-clear` frame, custom `rixl-glass` elements, and a Button or Badge with an explicit `glass` prop. Controls and surfaces in the layout SHALL keep the translucent gradient, rim and readable text without a backdrop filter.

#### Scenario: Controls in a page or card

- **WHEN** a page shows fields, filled buttons, badges, toggles, sliders, tabs, pagination, banners or a calendar outside a media frame
- **THEN** each keeps its glass gradient and none has a backdrop filter

#### Scenario: Floating popup

- **WHEN** a user opens a Popover, DropdownMenu or Select
- **THEN** the panel blurs the content behind it

#### Scenario: Glass over media

- **WHEN** a consumer places a glass control inside a `.rixl-clear` frame or passes `glass` to a Button or Badge
- **THEN** the control blurs the media behind it

#### Scenario: Dialog overlay

- **WHEN** a dialog or the mobile sidebar opens
- **THEN** the overlay dims the page without a backdrop filter
- **AND** a consumer can add a blur to a dialog through `overlayProps`

#### Scenario: Sticky table header

- **WHEN** rows scroll under a sticky table header
- **THEN** a solid fill hides them without a backdrop filter

#### Scenario: Slider thumb

- **WHEN** a slider thumb covers the end of the filled track
- **THEN** the track does not show through the thumb
