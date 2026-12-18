# Design

## Selected checkbox fill

- **Chosen** Clip the solid selection background to the full box in checked and mixed states.
- **Alternatives considered** Changing the mark color would leave the missing fill unresolved.
- **Dropped** Relying on a background color assertion. Chromium reported the right color even with an empty center.
- **Evidence** The glass preset clips the first two gradient layers to the border. Replacing the gradient with a single solid layer leaves that layer clipped to the rim.

## Live direction changes

- **Chosen** Remeasure the indicator after the DOM mirrors. Use logical insets for the import row, outline and trailing table content. Keep code samples left-to-right.
- **Alternatives considered** Remounting the whole example would discard input and tab state.
- **Dropped** Relying on a resize. A mirrored row can have exactly the same dimensions.
- **Evidence** Base UI reads offsets during render and observes tab sizes. The Preview pill stayed on the left after its trigger moved right. The outline's start padding fell from 16px to 0px.

## Inline direction

- **Chosen** Put the flexible gap on the Search label, which inherits the row direction. Isolate English text and URL prefixes within the mirrored layout.
- **Alternatives considered** Changing the keycap direction would reverse its shortcut.
- **Dropped** A logical margin on the keycap itself. Its own direction is always LTR.
- **Evidence** At 1600px the shortcut sat 12px from the trailing edge in LTR and 38px in RTL. Chromium also displayed the slashes before the protocol in the URL examples.
- **Preview paragraphs** Let the browser determine the direction of each paragraph from its text. Forcing the preview to LTR would also reverse its controls. The period at the end of the Tabs explanation appeared to the left of the final word in RTL.

## Pressing a tab

- **Chosen** Use opacity feedback on the tab trigger. Base UI measures its rectangle during selection, so that rectangle needs to stay stable.
- **Alternatives considered** Translating the pill back by a fixed offset would depend on the tab width and the duration of the press. Wrapping the contents in a scaled span would change the flex layout of custom triggers.
- **Dropped** Scaling the measured trigger. The pill retained the scaled top-left corner after release.
- **Evidence** A held press at 97% scale on a 40 × 32px trigger left the pill 0.6px right and 0.48px down at 1×, 1.5×, 2×, 3× and 6× in Chromium.

## Relative dimensions

- **Chosen** Use the existing Tailwind spacing scale for dimensions. Show the root-relative value and a 16px reference in the Sizes guide. Let the shortcut icon grow with the keycap.
- **Alternatives considered** A separate set of pixel tokens would duplicate Tailwind's spacing scale and lose the relationship to the reader's font size.
- **Evidence** The preset inherits Tailwind's 0.25rem step. Input and Button use h-7 through h-10. A base tab has a min-h-8 trigger and p-0.5 around it.
