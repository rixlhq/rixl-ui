## ADDED Requirements

### Requirement: Interaction state follows the current props

Controls SHALL clear obsolete interaction state when their content or mode changes. Observing Sidebar changes SHALL preserve uncontrolled toggling.

#### Scenario: Replace a revealed value

- **WHEN** the text or copied value changes or masking is re-enabled
- **THEN** Copy Block requires a new reveal and discards stale clipboard feedback for a replaced value

#### Scenario: Disable tab scrolling

- **WHEN** an overflowing tab list stops being scrollable
- **THEN** it clears its overflow and drag affordances

#### Scenario: Listen to Sidebar changes

- **WHEN** a provider receives an onOpenChange callback without an open prop
- **THEN** the trigger toggles the panel and reports each resulting state

### Requirement: Pagination handles deferred page changes

The page field SHALL commit each edited draft once and keep the surrounding form independent.

#### Scenario: Navigate from a form with a slow page response

- **WHEN** a user confirms a page with Enter and tabs out before the parent updates
- **THEN** Pagination requests the page once and the surrounding form stays unsubmitted
- **AND** Enter during IME composition leaves the draft alone

### Requirement: Motion preserves control placement and limits rendering work

Buttons SHALL stay stationary on hover. Determinate Progress and the offcanvas desktop Sidebar panel SHALL animate with transforms. Copy feedback SHALL use opacity and scale. Reduced motion SHALL suppress spatial transitions.

#### Scenario: Hover a button and update progress

- **WHEN** a pointer enters or leaves a button while progress changes
- **THEN** its bounds remain fixed and the progress fill grows from inline start without animating layout

#### Scenario: Collapse the sidebar with reduced motion

- **WHEN** reduced motion is enabled and the desktop sidebar collapses
- **THEN** both the sidebar and its reserved space settle immediately

### Requirement: Controls remain distinct from decorative lines

In both preset themes, enabled editable fields, select triggers, OTP groups, unchecked checkboxes and radios and off switches SHALL have a visible boundary with at least 3:1 contrast against the surrounding page or card surface at rest and on hover. Consumers SHALL be able to tune that boundary independently of separators.

#### Scenario: Identify an empty control

- **WHEN** Input, InputArea, InputGroup, Select, InputOTP, Checkbox, RadioGroup and Switch appear on the page and inside a default Card
- **THEN** each applicable outer boundary meets the threshold, and changing the control boundary leaves table dividers and card borders unchanged

### Requirement: Focus and validation remain independent

In both themes the controls above SHALL show a keyboard focus indicator with at least 3:1 contrast against its adjacent page or card background. Invalid fields SHALL retain a danger border and any supplied error message, with the normal field fill and no persistent focus halo.

#### Scenario: Find the invalid field

- **WHEN** a user tabs into and out of invalid Input, InputArea, InputGroup and Select fields
- **THEN** focus is visible only while the field has keyboard focus, its invalid state remains clear throughout and the error stays associated with the control

#### Scenario: Follow the active digit and toggles

- **WHEN** the user moves between invalid OTP slots and then tabs through a checkbox, a radio group and a switch
- **THEN** the indicator follows the active digit or focused toggle at 3:1 or better in both on and off states and preserves checked, mixed and error indicators where supported

### Requirement: Disabled controls keep readable labels

Disabled Checkbox, RadioGroup choices, Switch and Slider SHALL keep their visible labels legible at 4.5:1 on preset page and card surfaces in both themes while the control itself remains visibly disabled and inert.

#### Scenario: Read unavailable options

- **WHEN** a user reads and tries to operate each disabled control
- **THEN** the label meets the contrast target, the disabled appearance persists and the value stays unchanged

### Requirement: Destructive text remains readable

Secondary destructive Button text SHALL meet 4.5:1 contrast against its painted background in the light and dark presets.

#### Scenario: Press the action

- **WHEN** an enabled secondary destructive button rests, is hovered and is held down
- **THEN** the text meets the threshold in each settled state

### Requirement: Pagination responds to available width

Pagination SHALL keep its information, page-size selector when supplied and all configured navigation actions reachable without horizontal clipping in containers from 286 CSS pixels wide, including in RTL.

#### Scenario: Full controls in a narrow desktop panel

- **WHEN** a 1280px viewport contains a 286px panel with 80 results, ten per page, English or German labels and full input or dropdown controls
- **THEN** the information stays readable, first, previous, next and last remain visible and the page selector works
- **AND** widening the panel preserves the selected page and allows the controls and information to sit on one row when they fit

### Requirement: Calendar months fit the host

