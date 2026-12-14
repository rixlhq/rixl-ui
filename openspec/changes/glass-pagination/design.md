# Design

## Context

The pager already normalizes totals and supports a composed page input, page dropdown and size picker.

## Goals / Non-Goals

Keep the range readable, the page editable and the targets large. The caller owns the data and state.

## Decisions

### One Pearl group

- **Chosen** Use the shared Pearl material behind the ghost buttons with a contrasting center field. Give the separate size trigger its own Pearl surface.
- **Alternatives considered** Four individual glass buttons add four rims to a single navigation group.
- **Dropped** The visible slash and shrinking denominator competed with the field. An accessible description supplies the count at every width.
- **Evidence** [Kumo pagination](https://kumo-ui.com/components/pagination/) shows a single page field. The layout tests exercise 44px targets and focus during resize.

### Controlled size changes

- **Chosen** Pair optional `setPerPage` with `perPage` and request the first page on a size change. Forward `pageSizeOptions` and `pageSelector` to the existing parts.
- **Alternatives considered** Internal size state could diverge from the caller's fetch parameters.
- **Dropped** None.
- **Evidence** The existing page-size showcase resets to page one. The composed API lets callers choose their own reset policy.

## Risks / Trade-offs

The page dropdown renders one option per page. Use the input for large totals. Callers who want a visible page count can supply custom info text.
