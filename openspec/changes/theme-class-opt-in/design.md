# Design

## Context

`preset.css` keyed both theme blocks on attributes: `:root, [data-theme="light"]` declared the light values, `[data-theme="dark"]` the dark ones, inside `@layer rixl-tokens`. `openspec/changes/theme-scope-contrast` made token registrations resolve at the element (`@theme inline`), so any ancestor — not only `<html>` — can scope a theme. That behaviour is unchanged; only the selector changes.

The ecosystem convention (Tailwind's own dark-variant docs, shadcn, next-themes, Radix Themes) is a `.dark` class on a root element. Consumers writing `dark:` utilities already need `@custom-variant dark (&:where(.dark, .dark *));` in their CSS, so the attribute forced them to toggle two mechanisms — an attribute for tokens, a class for utilities — or wire one to the other by hand.

## Decisions

| Decision                                                                                                        | Why                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.dark` is the only opt-in; the `data-theme` alias is dropped in the same release rather than kept side by side | Owner decision. Two patterns that do the same thing drift apart across dashboard, landing and docs; one breaking change now is cheaper than a deprecated alias that never leaves.                                                                                           |
| Light values on `:root, .light`, dark on `.dark`                                                                | Mirrors the previous structure exactly. `:root` keeps the no-JavaScript default light; `.light` exists so a light scope can be forced inside a dark page, because custom properties inherit and a nested `.light` re-declares the values over the inherited dark ones.      |
| No `prefers-color-scheme` in the preset                                                                         | Unchanged policy: an app that wants "system" resolves it and toggles the class, so the media query never fights an explicit user choice.                                                                                                                                    |
| `@custom-variant` lives in the consumer's CSS, not the preset                                                   | Tailwind resolves `@custom-variant` at build time per app; shipping it in the preset would force the variant on consumers who don't use `dark:` and could clash with one they define themselves. The README documents the exact line.                                       |
| Both-classes case resolves by source order                                                                      | `.light` and `.dark` have equal specificity, so an element carrying both classes takes the dark values because the `.dark` block follows the light one in the preset. A browser test pins this so a reordering is noticed.                                                  |
| Caveat documented: consumer `dark:` utilities still match inside `.light`                                       | `@custom-variant dark (&:where(.dark, .dark *))` keys off any `.dark` ancestor, not the nearest theme class, so a forced-light section inside `.dark` still gets the app's `dark:` overrides. Tokens do re-resolve, so forced-light sections should read `--rixl-*` tokens. |
| Caveat documented: unlayered `:root` overrides win in both themes                                               | Unlayered author CSS beats any layered rule regardless of specificity, so a consumer's `:root { --rixl-primary: … }` wins over `.dark` too. Theme-aware overrides must be redeclared under `.dark`.                                                                         |

## Risks

- Consumers miss the migration and lose dark mode silently (no build error). Mitigated by the `BREAKING CHANGE` footer, which Release Please surfaces in the changelog and the major version bump.
- Sonner and Base UI don't read either mechanism, so nothing else in the library keys off the attribute; grep enforced in the tasks.
