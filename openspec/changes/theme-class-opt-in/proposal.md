# Proposal

## Why

The preset opted consumers into dark mode with `data-theme="dark"` on `<html>` or any ancestor. The owner has decided the `.dark` class is the single opt-in mechanism — the same convention Tailwind, shadcn, next-themes and Radix Themes use — so consumers write one pattern (`@custom-variant dark (&:where(.dark, .dark *));` for their own `dark:` utilities) instead of keeping an attribute pattern for tokens and a class pattern for utilities. Two parallel mechanisms would drift; the attribute alias is dropped entirely rather than deprecated.

## What Changes

- **BREAKING**: the light values move from `:root, [data-theme="light"]` to `:root, .light` and the dark values from `[data-theme="dark"]` to `.dark` in `packages/ui/src/styles/preset.css`. `data-theme` is removed with no alias; consumers must replace `data-theme` with the `.dark` / `.light` classes and register `@custom-variant dark (&:where(.dark, .dark *));` in their own CSS if they use `dark:` utilities. A consumer who skips the `@custom-variant` line keeps Tailwind's default `dark:` variant, so their `dark:` utilities follow `prefers-color-scheme` while the tokens follow `.dark` — the two halves of the UI can disagree. `.light` and `.dark` are reserved theme classes: consumers must not use them for unrelated styling, or those elements re-theme their subtree.
- Both theme blocks declare `color-scheme` (`light` on `:root, .light`, `dark` on `.dark`), so scrollbars, form-control interiors and autofill follow the theme, nested scopes included.
- Nested scopes keep the behaviour added in `openspec/changes/theme-scope-contrast`, now keyed on classes: the nearest ancestor class wins, so `.light` inside `.dark` restores the light values and `.dark` inside `.light` gives dark.
- The preset still does not read `prefers-color-scheme`; apps resolve "system" and toggle the class.
- `apps/docs` toggles `.dark` / `.light` on `<html>` in `use-theme.ts` and in the pre-paint script in `src/routes/__root.tsx`, and registers the `@custom-variant` line for its own `dark:` utilities.
- Browser tests that set `data-theme` now toggle the classes, keeping the nested light-in-dark and dark-in-light coverage and adding an element that carries both classes plus removal/reversion.

This supersedes the `data-theme` wording in `openspec/changes/theme-scope-contrast` and `openspec/changes/toaster-select-polish`.

**Breaking status**: Breaking. Consumers setting `data-theme` get no dark values after upgrading; the migration is the class rename plus the `@custom-variant` line.

## Capabilities

### Modified Capabilities

- `design-system`: the theme opt-in mechanism.

## Impact

`packages/ui/src/styles/preset.css`, comment-only changes in `toaster.tsx`, `badge.tsx` and `switch.tsx`, `apps/docs` theme hook, root route and stylesheet, the browser tests under `packages/ui/src/**`, and the README consumer setup. The preset size stays within the `.size-limit.json` budget.
