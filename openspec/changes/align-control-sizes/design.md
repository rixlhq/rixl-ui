# Design

## Context

Rixl uses the same fields and buttons in dense filters and standalone forms. A control's surrounding row determines how its scale reads.

## Decisions

### Match the visible row

- **Chosen** Keep 28/32/36/40px field and button heights. Use 12px desktop text at xs and 14px above it. Keep 16px mobile editors. Center the file selector within each field. Give segmented tabs a 2px inset, with room to grow for taller content. Keep sort targets large and inherit header typography.
- **Alternatives considered** Growing default rows to 40px costs dashboard space.
- **Dropped** Header-only tab sizing left other toolbars uneven.
- **Evidence** Chromium measured the default list at 40px and search select at 38px beside 36px inputs. With Instrument Sans, 12px input text sat 1px below Select on whole-pixel rows. A full 1px lift put it 1px too high on the Sizes page at a fractional row position. A 1px bottom inset provides a half-pixel adjustment before rounding. At 16px on phones the text aligned with equal padding.

### Leave room for trailing content

- **Chosen** Center actions and counts on the menu button. Keep long labels clear of counts in both directions. Use 16px visual insets on large rows.
- **Alternatives considered** A fixed label width depends on count length and available space.
- **Dropped** Vertical centering alone left unequal end spacing.
- **Evidence** At 224px width a long label overlapped the three-digit count by 17px in the browser.

### Keep the docs header compact

- **Chosen** Put the labeled direction switch in the sidebar footer and use default segmented tabs beside search. Show real compact and default controls on a Sizes page.
- **Alternatives considered** A header button crowds the breadcrumb at intermediate widths.
- **Dropped** The direction glyph looked like paragraph formatting.
- **Evidence** The breadcrumb wrapped at 541px. The shortcut mixed two fonts in Chromium.

## Risks / Trade-offs

Check focus and overflow with the smaller inset. Verify mobile sidebar access in both directions. A size guide must use the shared components so the examples track library changes.
