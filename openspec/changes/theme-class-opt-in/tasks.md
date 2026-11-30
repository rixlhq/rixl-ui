# Tasks

## 1. Preset and library

- [x] 1.1 `:root, .light` declares the light values and `.dark` the dark values in `packages/ui/src/styles/preset.css`, each with its `color-scheme`; comments describe the class opt-in, the nested scope rule and the unlayered-`:root`-override caveat.
- [x] 1.2 Comments in `toaster.tsx`, `badge.tsx` and `switch.tsx` no longer mention `data-theme`.

## 2. Docs app

- [x] 2.1 `use-theme.ts` toggles `.dark` / `.light` on `<html>`; the pre-paint script in `src/routes/__root.tsx` does the same before hydration.
- [x] 2.2 `apps/docs/src/styles.css` registers `@custom-variant dark (&:where(.dark, .dark *));`.

## 3. Tests

- [x] 3.1 `theme-scope.browser.test.tsx` uses classes: nested dark in light, nested light in dark, the element carrying the class itself, an element carrying both classes (dark wins by source order), reversion when the class is removed, and `color-scheme` in both nested directions.
- [x] 3.2 `alert`, `badge`, `sidebar`, `sidebar-focus`, `toaster` and `feedback-tint` browser tests toggle the classes instead of `data-theme`, coverage unchanged; `toaster` gains a test that a Toaster mounted inside a `.dark` section on a light page takes the dark tokens.
- [x] 3.3 `git grep -n 'data-theme\|dataset.theme'` returns nothing outside `CHANGELOG.md` and this change's history notes.

## 4. Docs

- [x] 4.1 README consumer setup documents the `.dark` / `.light` classes, the `@custom-variant` line, the `dark:`-inside-`.light` caveat and the token-override caveat.

## 5. Gate

- [x] 5.1 `vp check`, `vp test --project unit --run`, `vp test --project browser --run`, `vpr docs:build` and `vpr budget` (after `vp pack`) pass.
