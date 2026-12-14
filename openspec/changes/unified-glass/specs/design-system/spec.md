## ADDED Requirements

### Requirement: Single glass material

The preset SHALL apply one theme-aware glass material to controls and media overlays. Button and Badge SHALL accept boolean glass. Form fields SHALL shade vertically.

#### Scenario: Default controls

- **WHEN** a consumer uses a secondary button without a glass prop
- **THEN** it uses the same glass as an explicit glass badge, and setting `glass={false}` restores the flat button

#### Scenario: Controls over a photo

- **WHEN** a consumer places a glass action over media and a secondary button beside it
- **THEN** both use the nearest theme's material and provide readable opaque fallbacks under reduced transparency

#### Scenario: Wide field

- **WHEN** a user expands a text area
- **THEN** its fill varies vertically and its focus and validation cues remain visible

#### Scenario: Long copy value

- **WHEN** a user views a wide CopyBlock
- **THEN** the fill shades vertically along the entire single-line value

#### Scenario: Single visible edge

- **WHEN** a user zooms in on glass controls or a media preview
- **THEN** a reflection on a bordered control occupies the same edge as its border, fields have no separate highlight line, and the static media rim stays one CSS pixel wide at any corner radius

#### Scenario: Independent hover motion

- **WHEN** the optional motion stylesheet is loaded and a section uses `data-rim="hover"`
- **THEN** only hovered glass surfaces sweep their own edge, with no page pointer handler and no hit regions over editable content
- **AND** explicit local rim settings take precedence, invalid fields retain their border, and motion preferences and opaque fallbacks still apply
