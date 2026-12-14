# Spec Delta

## ADDED Requirements

### Requirement: Pearl form controls

Editable fields, selection controls and range tracks SHALL share Pearl material with an opaque fallback. A focused field SHALL have a single visible focus cue while retaining error feedback.

#### Scenario: Keyboard navigation through a form

- **WHEN** a user tabs through an input group, select and checkbox
- **THEN** the group presents one surface, focus remains clear, and checked and invalid states remain distinguishable

### Requirement: Single-line copy values

CopyBlock SHALL keep an overflowing plain text value on a single centered line without a visible scrollbar.

#### Scenario: Scroll without focus

- **WHEN** a user scrolls a long value horizontally without clicking it
- **THEN** the visible text follows the scroll position, only edges with hidden text fade, and the last character is readable at the end

#### Scenario: A long value in a narrow panel

- **WHEN** the value overflows its available space
- **THEN** keyboard and touch users can reach the end and the copy action still copies the entire configured value
