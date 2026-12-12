import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {renderToString} from "react-dom/server";
import {afterAll, beforeAll, describe, expect, it} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import {examples, Showcase} from "../showcases/progress";
import {examples as sliderExamples} from "../showcases/slider";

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

  it("both formatted prices update independently", async () => {
    const PriceRange = sliderExamples.find((example) => example.id === "range")!.render;
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);

    try {
      const preview = <PriceRange state={{}} />;
      expect(renderToString(preview)).toContain("$25.00 – $75.00");
      flushSync(() => root.render(preview));

      const readout = page.getByRole("status");
      const minimum = page.getByRole("slider", {name: "Minimum price", exact: true});
      const maximum = page.getByRole("slider", {name: "Maximum price", exact: true});
      await expect.element(readout).toBeVisible();
      await expect.element(readout).toHaveTextContent("$25.00 – $75.00");

      minimum.element().focus();
      await userEvent.keyboard("{ArrowRight}");
      await expect.element(readout).toHaveTextContent("$26.00 – $75.00");

      maximum.element().focus();
      await userEvent.keyboard("{ArrowLeft}");
      await expect.element(readout).toHaveTextContent("$26.00 – $74.00");
    } finally {
      flushSync(() => root.unmount());
      container.remove();
    }
  });
});
