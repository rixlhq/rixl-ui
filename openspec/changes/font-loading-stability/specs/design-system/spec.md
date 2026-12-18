## ADDED Requirements

### Requirement: Text keeps its size while webfonts load

The preset's sans and mono font stacks SHALL list a metric-matched local fallback after the webfont and before the system font, so text drawn before Instrument Sans or IBM Plex Mono loads takes the same line height and close to the same width as after. Where neither Arial nor Liberation Sans (sans) nor Menlo, DejaVu Sans Mono, Courier New or Liberation Mono (mono) is installed, the stack falls through to the system font unadjusted.

#### Scenario: Stack order

- **WHEN** a page imports `@rixl/ui/preset.css`
- **THEN** `--font-sans` lists `Instrument Sans Fallback` after `Instrument Sans Variable` and before `system-ui`, and `--font-mono` lists `IBM Plex Mono Fallback` after `IBM Plex Mono` and before `ui-monospace` (`font-fallbacks.browser.test.tsx`, `includes metric-adjusted fallback families in --font-sans and --font-mono before system defaults`)

#### Scenario: Line height before the webfont loads

- **WHEN** `font-sans` text at weight 400 or 600 and `font-mono` text render at 100px with `line-height: normal` and no webfont loaded
- **THEN** the sans boxes measure 122px ±1px (Instrument Sans: 1.22em) and the mono box 130px ±1px (IBM Plex Mono: 1.30em) (`font-fallbacks.browser.test.tsx`, `matches Instrument Sans and IBM Plex Mono line heights before web fonts load`)

#### Scenario: Width after the webfont loads

- **WHEN** the same sample is measured in the fallback and in the loaded webfont: 16px regular and 32px semibold sans, 14px regular mono
- **THEN** the heights differ by at most 1px and the widths by less than 3% (sans) or 1% (mono) (`apps/docs/src/__tests__/fonts.browser.test.tsx`, `keeps fallback dimensions aligned with loaded webfonts to prevent layout shift`)
