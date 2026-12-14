import {afterEach, describe, expect, it} from "vitest";
import {page, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {Button} from "../button";

const SearchIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <circle cx="11" cy="11" r="7" />
  </svg>
);

function TitledButtons() {
  return (
    <div className="flex gap-4 p-12">
      <Button shape="square" icon={SearchIcon} title="Search" data-testid="icon-only" />
      <Button title="Create a project" data-testid="text">
        Create
      </Button>
    </div>
  );
}

describe("Button title in the browser", () => {
  afterEach(() => {
    cleanup();
  });

  it("opens the tooltip on pointer hover and keeps the button's name", async () => {
    render(<TitledButtons />);
    await userEvent.hover(page.getByTestId("icon-only"));
    await expect.element(page.getByText("Search")).toBeVisible();
    await expect.element(page.getByRole("button", {name: "Search"})).toBeVisible();
  });

  it("keeps every variant stationary and its label free of underlines on hover", async () => {
    const variants = ["primary", "outline", "ghost", "secondary", "destructive", "secondary-destructive"] as const;
    render(
      <div className="grid gap-2 p-4">
        {variants.map((variant) => (
          <Button key={variant} variant={variant}>
            {variant}
          </Button>
        ))}
      </div>
    );
    for (const variant of variants) {
      const button = page.getByRole("button", {name: variant, exact: true});
      const element = button.element();
      const rest = element.getBoundingClientRect().toJSON();
      await button.hover();
      expect(element.matches(":hover")).toBe(true);
      const animations = element.getAnimations();
      for (const animation of animations) {
        if (animation instanceof CSSTransition) expect(animation.transitionProperty).toMatch(/color|shadow/);
      }
      await Promise.all(animations.map((animation) => animation.finished));
      expect(getComputedStyle(element).textDecorationLine, variant).toBe("none");
      expect(element.getBoundingClientRect().toJSON()).toEqual(rest);
    }
  });

  it("opens the tooltip of a disabled button through its wrapper", async () => {
    render(
      <div className="p-12">
        <Button title="Not available yet" disabled>
          Deploy
        </Button>
      </div>
    );
    // The button takes no pointer events, so hover the wrapper the tooltip hangs off.
    await userEvent.hover(page.getByRole("button", {name: "Deploy"}).element().parentElement as HTMLElement);
    await expect.element(page.getByText("Not available yet")).toBeVisible();
  });

  it("has no WCAG 2.2 AA violations with the tooltip open", async () => {
    render(<TitledButtons />);
    await userEvent.hover(page.getByTestId("text"));
    await expect.element(page.getByText("Create a project")).toBeVisible();
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
