# Design

## Context

`.rixl-glass` applied the blur to every glass element, so a page paid for one filter per control. Requirements are in `specs/`.

## Measurements

Production docs build, headless Chromium with SwiftShader on an Apple M3 Pro, 1440×900 at 1×. The page scrolls to the end and back in 3 s. GPU time is the GPU process's CPU time per frame across all threads, median of three runs. It ranks options on one machine and does not predict times on a real GPU.

| Page        | Blurred elements | Frame, before | GPU time, before | GPU time, every blur off |
| ----------- | ---------------- | ------------- | ---------------- | ------------------------ |
| `/`         | 49               | 24.9 ms       | 247.8 ms         | 10.5 ms                  |
| `/patterns` | 18               | 25.8 ms       | 260.5 ms         | 0.3 ms                   |
| `/button`   | 46               | 27.7 ms       | 195.9 ms         | 7.2 ms                   |

After the change, a rebuilt docs site in the same setup:

| Page        | Blurred elements | Frame, after | GPU time, after |
| ----------- | ---------------- | ------------ | --------------- |
| `/`         | 4 (over photos)  | 16.6 ms      | 22.8 ms         |
| `/patterns` | 0                | 16.6 ms      | 0.8 ms          |
| `/button`   | 0                | 16.6 ms      | 8.8 ms          |

- On `/patterns`, one remaining blur still cost 70 ms (a 40×32px tab indicator) or 91 ms (the docs header). Removing most blurs is therefore not enough: an ordinary page should have none.
- On `/patterns`, removing the rim mask changed GPU time by 1% and removing all glass shadows by 15%.
- A synthetic full-viewport overlay with `blur(8px)`, while text inside the dialog changed every frame: 33.8 ms per frame at 1440×900 and 89.9 ms at 2560×1440. Without the blur both held 16.7 ms.

## Decisions

### Blur is opt-in for library controls

- **Chosen:** `.rixl-control` elements blur only with a `rixl-blur` marker or inside `.rixl-clear`. Popups and explicit `glass` carry the marker. Custom `.rixl-glass` elements keep their blur, since consumers use that class over media.
- **Alternatives considered:** A smaller radius still forces the extra render pass that one small blur showed. A runtime device check is unreliable and would make the same app look different between machines. A global opt-out leaves every app slow by default.

### Automatic and explicit glass differ

- **Chosen:** `<Button>` is glass without blur and `<Button glass>` adds blur. The docs already recommend the explicit prop for media controls, so no new prop is needed.

### Tab indicator

- **Chosen:** Clear the filter with Tailwind's `backdrop-filter-none`. The indicator uses the custom surface class and sits on a flat list.

### Dialog overlay

- **Chosen:** Remove the blur. `--rixl-overlay` already separates the modal from the page, and the filter runs for as long as the dialog is open.
- **Alternatives considered:** Blurring only after the fade still reruns the filter for typing, carets and spinners inside the dialog.

## Risks / Trade-offs

- An automatic glass button over a photo outside `.rixl-clear` loses its blur. Text still meets 4.5:1 on every gradient stop over black and white, which `glass.browser.test.tsx` checks without counting the blur.
- The page behind a dialog is sharper than before. Apps that want the old look pass a class through `overlayProps`.
