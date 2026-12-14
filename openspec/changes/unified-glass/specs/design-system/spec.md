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

#### Scenario: Shared interactive rim

- **WHEN** a container with `data-rim="interactive"` supplies `--rixl-pointer` in viewport pixels and the motion stylesheet is loaded
- **THEN** glass and media edges in the container follow the same light without individual rim props, including native fields on browsers with border-area clipping
- **AND** leaving the container, opting out, reduced motion, reduced transparency or forced colors suppress the moving light
