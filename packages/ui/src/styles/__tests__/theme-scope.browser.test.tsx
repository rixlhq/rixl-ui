import {describe, it, expect, afterEach} from "vitest";
import {render, cleanup} from "@testing-library/react";
import {Button} from "../../components/button";
import {Card, CardContent} from "../../components/card";

type Theme = "light" | "dark";

/** The token-driven properties of a Button and a selected Card, which between them use bg, text, border, ring and shadow utilities. */
function paint() {
  const button = getComputedStyle(document.querySelector<HTMLElement>("[data-testid=button]")!);
  const card = getComputedStyle(document.querySelector<HTMLElement>("[data-testid=card]")!);
  return {
    buttonBackground: button.backgroundColor,
    buttonText: button.color,
    cardBackground: card.backgroundColor,
    cardText: card.color,
    cardBorder: card.borderTopColor,
    cardShadow: card.boxShadow,
  };
}

function Subject() {
  return (
    <>
      <Button data-testid="button">Save</Button>
      <Card data-testid="card" selected>
        <CardContent>Body</CardContent>
      </Card>
    </>
  );
}

/** How the subject paints under a theme set on <html>, the baseline a nested scope must match. */
function paintUnderRoot(theme: Theme | null) {
  if (theme) document.documentElement.classList.add(theme);
  const {unmount} = render(<Subject />);
  const painted = paint();
  unmount();
  document.documentElement.classList.remove("light", "dark");
  return painted;
}

describe("Theme scope Browser Mode", () => {
  afterEach(() => {
    cleanup();
    document.documentElement.classList.remove("light", "dark");
  });

  it("paints the dark values on a .dark ancestor inside a light page", () => {
    const dark = paintUnderRoot("dark");
    const light = paintUnderRoot(null);
    render(
      <div className="dark">
        <Subject />
      </div>
    );

    expect(paint()).toEqual(dark);
    expect(dark).not.toEqual(light);
  });

  it("paints the light values on a .light ancestor inside a dark page", () => {
    const light = paintUnderRoot(null);
    document.documentElement.classList.add("dark");
    render(
      <div className="light">
        <Subject />
      </div>
    );

    expect(paint()).toEqual(light);
  });

  it("paints the element that carries the theme class with its own values", () => {
    const surface = (theme: Theme | null) => {
      if (theme) document.documentElement.classList.add(theme);
      const {unmount, getByTestId} = render(<div data-testid="surface" className="bg-rixl-surface" />);
      const colour = getComputedStyle(getByTestId("surface")).backgroundColor;
      unmount();
      document.documentElement.classList.remove("light", "dark");
      return colour;
    };
    const dark = surface("dark");
    const light = surface(null);
    document.documentElement.classList.add("dark");
    const {getByTestId} = render(<div data-testid="surface" className="light bg-rixl-surface" />);

    expect(getComputedStyle(getByTestId("surface")).backgroundColor).toBe(light);
    expect(dark).not.toBe(light);
  });

  it("paints the dark values on an element that carries both classes", () => {
    // Equal specificity, so the preset's source order decides: the .dark block follows the light one.
    const dark = paintUnderRoot("dark");
    render(
      <div className="light dark">
        <Subject />
      </div>
    );

    expect(paint()).toEqual(dark);
  });

  it("sets color-scheme from the nearest theme class, in both nested directions", () => {
    const scheme = () => {
      const probe = document.createElement("div");
      document.querySelector("[data-testid=probe-host]")!.append(probe);
      const value = getComputedStyle(probe).colorScheme;
      probe.remove();
      return value;
    };
    document.documentElement.classList.remove("light", "dark");
    // Dark scope on a light page, then a light scope nested inside it.
    const lightPage = render(
      <div data-testid="probe-host" className="dark">
        <div data-testid="nested-host" className="light" />
      </div>
    );
    expect(scheme()).toBe("dark");
    lightPage.unmount();

    // Light scope on a dark page, with a dark scope nested inside it.
    document.documentElement.classList.add("dark");
    render(
      <div data-testid="probe-host" className="light">
        <div data-testid="nested-host" className="dark" />
      </div>
    );
    expect(scheme()).toBe("light");
    const nestedProbe = document.createElement("div");
    document.querySelector("[data-testid=nested-host]")!.append(nestedProbe);
    expect(getComputedStyle(nestedProbe).colorScheme).toBe("dark");
    nestedProbe.remove();
  });

  it("reverts to the light values when the dark class is removed", async () => {
    const light = paintUnderRoot(null);
    document.documentElement.classList.add("dark");
    const {unmount} = render(<Subject />);
    // The class flip starts colour transitions on the Button and Card; measure once they finish.
    const settle = async () => {
      const animated = [document.querySelector("[data-testid=button]")!, document.querySelector("[data-testid=card]")!] as Element[];
      for (const element of animated) {
        await Promise.all(element.getAnimations().map((animation) => animation.finished));
      }
    };
    await settle();
    const darkened = paint();
    document.documentElement.classList.remove("dark");
    await settle();
    const reverted = paint();
    unmount();

    expect(darkened).not.toEqual(light);
    expect(reverted).toEqual(light);
  });
});
