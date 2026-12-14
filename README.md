# @rixl/ui

The Rixl design system. Reusable React components, design tokens, and a
Tailwind 4 preset shared across `dashboard`, `landing`, and `docs`.

## Design principles

- **Own the visual language.** No shadcn, no MUI, no Radix Themes on top
  of our components — the classes and structure are ours. Base UI is
  used only for unstyled a11y/interaction primitives (focus traps,
  positioning, portals, keyboard nav).
- **Tokens, not colors.** Every color, radius, shadow, and motion value
  is a CSS variable in `src/styles/preset.css`. Consumers redeclare a
  variable to reskin the system; components never hardcode design
  values.
- **Tree-shakable subpath exports.** Import one component and get one
  component:

  ```ts
  import {Button} from "@rixl/ui/button";
  ```

- **Tailwind 4 preset, not compiled CSS.** Consumers already run
  Tailwind 4 (dashboard, landing, docs all do). Importing
  `@rixl/ui/preset.css` registers our tokens with `@theme` so
  `bg-rixl-primary`, `rounded-md`, `text-rixl-fg`, etc. work
  everywhere in the consuming app. Colours are `*-rixl-*` utilities;
  radii, shadows and the `ease-out` / `ease-in-out` curves replace
  Tailwind's own `rounded-*`, `shadow-*` and `ease-*` values, so the
  utilities you already write use our tokens.

## Usage

```css
/* app.css (or wherever Tailwind is imported) */
@import "tailwindcss";
@import "@rixl/ui/preset.css";

/* Your own `dark:` utilities follow the same class the preset reads. */
@custom-variant dark (&:where(.dark, .dark *));
```

Dark mode opts in with the `.dark` class on `<html>` or any ancestor of
the components — the preset flips every token in a pair of selectors
(`.dark`, and `.light` joining `:root`). Both blocks also declare
`color-scheme`, so scrollbars, form-control interiors and autofill
follow the theme. Add `.light` inside a dark section to force the light
values back; the nearest ancestor class wins, so scopes nest in either
direction. The preset never reads `prefers-color-scheme`: the app
resolves a "system" setting itself and toggles the class. Caveats:

- `.light` and `.dark` are reserved theme classes: don't use them on
  elements for unrelated styling, or those elements silently re-theme
  their subtree.
- Dialog, Popover and Select portal to `<body>` (Base UI's
  `FloatingPortal`), outside any scoped section, so they follow the
  root theme rather than the section their trigger sits in. Toaster
  does not portal — Sonner renders inline where `<Toaster />` is
  mounted — so toasts follow the nearest themed ancestor of the mount
  point.
- An app's own `dark:` utilities still match inside a `.light` section
  (they key off the `.dark` ancestor, not the nearest theme class), so
  forced-light sections should be built from `--rixl-*` tokens, which
  do re-resolve, rather than `dark:` overrides.
- Token overrides redeclared unlayered at `:root` beat both theme blocks
  in `@layer rixl-tokens` — in dark too. Redeclare the override under
  `.dark` as well to keep it theme-aware.

```tsx
import {Button} from "@rixl/ui/button";

export function Save() {
  return <Button variant="primary">Save</Button>;
}
```

## Repository layout

```
packages/ui/             — @rixl/ui library (publish target)
apps/docs/               — Vite+ docs and component showcase app
lefthook.yml             — repo-wide git hooks (installed by `vp install`)
```

Root is a workspace container; the library lives in `packages/ui`.

## Toolchain

Built on **Vite+ (`vp`)**. Shared format and lint settings live in the root `vite.config.ts`; library pack/test settings and docs app plugins stay in their package configs. Inside `packages/ui/`, use the `vp` CLI directly:

```bash
cd packages/ui
vp pack                # bundle library (Rolldown + tsdown; ESM + .d.ts)
vp dev                 # watch build
vp test                # Vitest (watch)
vp test --run          # single pass: unit (happy-dom) and browser (Chromium, axe) projects
vp test --coverage     # with coverage; fails under the floor in vite.config.ts
vpr ci                 # standalone UI package gate
vp check               # oxlint + tsc, zero warnings
vp fmt                 # oxfmt (write)
vp fmt --check         # verify only
vp env doctor          # diagnose toolchain issues
```

From the repo root, use the workspace scripts:

```bash
vpr pack               # build the library (production)
vpr test:coverage      # → packages/ui tests with coverage
vpr check              # vp check + React Doctor
vpr docs               # start the docs app
vpr docs:build         # pack the library, then build the docs app
vpr ci                 # CI/release gate across the workspace
```

## Documentation app

To see components render live while you edit source:

```bash
vp install             # once, from repo root — links the workspace
cd apps/docs && vpr dev
```

Then open http://localhost:5176. The docs app consumes `@rixl/ui`
through the workspace dependency (`"@rixl/ui": "workspace:*"`). Bun
symlinks it into `apps/docs/node_modules/@rixl/`; Vite reads
the package's `exports` map and — because Vite adds the `development`
condition automatically in `vite dev` — resolves each subpath to
`packages/ui/src/**` for HMR. In `vite build` (production) the same
imports fall through to `packages/ui/dist/**`.

