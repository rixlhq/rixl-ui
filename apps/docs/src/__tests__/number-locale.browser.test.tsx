import {afterAll, beforeAll, describe, expect, it} from "vite-plus/test";
import {renderApp} from "../entry-server";

// Base UI caches number formatters per locale, so the default locale must be Czech before anything renders.
const {NumberFormat} = Intl;
beforeAll(() => {
  Intl.NumberFormat = new Proxy(NumberFormat, {
    construct: (target, [locales, options]: ConstructorParameters<typeof NumberFormat>) => new target(locales ?? "cs", options),
  });
});
afterAll(() => {
  Intl.NumberFormat = NumberFormat;
});

describe("pre-rendered numbers", () => {
  it.each([
    ["/", "64%"],
    ["/progress", "65%"],
  ])("%s formats %s in English whatever the default locale, so browsers in every locale hydrate it", (pathname, value) => {
    const text = new DOMParser().parseFromString(renderApp(pathname), "text/html").body.textContent;
    expect(text).toContain(value);
  });
});
