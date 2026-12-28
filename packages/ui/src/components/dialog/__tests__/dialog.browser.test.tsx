import {describe, it, expect, afterEach} from "vitest";
import {cdp, page, userEvent} from "vitest/browser";
import {render, cleanup} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger} from "../dialog";

function TestDialog({defaultOpen = false}: {defaultOpen?: boolean} = {}) {
  return (
    <div>
      <Dialog defaultOpen={defaultOpen}>
        <DialogTrigger data-testid="trigger" render={<button type="button">Open Dialog</button>} />
        <DialogContent data-testid="content">
          <DialogHeader>
            <DialogTitle data-testid="title">Edit Profile</DialogTitle>
            <DialogDescription data-testid="description">Make changes to your profile here.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <input data-testid="input-name" placeholder="Name" />
          </div>
          <DialogFooter>
            <DialogClose data-testid="close-button" render={<button type="button">Cancel</button>} />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

describe("Dialog Browser Mode", () => {
  it.each([
    ["responsive", "ltr"],
    ["responsive", "rtl"],
    ["start", "ltr"],
    ["end", "rtl"],
    ["bottom", "ltr"],
    ["centered", "rtl"],
  ] as const)("keeps the %s close target inside the safe area in %s", async (placement, dir) => {
    const {innerWidth, innerHeight} = window;
    try {
      await page.viewport(375, 812);
      await cdp().send("Emulation.setSafeAreaInsetsOverride", {insets: {top: 59, left: 38, right: 42}});
      render(
        <Dialog defaultOpen>
          <DialogContent dir={dir} placement={placement} closeLabel="Close">
            <DialogTitle>Preferences</DialogTitle>
          </DialogContent>
        </Dialog>
      );
      const close = page.getByRole("button", {name: "Close"});
      await expect.element(close).toBeVisible();
      const panel = page.getByRole("dialog").element();
      await expect.poll(() => getComputedStyle(panel).opacity).toBe("1");
      const box = close.element().getBoundingClientRect();
      if (placement === "centered" || placement === "bottom") {
        expect(box.top - panel.getBoundingClientRect().top).toBeLessThan(16);
      }
      expect(box.top).toBeGreaterThanOrEqual(59);
      expect(page.getByRole("heading").element().getBoundingClientRect().top).toBeGreaterThanOrEqual(59);
      expect(box.left).toBeGreaterThanOrEqual(38);
      expect(box.right).toBeLessThanOrEqual(375 - 42);
    } finally {
      await cdp().send("Emulation.setSafeAreaInsetsOverride", {insets: {}});
      await page.viewport(innerWidth, innerHeight);
    }
  });

  it.each([
    ["start", "ltr", "left"],
    ["start", "rtl", "right"],
    ["end", "ltr", "right"],
    ["end", "rtl", "left"],
    ["bottom", "ltr", "bottom"],
    ["bottom", "rtl", "bottom"],
  ] as const)("places a %s panel in %s and restores focus after dismissal", async (placement, dir, side) => {
    render(
      <Dialog>
        <DialogTrigger>Open panel</DialogTrigger>
        <DialogContent dir={dir} placement={placement} closeLabel="Fermer">
          <DialogHeader>
            <DialogTitle>Preferences</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
    const trigger = page.getByRole("button", {name: "Open panel"});
    await trigger.click();
    const panel = page.getByRole("dialog");
    const close = page.getByRole("button", {name: "Fermer"});
    await expect.element(close).toBeVisible();
    const edge = () => {
      const box = panel.element().getBoundingClientRect();
      if (side === "bottom") return innerHeight - box.bottom;
      return side === "right" ? document.documentElement.clientWidth - box.right : box.left;
    };
    await expect.poll(() => Math.abs(edge())).toBeLessThan(1);
    expect(await axeViolations(panel.element())).toEqual([]);
    await close.click();
    await expect.element(trigger).toHaveFocus();
  });
  afterEach(() => {
    cleanup();
  });

  it("renders trigger in real browser DOM with correct accessibility attributes", async () => {
    render(<TestDialog />);

    const trigger = page.getByTestId("trigger");
    await expect.element(trigger).toBeVisible();
    await expect.element(trigger).toHaveAttribute("data-slot", "dialog-trigger");
    await expect.element(trigger).toHaveAttribute("aria-haspopup", "dialog");

    // Dialog content should not be visible when closed
    const content = page.getByTestId("content");
    await expect.element(content).not.toBeInTheDocument();
  });

  it("dims the page behind a modal without blurring it", async () => {
    render(<TestDialog defaultOpen />);
    await expect.element(page.getByRole("dialog")).toBeVisible();
    const overlay = document.querySelector("[data-slot=dialog-overlay]")!;
    expect(getComputedStyle(overlay).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(overlay).backdropFilter).toBe("none");
  });

  it("opens modal dialog on trigger click and manages accessibility tree", async () => {
    render(<TestDialog />);

    await userEvent.click(page.getByTestId("trigger"));

    const dialog = page.getByRole("dialog");
    await expect.element(dialog).toBeVisible();
    await expect.element(dialog).toHaveAttribute("data-slot", "dialog-content");

    // Accessibility labelling: aria-labelledby and aria-describedby
    const title = page.getByTestId("title");
    await expect.element(title).toBeVisible();
    await expect.element(title).toHaveTextContent("Edit Profile");

    const description = page.getByTestId("description");
    await expect.element(description).toBeVisible();
    await expect.element(description).toHaveTextContent("Make changes to your profile here.");
  });

  it("handles keyboard Escape key to close dialog and restores focus to trigger", async () => {
    render(<TestDialog />);

    const trigger = page.getByTestId("trigger");
    await userEvent.click(trigger);

    const dialog = page.getByRole("dialog");
    await expect.element(dialog).toBeVisible();

    // Press Escape to dismiss dialog
    await userEvent.keyboard("{Escape}");

    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });

  it("closes dialog when close button is clicked and returns focus", async () => {
    render(<TestDialog />);

    const trigger = page.getByTestId("trigger");
    await userEvent.click(trigger);

    const dialog = page.getByRole("dialog");
    await expect.element(dialog).toBeVisible();

    const closeBtn = page.getByTestId("close-button");
    await expect.element(closeBtn).toBeVisible();
    // The close control is a <button>, so the element is an HTMLElement.
    (closeBtn.element() as HTMLElement).click();

    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });

  it("supports keyboard tab navigation within the dialog focus trap", async () => {
    render(<TestDialog />);

    const trigger = page.getByTestId("trigger");
    await userEvent.click(trigger);

    const input = page.getByTestId("input-name");
    await expect.element(input).toBeVisible();

    // Type into input
    await userEvent.type(input, "Alex");
    await expect.element(input).toHaveValue("Alex");

    // Tab moves focus within the dialog
    await userEvent.tab();
    const closeBtn = page.getByTestId("close-button");
    await expect.element(closeBtn).toHaveFocus();
  });

  it("has no WCAG 2.2 AA violations when open", async () => {
    render(<TestDialog />);
    await userEvent.click(page.getByTestId("trigger"));
    await expect.element(page.getByTestId("content")).toBeVisible();

    expect(await axeViolations(document.body)).toEqual([]);
  });
});
