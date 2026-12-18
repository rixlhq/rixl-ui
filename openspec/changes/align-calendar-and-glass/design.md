## Context

The range example centers the popup on a variable-width label. Presets already aligns to the start. The calendar resets its own surface when embedded.

## Decisions

- Use the same logical anchor as Presets. The centered popup moved 30 CSS pixels at a 16px root and 39 to 40 at a 20px root in the range browser test. A fixed trigger width would have to accommodate localized dates.
- Share the popup stops with a smaller shadow on inline surfaces. Embedded calendars defer paint and blur to the host. A calendar-specific exclusion in the preset exceeded the size budget by 61 bytes. Placing the blur in the components layer lets the grid clear it with a utility.
- Use primary Button styling for selected days and range endpoints. Keep the band continuous between them.
- Match both Card and CardContent as calendar hosts. The direct Card composition otherwise retains a second surface.
- Give plain Banner text the full grid width. The original empty icon column forced a bare message to wrap after each word.
- Check every glass stop on both muted and plain surfaces. On muted dark backgrounds the original translucent danger fill reduced title contrast to 3.99:1.
- Share slide keyframes across directions and use the existing ease-in-out token for month changes.
- Use Banner for persistent inline messages and Toaster for temporary notifications. The owner requested removal of Alert in this experimental package. Keep the optional live region roles.
- Match the dark dashboard preview with 14%, 7% and 13% status opacity for Banner and a 10% tint for success and warning badges. Use a solid destructive badge in both themes.
- On light surfaces the dark text colours produced muddy fills. Give the light glass a white highlight and colour the rim and lower reflection separately from the text. Use the nearest theme's colour scheme for nested previews.
- Use the Banner stops on rich toasts and popup stops on neutral ones. A translucent surface behind the gradient keeps text readable when the stack floats over page content. Limit the blur and gradient to Sonner's styled cards so actions, custom content and close buttons keep their own fills. Keep the original palette as the opaque fallback.
- Remove the disclosure panel border and line up the body with the trigger using 0.75rem padding. Preserve flat and rim overrides for badges.
- Measure the visible text in the docs too. In RTL the English paragraph followed its own writing direction and ended 60.79 CSS pixels short of the trigger. Match its alignment to the parent while retaining paragraph direction for punctuation.
- Make glass optional on the Collapsible root since custom triggers and panels can draw their own cards.
- Pair the existing Alpine and Sprint photographs with Flare and Swell. The owner rejected literal illustrations of steps and letters.

## Risks

Check the glass against light, dark and opaque backgrounds. Compare range placement in both directions and check nested calendars for residual blur.
