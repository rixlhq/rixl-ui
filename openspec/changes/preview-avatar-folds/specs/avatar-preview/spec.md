## Purpose

Let readers compare generated avatar fallbacks at different sizes in the current docs theme.

## ADDED Requirements

### Requirement: Live Avatar fallback example

The Avatar docs SHALL lead with one gallery of twelve named avatars. The gallery SHALL follow the page theme and preserve the colors and folds when the size or theme changes.

#### Scenario: Edit a name

- **WHEN** a reader replaces Max with another name
- **THEN** the first avatar updates and the name appears only once, even when it matches a sample
- **AND** clearing the field restores the default preview

#### Scenario: Compare the generated colors

- **WHEN** a reader opens the gallery
- **THEN** the twelve avatars have distinct gradients and folds, each with related highlight and shadow colors
- **AND** changing capitalization preserves the avatar

#### Scenario: Resize the gallery

- **WHEN** a reader selects a size
- **THEN** every avatar uses the selected diameter of 5.625rem, 2rem or 1.5rem
- **AND** the gallery shows two rows of six at a width of 44rem

#### Scenario: Check a long name

- **WHEN** a long name is entered in a narrow preview at a 16px or 20px root
- **THEN** labels and avatars stay within the gallery while the rows wrap

#### Scenario: Read the stacked group

- **WHEN** a reader views the stacked group in either text direction
- **THEN** neighboring avatars overlap evenly and the last circle indicates how many additional members are hidden
