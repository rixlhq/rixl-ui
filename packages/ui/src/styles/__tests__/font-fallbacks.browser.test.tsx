import {describe, it, expect, afterEach} from "vitest";
import {render, cleanup} from "@testing-library/react";

function fontFacesByFamily(family: string) {
  return [...document.fonts].filter((face) => face.family.replaceAll('"', "") === family);
}

describe("Font fallback metrics Browser Mode", () => {
  afterEach(() => {
    cleanup();
  });

  it("includes metric-adjusted fallback families in --font-sans and --font-mono before system defaults", () => {
    const root = getComputedStyle(document.documentElement);
    const sans = root.getPropertyValue("--font-sans");
    const mono = root.getPropertyValue("--font-mono");

    expect(sans.indexOf("Instrument Sans Variable")).toBeGreaterThan(-1);
    expect(sans.indexOf("Instrument Sans Fallback")).toBeGreaterThan(sans.indexOf("Instrument Sans Variable"));
    expect(sans.indexOf("system-ui")).toBeGreaterThan(sans.indexOf("Instrument Sans Fallback"));

    expect(mono.indexOf("IBM Plex Mono")).toBeGreaterThan(-1);
    expect(mono.indexOf("IBM Plex Mono Fallback")).toBeGreaterThan(mono.indexOf("IBM Plex Mono"));
    expect(mono.indexOf("ui-monospace")).toBeGreaterThan(mono.indexOf("IBM Plex Mono Fallback"));
  });

  it("registers metric overrides for Instrument Sans Fallback (regular and bold) and IBM Plex Mono Fallback", () => {
    const sansFaces = fontFacesByFamily("Instrument Sans Fallback");
    const monoFaces = fontFacesByFamily("IBM Plex Mono Fallback");

    expect(sansFaces).toHaveLength(2);
    for (const face of sansFaces) {
      expect(face.ascentOverride).not.toBe("normal");
      expect(face.descentOverride).not.toBe("normal");
      expect(face.lineGapOverride).toBe("0%");
    }

    expect(monoFaces).toHaveLength(1);
    expect(monoFaces[0].ascentOverride).not.toBe("normal");
    expect(monoFaces[0].descentOverride).not.toBe("normal");
    expect(monoFaces[0].lineGapOverride).toBe("0%");
  });

  it("matches Instrument Sans and IBM Plex Mono line heights before web fonts load", () => {
    const sampleStyle = {display: "inline-block", fontSize: "100px", lineHeight: "normal", whiteSpace: "nowrap"} as const;
    const {getByTestId} = render(
      <>
        <span data-testid="sans-body" className="font-sans" style={{...sampleStyle, fontWeight: 400}}>
          Upload video
        </span>
        <span data-testid="sans-heading" className="font-sans" style={{...sampleStyle, fontWeight: 600}}>
          Components
        </span>
        <span data-testid="mono" className="font-mono" style={{...sampleStyle, fontWeight: 400}}>
          00:18 / 01:24
        </span>
      </>
    );

    // Instrument Sans vertical metrics: (970 + 250) / 1000 = 1.22em (122px at 100px; ±1px across CoreText/FreeType).
    // IBM Plex Mono vertical metrics: (1025 + 275) / 1000 = 1.30em (130px at 100px; ±1px across CoreText/FreeType).
    const bodyHeight = Math.round(getByTestId("sans-body").getBoundingClientRect().height);
    const headingHeight = Math.round(getByTestId("sans-heading").getBoundingClientRect().height);
    const monoHeight = Math.round(getByTestId("mono").getBoundingClientRect().height);

    expect(bodyHeight).toBeGreaterThanOrEqual(121);
    expect(bodyHeight).toBeLessThanOrEqual(123);
    expect(headingHeight).toBeGreaterThanOrEqual(121);
    expect(headingHeight).toBeLessThanOrEqual(123);
    expect(monoHeight).toBeGreaterThanOrEqual(129);
    expect(monoHeight).toBeLessThanOrEqual(131);
  });
});
