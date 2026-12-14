## ADDED Requirements

### Requirement: Single glass material

The preset SHALL apply one theme-aware glass material to controls and media overlays. Button and Badge SHALL accept boolean glass. Form fields SHALL shade vertically.

#### Scenario: Default controls

- **WHEN** a consumer uses a primary or secondary button without a glass prop
- **THEN** both use glass, primary has a contrasting tint and setting `glass={false}` restores the flat variant

#### Scenario: Floating controls

- **WHEN** a visitor opens Popover, Select or DropdownMenu in the component overview
- **THEN** the trigger and panel both use glass with a single rim and a readable opaque fallback

#### Scenario: Searchable Select

- **WHEN** a visitor opens a searchable or multiple Select
- **THEN** the panel shows the Glass reflection and vertical shading with a lighter return at the bottom
- **AND** labels line up with the field text and leave space for a trailing checkmark inside the highlighted row in either text direction

#### Scenario: Controls over a photo

- **WHEN** a consumer places a glass action over media and a secondary button beside it
- **THEN** both use the nearest theme's material and provide readable opaque fallbacks under reduced transparency

#### Scenario: Glass button interaction

- **WHEN** a glass button is hovered, pressed or selected
- **THEN** the translucent gradient and backdrop blur remain visible with subtle state feedback and readable text over media
- **AND** opaque and reduced-transparency modes retain solid fills
- **AND** buttons and docs navigation controls give hover feedback without underlining their labels

#### Scenario: Touch feedback

- **WHEN** a user touches a button, tab, sidebar action, toggle or its label
- **THEN** it shows its press feedback while held and clears on release or cancellation, without blocking scroll or activation
- **AND** Select triggers give feedback without shifting the popup anchor, disabled controls stay still and reduced motion suppresses scaling

#### Scenario: Dragging a Switch

- **WHEN** a user drags an enabled, editable Switch horizontally with a mouse, finger or pen
- **THEN** the thumb follows the pointer within the track and settles at the nearer end on release, mirrored in RTL
- **AND** the value changes at most once on release, through the same form and controlled state behavior as a click
- **AND** dragging back, losing capture, cancelling or scrolling vertically leaves the value intact
- **AND** clicks, taps, label activation and keyboard operation still toggle the switch

#### Scenario: Wide field

- **WHEN** a user expands a text area
- **THEN** its fill varies vertically and its focus and validation cues remain visible

#### Scenario: Long copy value

- **WHEN** a user views a wide CopyBlock
- **THEN** the fill shades vertically along the entire single-line value

#### Scenario: Single visible edge

- **WHEN** a user zooms in on glass controls or a media preview
- **THEN** a reflection on a bordered control occupies the same edge as its border, fields have no separate highlight line, and the static media rim stays one CSS pixel wide at any corner radius

#### Scenario: Field interaction

- **WHEN** a user hovers a field, presses a Select trigger or opens its list
- **THEN** the field keeps one directional rim with no additional solid outline or change in border emphasis
- **AND** keyboard focus and validation remain distinct, with a solid boundary in opaque mode

#### Scenario: Field focus follows the lower edge

- **WHEN** Input, InputArea, InputGroup, Select or a DatePicker dropdown shows focus
- **THEN** a 2px accent follows the lower edge at 3:1 contrast or better against the page and card in both themes
- **AND** the glass rim and any validation border stay visible
- **AND** the wrapper carries the cue for an embedded field, while adjacent buttons keep their own focus
- **AND** increased contrast or forced colors show a full outline

#### Scenario: Glow steers the static reflection

- **WHEN** a pointer moves around an element with Glow enabled
- **THEN** the existing rim rotates with the two steering clocks, preserving its theme colors, mask and thickness
- **AND** it returns to the static angle on exit and leaves nested static controls still
- **AND** buttons and fields use the same slower rotation speed on entry

#### Scenario: Vertical reflection

- **WHEN** a visitor selects Vertical in the docs
- **THEN** the highlight on wide fields tapers toward both ends, and rotating it preserves the single edge

#### Scenario: One verification code

- **WHEN** a code is contiguous or split into groups
- **THEN** one glass surface surrounds the entire code, validation marks that surface and the active digit retains its inset focus outline

#### Scenario: Compact controls

- **WHEN** a slider thumb changes size
- **THEN** the reflection follows its diameter while the pointer and keyboard retain control of the value
- **AND** the dark switch distinguishes the on and off tracks and the glass thumb

#### Scenario: Docs header controls

- **WHEN** the header switches between a full Search pill and a compact icon
- **THEN** Search keeps its glass surface and accessible name, the sidebar toggle stays a circular ghost action, and RTL uses glass while selected

#### Scenario: Compare glass across docs pages

- **WHEN** a visitor selects Static, Glow or Page-wide and a vertical or diagonal starting direction in the docs header
- **THEN** the choices apply across navigation, including portalled controls, without remounting edited examples
- **AND** Page-wide steers nearby rims toward the pointer using the same gradient, brightness and thickness as Glow, respecting motion and transparency preferences
- **AND** distant components keep their static rim and nearby controls return to rest when the pointer moves away