One- and two-month DatePicker views SHALL keep all seven weekday columns and both navigation actions horizontally visible in either direction when at least one standard month fits. Both requested months SHALL remain accessible.

#### Scenario: A narrow card in a wide viewport

- **WHEN** a standalone two-month range calendar has 286px or 367px available inside a desktop page
- **THEN** both months appear in sequence vertically and the user can select a range across months and navigate with the keyboard
- **AND** with 640px available both months appear side by side without losing the range

#### Scenario: Calendar in an overlay

- **WHEN** a single or two-month calendar opens in a popover with 252px of inner width
- **THEN** all columns fit and vertical scrolling reaches the final day when height is limited

### Requirement: Verification code slots fit together

InputOTP SHALL keep four, six and eight digits visible in one row at 238 CSS pixels of available width, including two equal groups with a separator for six and eight digits.

#### Scenario: Complete a long code

- **WHEN** a user types or pastes eight digits at this width
- **THEN** every digit is readable, focus feedback stays visible during entry and the logical code is unchanged in either reading direction

### Requirement: Button actions retain clear boundaries

Filled primary and secondary split buttons SHALL visibly divide the main action from the menu trigger. Secondary buttons SHALL retain a distinct fill while outline buttons use a visible border on the page background.

#### Scenario: Operate either segment

- **WHEN** a user tabs between the action and trigger, presses each in turn or opens the menu in RTL
- **THEN** a single stable divider separates the two actions, focus identifies the active segment and each action fires independently

#### Scenario: Compare lower priority actions

- **WHEN** outline and secondary actions appear together on a default page in either theme
- **THEN** the secondary fill differs from the page and the outline boundary is visible

### Requirement: Loading buttons preserve layout

A standard Button with unchanged text and size SHALL keep its resting width through loading, with or without a standard leading icon.

#### Scenario: Save without layout shift

- **WHEN** a labelled button enters loading and returns to idle
- **THEN** neither the button width nor a sibling's position changes, the busy state shows a spinner, the name remains available and repeat activation is blocked while busy

### Requirement: Popup navigation distinguishes selection from highlight

Select and selectable DropdownMenu rows SHALL preserve a visible selection mark independently of keyboard highlight. Highlighted enabled rows SHALL have a visible focus cue of at least 3:1 against the popup surface in both themes.

#### Scenario: Explore without committing

- **WHEN** a user opens a popup, moves the highlight from a selected row to another enabled row with arrow keys and dismisses with Escape
- **THEN** the original selection stays marked while the other row is highlighted, no selection changes on dismissal and focus returns to the trigger

### Requirement: Slider values can be displayed

Slider SHALL optionally show the current formatted value or both range endpoints alongside its label. The default presentation SHALL remain unchanged.

#### Scenario: Controlled and uncontrolled values

- **WHEN** display is enabled and the user drags, uses the keyboard or receives a new controlled value
- **THEN** the visible values reflect the current numbers, locale and format without changing the accessible names of the thumbs
- **AND** omitting the option keeps the existing presentation

### Requirement: Stable controls through interaction

Joined buttons SHALL retain the two outer rounded ends and one interior seam while pressed and while their menu is open. Popover and Select SHALL keep the popup anchored to the resting trigger geometry through a press and release. As a narrow exception to the pending `design-eng-polish` press-scale requirement, Buttons acting as these position references MAY use colour or shadow feedback instead of scaling. Ordinary Buttons and interactive Cards SHALL retain their existing press behaviour.

#### Scenario: Open from a moving control

- **WHEN** the user presses and releases the trigger in either reading direction
- **THEN** the anchored surface has no lateral drift caused by the trigger press effect, and a split trigger keeps its outer corners
- **AND** intentional popup transitions and reduced-motion support remain intact

### Requirement: Compact copy and paging controls

Copy Block SHALL keep its title, value and available actions on a single row in narrow hosts. The value SHALL scroll horizontally when needed while copy and reveal controls stay in place. Pagination SHALL visually group navigation with aligned controls and a readable summary while retaining its public composition API.

#### Scenario: Narrow host with translated content

- **WHEN** a long copy value or localized page summary appears in a narrow preview
- **THEN** the copy text can scroll locally without displacing actions and the pager can reflow without clipping or separating the navigation controls

#### Scenario: Keyboard access to a long value

- **WHEN** an unmasked value overflows, including custom content with a link
- **THEN** Tab reaches the scroll area before its content and actions, and arrow keys scroll only the value
- **AND** fitting and masked values introduce no extra tab stop

#### Scenario: Plain text in a different direction

- **WHEN** a long plain text value starts with a strong character in the opposite direction to the page
- **THEN** the value shows its beginning first and scrolls in its own reading direction while the row and custom content retain the page direction
