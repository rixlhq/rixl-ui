import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {describe, expect, it} from "vite-plus/test";
import {Route as RootRoute} from "../routes/__root";

const docsRoot = resolve(import.meta.dirname, "../..");

describe("docs font loading", () => {
  it("preloads the Latin Instrument Sans variable font before the stylesheet", () => {
    // RootRoute.options.head takes no parameters at runtime, though TanStack Router types a route-match context.
    const head = RootRoute.options.head?.({} as never);
    const links = head?.links ?? [];
    const preloadIndex = links.findIndex(
      (link) =>
        link?.rel === "preload" &&
        link?.as === "font" &&
        link?.type === "font/woff2" &&
        link?.crossOrigin === "anonymous" &&
        typeof link?.href === "string" &&
        link.href.includes("instrument-sans-latin-wght-normal")
    );
    const stylesheetIndex = links.findIndex((link) => link?.rel === "stylesheet");

    expect(preloadIndex).toBeGreaterThan(-1);
    expect(stylesheetIndex).toBeGreaterThan(preloadIndex);
  });

  it("declares webfont @font-face rules with font-display: fallback instead of Fontsource swap imports", () => {
    const css = readFileSync(resolve(docsRoot, "src/styles.css"), "utf8");

    expect(css).not.toContain("@fontsource-variable/instrument-sans/wght.css");
    expect(css).not.toContain("@fontsource/ibm-plex-mono/latin-400.css");
    expect(css).not.toContain("@fontsource/ibm-plex-mono/latin-500.css");
    expect(css).not.toContain("font-display: swap");

    const fallbackDisplays = css.match(/font-display:\s*fallback/g) ?? [];
    expect(fallbackDisplays).toHaveLength(4);
    expect(css).toContain("instrument-sans-latin-wght-normal.woff2");
    expect(css).toContain("instrument-sans-latin-ext-wght-normal.woff2");
    expect(css).toContain("ibm-plex-mono-latin-400-normal.woff2");
    expect(css).toContain("ibm-plex-mono-latin-500-normal.woff2");
  });

  it("sets immutable caching on hashed /assets/* files for Cloudflare static assets", () => {
    const headers = readFileSync(resolve(docsRoot, "public/_headers"), "utf8");
    expect(headers).toContain("/assets/*");
    expect(headers).toContain("immutable");
  });
});
