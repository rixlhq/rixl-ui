## ADDED Requirements

### Requirement: Single glass material

The preset SHALL apply one theme-aware glass material to controls and media overlays. Button and Badge SHALL accept boolean glass. Form fields SHALL shade vertically.

#### Scenario: Default controls

- **WHEN** a consumer uses a primary or secondary button without a glass prop
- **THEN** both use glass, primary has a contrasting tint and setting `glass={false}` restores the flat variant

#### Scenario: Destructive actions

- **WHEN** a destructive action renders in either theme
- **THEN** the filled variant uses deep red glass with a white label and the secondary variant keeps its danger label on neutral glass
- **AND** both retain 4.5:1 text contrast and support a flat fill through `glass={false}`

#### Scenario: Sidebar hover

- **WHEN** a visitor hovers another sidebar item in dark mode
- **THEN** the hover fill shares the neutral tone of the selected item while the selection retains its rim and stronger label

#### Scenario: Copy block spacing

- **WHEN** a copy block displays a title or value in either reading direction
- **THEN** the leading inset matches the space between the trailing icon and the edge at each size

#### Scenario: Fractional zoom

- **WHEN** the browser rounds a glass border to a fractional CSS pixel
- **THEN** the rim follows the painted border without extending past the surface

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

#### Scenario: Field focus preserves the rim

- **WHEN** Input, InputArea, InputGroup, Select or a DatePicker dropdown shows focus
- **THEN** a 1px outline follows the field without a bottom stripe at 3:1 contrast or better against the page and card in both themes
- **AND** the glass rim and any validation border stay visible
- **AND** the wrapper carries the cue for an embedded field, while adjacent buttons keep their own focus
- **AND** increased contrast or forced colors show a 2px outline

#### Scenario: Static vertical reflection

- **WHEN** the pointer moves over a glass control, popup or media frame
- **THEN** the highlights stay centered on the top and bottom edges and taper toward both ends
- **AND** legacy rim options and stylesheet imports add no animations or hover regions

#### Scenario: Unknown transparency preference

- **WHEN** a browser supports glass effects but does not recognize the reduced transparency preference
- **THEN** it shows the translucent fill, backdrop blur and vertical rim
- **AND** an explicit request for reduced transparency, forced colors or opaque controls keeps a solid boundary without blur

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

#### Scenario: Glass across docs pages

- **WHEN** a visitor opens a guide, component example or portalled control
- **THEN** it uses the preset's static rim without direction or motion settings, pointer tracking or animation frames for reflections
