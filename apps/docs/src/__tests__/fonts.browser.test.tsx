import {describe, expect, it} from "vite-plus/test";
import "../styles.css";

function measure(family: string, text: string, fontSize: number, fontWeight: number) {
  const el = document.createElement("span");
  el.style.cssText = `display:inline-block;white-space:nowrap;font-family:${family};font-size:${fontSize}px;font-weight:${fontWeight};line-height:normal`;
  el.textContent = text;
  document.body.append(el);
  const rect = el.getBoundingClientRect();
  el.remove();
  return {width: rect.width, height: rect.height};
}

describe("docs webfont stability Browser Mode", () => {
  it("loads Instrument Sans Variable and IBM Plex Mono with font-display: fallback", async () => {
    await Promise.all([
      document.fonts.load('400 16px "Instrument Sans Variable"'),
      document.fonts.load('600 16px "Instrument Sans Variable"'),
      document.fonts.load('400 14px "IBM Plex Mono"'),
      document.fonts.load('500 14px "IBM Plex Mono"'),
    ]);

    const webFonts = [...document.fonts].filter((face) => {
      const family = face.family.replaceAll('"', "");
      return family === "Instrument Sans Variable" || family === "IBM Plex Mono";
    });

    expect(webFonts.length).toBeGreaterThanOrEqual(4);
    for (const face of webFonts) {
      expect(face.display).toBe("fallback");
    }
    expect(webFonts.some((face) => face.family.includes("Instrument Sans Variable") && face.status === "loaded")).toBe(true);
    expect(webFonts.some((face) => face.family.includes("IBM Plex Mono") && face.weight === "400" && face.status === "loaded")).toBe(true);
    expect(webFonts.some((face) => face.family.includes("IBM Plex Mono") && face.weight === "500" && face.status === "loaded")).toBe(true);
  });

  it("keeps fallback dimensions aligned with loaded webfonts to prevent layout shift", async () => {
    await Promise.all([
      document.fonts.load('400 16px "Instrument Sans Variable"'),
      document.fonts.load('600 32px "Instrument Sans Variable"'),
      document.fonts.load('400 14px "IBM Plex Mono"'),
    ]);

    const samples = [
      {
        loaded: '"Instrument Sans Variable"',
        fallback: '"Instrument Sans Fallback"',
        text: "Choose a frame for the cover of your video.",
        size: 16,
        weight: 400,
        maxWidthDelta: 0.03,
      },
      {
        loaded: '"Instrument Sans Variable"',
        fallback: '"Instrument Sans Fallback"',
        text: "Summer collection",
        size: 32,
        weight: 600,
        maxWidthDelta: 0.03,
      },
      {
        loaded: '"IBM Plex Mono"',
        fallback: '"IBM Plex Mono Fallback"',
        text: "https://api.rixl.com/v1/media",
        size: 14,
        weight: 400,
        maxWidthDelta: 0.01,
      },
    ];

    for (const sample of samples) {
      const loaded = measure(sample.loaded, sample.text, sample.size, sample.weight);
      const fallback = measure(sample.fallback, sample.text, sample.size, sample.weight);
      expect(Math.abs(fallback.height - loaded.height)).toBeLessThanOrEqual(1);
      expect(Math.abs(fallback.width - loaded.width) / loaded.width).toBeLessThan(sample.maxWidthDelta);
    }
  });
});
