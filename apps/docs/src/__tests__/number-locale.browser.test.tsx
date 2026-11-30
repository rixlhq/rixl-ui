import {renderToString} from "react-dom/server";
import {afterAll, beforeAll, describe, expect, it} from "vite-plus/test";
import {examples, Showcase} from "../showcases/progress";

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
  it("formats Progress values in English whatever the default locale, so browsers in every locale hydrate them", () => {
    const Label = examples.find((example) => example.id === "label")!.render;
    const text = (html: string) => new DOMParser().parseFromString(html, "text/html").body.textContent;
    expect(text(renderToString(<Showcase />))).toContain("64%");
    expect(text(renderToString(<Label state={{}} />))).toContain("65%");
  });
});
