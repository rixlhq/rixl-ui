import {describe, expect, it} from "vite-plus/test";
import {Route as RootRoute} from "../routes/__root";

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
});
