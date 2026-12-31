# Design

## Decisions

- **Chosen** — Hide the panel only while Base UI marks it both ending and inert. Leave the entrance animation and mount lifecycle intact.
- **Alternatives considered** — Reserving a fixed height cannot accommodate arbitrary panel content. Disabling all animation loses the entrance fade.
- **Dropped** — The ending state alone hid Overview on a rapid return. Matching inert alone hid an intentionally inert selected panel. Both failed in Chromium in `tabs.browser.test.tsx`.
- **Evidence** — Base UI's `tabs/panel/TabsPanel.js` delegates unmount to `useOpenChangeComplete`. Its `internals/useTransitionStatus.js` sets the ending state during render. Check geometry in `tabs.browser.test.tsx` before the fade can finish.
