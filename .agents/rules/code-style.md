---
trigger: when writing or reviewing code
description: TypeScript, component, token and export rules for @rixl/ui.
---

# Code style

Shared lint rules live in the root `vite.config.ts`; UI-specific complexity caps are in its `packages/ui/**` override. `vp check` uses the root configuration across workspaces. Over a cap is a design smell: split the component or extract a hook.

## TypeScript

- Keep strict typing. Don't weaken `tsconfig.json` to make code compile.
- No `any`. A lint suppression states its reason on the same line: `// oxlint-disable-next-line <rule> -- <reason>`.
- `as` only with a comment on the line above saying why the compiler can't know.
- Generics only when they make the types more correct.
- Imports inside `src/` are relative, never an alias: consumers read our source in stack traces and through the `development` export condition, and an alias wouldn't resolve for them.

## Components

- A file holds one component family (`Dialog`, `DialogTrigger`, `DialogContent`…), exported by name. Split a file when it reaches the caps, as `sidebar/` is split.
- Build anything with interaction semantics (dialog, menu, popover, select, tabs, tooltip) on Base UI (`@base-ui/react`), which owns focus, dismissal and keyboard navigation.
- Spread the remaining props onto the root element so consumers can pass `data-*`, `aria-*` and handlers.
- No data fetching. This is a UI library.
- React 18 is a supported peer, and under React 18 a function component only receives `ref` through `forwardRef`. New leaf components that wrap a DOM element use `forwardRef` with a `displayName`.

## Styling

- Match the cursor to the interaction. Use the shared `actionCursor` for enabled click targets, including button-like triggers, menu items and toggle controls. Keep the hand off disabled, read-only and passive elements. Use text cursors for editing, grabbing while dragging and directional cursors for resizing. Check the actual hit target in Chromium, including nested icons and slider thumbs.

- Tailwind 4 utilities only. Inline `style` only for values computed at runtime.
- Compose classes with `cn` from `src/lib/cn.ts` (relative import), a plain re-export of the `cn` package (tailwind-merge rules, last write wins), with `className` last. A consumer class replaces the component's own: `rounded-full` over `rounded-md`, `shadow-none` over `shadow-xs`, `ease-linear` over `ease-out`. A component restyles a base it builds on the same way, through `className` (`rounded-none border-0 shadow-none`), and never with an important modifier (`rounded-none!`). Important modifiers stay only where they override third-party styles (Sonner) or inline positioning.
- Variants go through `cva`. Export the helper as `<name>Variants` when consumers need the classes on their own elements.
- Every colour, radius, shadow and duration reads a `--rixl-*` token registered in `src/styles/preset.css`. A new token gets a light and a dark value.
- Radii, shadows and easing are registered on Tailwind's standard theme keys (`--radius-md`, `--shadow-sm`, `--ease-out`), so plain `cn` merges them: write `rounded-md`, `shadow-sm`, `ease-out`. Durations and the drawer curve have no fitting standard key and are read as `duration-(--rixl-motion-fast)` and `ease-(--rixl-ease-drawer)`. Do not invent a custom radius, shadow, easing or duration theme key (a `rounded-<brand>-md` or `duration-<brand>-fast` utility): tailwind-merge cannot see keys outside the colour namespace, so those would not merge.

### Shape and spacing

Review the rendered control in its usual row or container at each affected size. Apply [Apple’s guidance on concentricity and optical balance](https://developer.apple.com/videos/play/wwdc2025/356/) with Rixl tokens.

- Always use `rem` for fixed design dimensions in the library and docs, including control sizes, type, icons, spacing, radii and breakpoints. Use Tailwind’s rem-based scale and Rixl tokens first (`h-9`, `gap-2`, `size-4`, `rounded-md`). When a custom length is necessary, write it in `rem`. Preserve the reader’s root font preference.
- Verify sizing at 16px and 20px root fonts. A `2.25rem` control measures 36px and 45px respectively. Compare both insets before rounding, including after a held press. In docs, label pixel equivalents with their reference root size.
- Choose the corner radius and padding together. Where two rounded edges follow each other with a uniform inset, aim for a shared corner center. Subtract the edge-to-edge inset, including any border, from the outer radius. A 0.75rem radius with a 0.125rem inset pairs with a 0.625rem radius. For nested pills, use half of each pill’s rendered height.
- Compare the space from each curved end to the visible letters or icon strokes. Allow for empty space inside icons and keep the full hit target. Give more rounded ends enough room that text clears the curve.
- Line up the outer edges of same-size controls in a toolbar. Check the visible center of typed text, placeholders, labels and icons once fonts load. Preserve dashboard density by adjusting internal spacing before increasing row height.
- Reserve room for the actual width of trailing content. In a narrow sidebar row, a long label should truncate before a three-digit count or action, with a visible gap in both LTR and RTL.

## Public API

- Consumers import `@rixl/ui/<component>`, never `dist/` paths.
- A new component needs an entry in `vite.config.ts#pack.entry` and in `package.json#exports` (both by hand; see `AGENTS.md`). `vp run publint` checks the exports map.
- Removing or renaming an export is breaking; a new variant, size or optional prop is a feature; an internal change is a fix or refactor. Release Please reads the commit type.
