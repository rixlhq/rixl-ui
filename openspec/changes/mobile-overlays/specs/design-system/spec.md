## ADDED Requirements

### Requirement: Dialogs adapt to narrow viewports

Regular dialogs SHALL fill the viewport below 640px and retain centered size variants at larger widths. Long text and data SHALL remain within the dialog, with final actions reachable by scrolling. Confirmation alerts SHALL remain inset and height bounded.

#### Scenario: Long mobile dialog

- **WHEN** a regular dialog with long text and wide tabular data opens at 320px width
- **THEN** it fills the viewport without horizontal page overflow and its final action is reachable by scrolling

#### Scenario: Desktop sizes

- **WHEN** each dialog size opens at desktop width
- **THEN** it is centered with its existing maximum width

#### Scenario: Long confirmation

- **WHEN** an alert with long text opens in a short viewport
- **THEN** it stays inset and its final action is reachable by scrolling

### Requirement: Floating surfaces contain long content

Sheets on every side, popovers and dropdown submenus SHALL fit the viewport height and allow scrolling to their final content. Long unbroken text SHALL wrap within overlay surfaces.

#### Scenario: Long surface

- **WHEN** each surface opens with more content than fits at 320px width or in short landscape
- **THEN** the surface stays within the viewport and its last item is reachable

### Requirement: Phone controls support touch and readable entry

Dialog and sheet close controls SHALL have at least 44px targets below 640px. Inputs and textareas SHALL use at least 16px text below 640px without changing desktop text sizes.

#### Scenario: Phone form

- **WHEN** a dialog form renders below 640px
- **THEN** its close target measures at least 44px and its text fields use at least 16px text

### Requirement: Touch access to overlays

Full-screen docs dialogs SHALL offer immediate dismissal. Tooltip triggers SHALL support touch alongside hover and keyboard focus.

#### Scenario: Leave a long example

- **WHEN** the activity example opens on a phone
- **THEN** a visible close button dismisses it without scrolling or completing the review

#### Scenario: Read a tooltip by touch

- **WHEN** a user taps an enabled tooltip trigger
- **THEN** the label opens and the trigger action still runs once
- **AND** another tap on the trigger or outside dismisses the label

### Requirement: Default full-screen dismissal

Responsive DialogContent SHALL provide a close button below the sm breakpoint when closeLabel is omitted. Alerts and other placements SHALL retain explicit dismissal controls.

#### Scenario: No footer or close label

- **WHEN** a responsive dialog opens on a phone with only a title and description
- **THEN** a Close button dismisses the dialog and restores focus to its trigger
- **AND** the automatic button is hidden at desktop widths

#### Scenario: Caller controls dismissal

- **WHEN** a caller supplies closeLabel
- **THEN** a nonblank name shows the named button at every width and a blank name suppresses it
