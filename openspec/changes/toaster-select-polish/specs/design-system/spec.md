# Spec Delta

## ADDED Requirements

### Requirement: Toaster follows the rixl theme through tokens

`Toaster` SHALL colour toasts from `--rixl-*` tokens, so toasts change with the `.dark` / `.light` theme classes without a React re-render and without a `theme` prop.

#### Scenario: Light and dark default toast

- **WHEN** a default toast is open under a light ancestor and the ancestor then gains the `dark` class
- **THEN** the toast background equals the resolved `--rixl-surface` in each theme and the two values differ

### Requirement: Toaster feedback types use feedback tokens

`Toaster` SHALL render success, error and warning toasts with colours derived from `--rixl-success`, `--rixl-danger` and `--rixl-warning`, and SHALL enable rich colours unless the consumer passes `richColors={false}`.

#### Scenario: Types differ

- **WHEN** a success, an error and a warning toast are open
- **THEN** their background colours are pairwise different and none equals the default toast background

#### Scenario: Opt out

- **WHEN** a consumer renders `<Toaster richColors={false} />` and opens a success toast
- **THEN** the toast background equals the default toast background

### Requirement: Toaster buttons match Button

The Toaster's action, cancel and close buttons SHALL show a focus ring on keyboard focus, and the action and cancel buttons SHALL use the `Button` `sm` height and `--rixl-radius-md`.

#### Scenario: Action button

- **WHEN** a toast with an action is open
- **THEN** the action button is 32px tall, has the `--rixl-radius-md` corner radius, and takes the `--rixl-primary` background

#### Scenario: Focus ring

- **WHEN** the close button is focused by keyboard
- **THEN** its box-shadow is not `none`

### Requirement: Toaster is accessible

`Toaster` SHALL have no WCAG 2.2 AA violations with a toast of each type open, in light and dark.

#### Scenario: axe

- **WHEN** default, success, error and warning toasts are open, once per theme
- **THEN** axe reports no violations

### Requirement: Select item indicator transitions

`SelectItem` SHALL keep its check indicator mounted and scale and fade it in and out from the item's selected state, on the fast motion duration and ease-out tokens, with the transition removed under reduced motion.

#### Scenario: Unselected option

- **WHEN** a `Select` is open with `banana` selected
- **THEN** the check on `apple` has computed opacity 0 and the check on `banana` has computed opacity 1

#### Scenario: Option becomes selected

- **WHEN** an option of an open multiple Select is selected
- **THEN** its check runs CSS transitions on `scale` and `opacity` with a duration of 120ms

### Requirement: Interactive cursors

Enabled click targets SHALL show a pointer hand. Disabled and read-only controls SHALL avoid the hand. Text entry, dragging and resizing SHALL retain their distinct cursors.

#### Scenario: Picking a value

- **WHEN** a pointer moves over Select, including pagination pickers
- **THEN** the trigger, enabled options and chip removal buttons show the hand, while the search input uses a text cursor
- **AND** DropdownMenu actions and toggle controls follow the same enabled and disabled rule

#### Scenario: Adjusting a slider

- **WHEN** the pointer hovers the slider track or thumb
- **THEN** it shows a hand, switches to grabbing during a drag and returns to the hand on release

### Requirement: Select parts forward refs

`SelectTrigger`, `SelectContent`, `SelectGroup`, `SelectItem`, `SelectLabel`, `SelectSeparator`, `SelectScrollUpButton` and `SelectScrollDownButton` SHALL forward `ref` to their DOM element and have a `displayName`.

#### Scenario: Ref

- **WHEN** a consumer passes a `ref` to `SelectTrigger` and to an open `SelectItem`
- **THEN** each ref holds the element carrying that part's `data-slot`
