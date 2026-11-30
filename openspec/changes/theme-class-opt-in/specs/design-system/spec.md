# Spec Delta

## MODIFIED Requirements

### Requirement: Tokens resolve at the element, so any ancestor can set the theme

Utilities that read a `--rixl-*` token (`bg-rixl-*`, `text-rixl-*`, `border-rixl-*`, `ring-rixl-*`, `shadow-*`) SHALL resolve it at the element that uses them, so a `.dark` or `.light` class on any ancestor in the same document subtree, and not only on `<html>`, selects the dark or light values. The nearest ancestor class wins: `.light` inside `.dark` restores the light values and `.dark` inside `.light` gives the dark values. The preset SHALL NOT read `prefers-color-scheme` or any `data-theme` attribute; the class is the single opt-in mechanism. Overlays that portal to `<body>` (Dialog, Popover, Select — Base UI's `FloatingPortal`) live outside any scoped section and therefore follow the root theme, not the theme of the section their trigger sits in. `Toaster` does not portal: Sonner renders its `<section>` inline where `<Toaster />` is mounted, so toasts follow the nearest themed ancestor of the mount point.

#### Scenario: Dark scope inside a light page

- **WHEN** a Button and a Card render inside `<div class="dark">` on a light page
- **THEN** their computed background, text and border colours equal the ones they have under `<html class="dark">`

#### Scenario: Light scope inside a dark page

- **WHEN** a Card renders inside `<div class="light">` that sits inside `<div class="dark">`
- **THEN** its computed colours equal the ones it has on a page with no theme class

#### Scenario: Element carrying both classes

- **WHEN** an element carries both the `light` and `dark` classes
- **THEN** the dark values apply, because the `.dark` block follows the light block in the preset at equal specificity

#### Scenario: Class removal reverts the theme

- **WHEN** the `dark` class is removed from `<html>`
- **THEN** the light values apply again without a re-render

#### Scenario: Portalled overlay follows the root theme

- **WHEN** a Dialog, Popover or Select renders from inside a `.light` or `.dark` scoped section
- **THEN** its portalled content, which mounts under `<body>`, takes the theme of `<html>` rather than the section's theme

#### Scenario: Toaster follows its mount point's theme

- **WHEN** a `<Toaster />` is mounted inside a `.dark` section on a light page and a toast opens
- **THEN** the toast's computed colours come from the dark tokens

#### Scenario: color-scheme follows the theme class

- **WHEN** an element renders inside a `.dark` or `.light` scope, including nested scopes in either direction
- **THEN** its computed `color-scheme` is `dark` or `light` respectively, so scrollbars, form-control interiors and autofill follow the theme

### Requirement: Toaster follows the theme through tokens

`Toaster` SHALL colour toasts from `--rixl-*` tokens, so toasts change with the `.dark` / `.light` classes without a React re-render and without a `theme` prop.

#### Scenario: Theme change while a toast is open

- **WHEN** a default toast is open under a light ancestor and the ancestor then gains the `dark` class
- **THEN** the toast's computed background, border and text colours change without the Toaster remounting

## History

Supersedes the `data-theme` opt-in wording introduced in `openspec/changes/theme-scope-contrast` and relied on by `openspec/changes/toaster-select-polish`: those changes keyed every scenario on `data-theme` attributes, which this change replaces with the `.dark` / `.light` classes.