Toggle dark mode with the header button — that flips the `.dark` /
`.light` class on `<html>` so all `--rixl-*` tokens re-evaluate.

### Cloudflare deployment

CI builds the library and docs, then hands `apps/docs/dist` to a separate
deployment job after CI succeeds. Pushes and manual workflow runs on `main`
deploy to the Cloudflare Worker `ui`; PRs and other branches only validate.
Docs deployment does not require a new npm release or the manual `publish` input.
The existing library release flow is unchanged. A failed CI job, including a
failed npm publish, blocks docs deployment; a failed docs deployment does not
block a library release.

Configure these GitHub repository settings using credentials for the existing
`ui` project, following dashboard's naming:

- Secret `CLOUDFLARE_API_TOKEN`: an API token authorized to deploy Workers in the account.
- Secret `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account containing `ui`.

The docs app is a TanStack Start app. `vp build` pre-renders every page to static HTML
(the `prerender` settings in `apps/docs/vite.config.ts`) and the `robots.txt`,
`sitemap.xml` and `llms.txt` server routes, so crawlers that don't run
JavaScript see each page's content and metadata. Pages live at paths such as
`/button`; old `/#/button` links redirect there. The site URL for canonical links
and the sitemap is `SITE_URL` in `apps/docs/src/seo.ts`.

The docs Wrangler config serves `dist/client` directly, with no Worker script.
`/button` serves `button.html`, and unknown paths get `404.html` (the pre-rendered "Page not found" view) with status 404.
Custom domains remain managed in Cloudflare. Disable any duplicate Cloudflare
Git build for this project when using the GitHub Actions deployment.

To build and deploy locally with those environment variables set:

```bash
vpr docs:build
cd apps/docs
vpr cf:deploy --dry-run   # validate the static deployment without publishing
vpr cf:deploy            # publish to ui
```

The asset directory is configured relative to `apps/docs/wrangler.jsonc`.

Add a new component showcase by importing it in
`apps/docs/src/App.tsx` and adding a new section for it. The docs app is not part of the published package
(`packages/ui/package.json#files` is an allowlist), so anything you
add here is local-only.

## Adding a component

Each component owns a folder under `packages/ui/src/components/<name>/`:

```
packages/ui/src/components/<name>/
  <name>.tsx          — implementation
  index.ts            — public re-exports
  __tests__/
    <name>.test.tsx          — unit: Vitest + Testing Library (happy-dom)
    <name>.browser.test.tsx  — popups, focus, dismissal in Chromium, with an axe check
```

Then:

1. Add `<name>: "src/components/<name>/index.ts"` to
   `packages/ui/vite.config.ts#pack.entry`.
2. Add a subpath entry to `packages/ui/package.json#exports` with
   `types`, `development`, and `import` conditions (see the existing
   `./button` entry for the shape).
3. Import it in `apps/docs/src/App.tsx` to see it render.

## Tokens

Tokens live in `src/styles/preset.css`. Two layers:

1. `@layer rixl-tokens` — the source of truth (CSS variables).
2. `@theme` — registers each token with Tailwind 4 so utility classes
   like `bg-rixl-primary` resolve at build time. Radii, shadows and
   easing use Tailwind's standard keys (`rounded-md`, `shadow-sm`,
   `ease-out`), which is why `cn` can merge them. Durations and the
   drawer curve are read as `duration-(--rixl-motion-fast)` and
   `ease-(--rixl-ease-drawer)`.

### Field appearance

Input, InputArea, InputGroup, SelectTrigger and the InputOTP container use the
button's glass rim and keep it steady on hover and while a list is open.
Fields use `--rixl-control-border` in opaque or higher-contrast modes and
in browsers without `background-clip: border-area` support. The shadow
uses `--rixl-control-shadow`. The keyboard outline uses `--rixl-focus-ring`. It sits outside
the field and inside the active code slot. The danger border stays visible
when focus moves.

Unchecked Checkbox and RadioGroupItem borders and the off Switch track
also use `--rixl-control-border` at rest. Their keyboard outlines use
`--rixl-focus-ring` and sit outside the control, so the border, fill and
selection indicator stay visible.

Disabled Checkbox, RadioGroupItem, Switch and Slider labels use
`--rixl-fg-muted`. Only the controls are dimmed, including the Slider
track and thumbs.

Override the boundary, focus and shadow tokens on a form to customize
its controls. Check control boundaries and focus outlines against the
surrounding page or card in both themes for at least 3:1 contrast.
Check disabled labels for at least 4.5:1 if you override `--rixl-fg-muted`.

```css
.preferences {
  --rixl-control-border: var(--rixl-fg-muted);
  --rixl-focus-ring: var(--rixl-primary);
  --rixl-control-shadow: 0 0 transparent;
}
```

### Theme overrides

Consumers override any token by redeclaring the variable:

```css
:root {
  --rixl-primary: oklch(0.6 0.22 320); /* magenta */
}
```

Dark mode opts in with the `.dark` class on any ancestor of the
components — the preset flips every token in a pair of selectors
(`.dark`, and `.light` joining `:root`).
