# Design

## Context

Field variants, toggles and range controls each share styling. The preset already defines Pearl and an opaque fallback.

## Goals / Non-Goals

Unify control materials while preserving geometry, interaction, localization and form semantics. Keep content panels readable.

## Decisions

- Apply one Pearl layer per field, including the whole input group. Native input elements need a background and inset highlight because pseudo-elements are unreliable on them.
- Keep focus on the control edge. Preserve a separate invalid border, the OTP digit indicator and clear selected marks.
- Show an ellipsis on overflowing CopyBlock text. Keep the native scroll area, hide its scrollbar and remove the ellipsis during focus. Masking, text selection and copying still use the original value.
- Keep the switch track and selected checkbox fills solid so the thumb and check marks remain distinct. Use Pearl on the switch thumb, unchecked boxes, radio controls and range tracks.

## Risks / Trade-offs

Gradients can obscure selected fills and muted text. Check both themes, opaque fallback, keyboard focus, accessibility and consumer overrides.
