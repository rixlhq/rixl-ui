import {afterEach, describe, expect, it} from "vitest";
import {userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {contrastRatio} from "../../../../test/contrast";
import {Button} from "../button";

afterEach(cleanup);

describe.each(["light", "dark"])("%s secondary destructive Button", (theme) => {
  it.each([false, true])("keeps 4.5:1 contrast on opaque surfaces at rest, hover and hold with glass=%s", async (glass) => {
    const {getByRole} = render(
      <main className={theme}>
        <div data-opaque="" className="bg-rixl-bg p-4">
          <Button variant="secondary-destructive" glass={glass}>
            Remove
          </Button>
        </div>
      </main>
    );
    const button = getByRole("button");
    const host = button.parentElement!;
    async function settledRatio() {
      await Promise.all(button.getAnimations().map((animation) => animation.finished));
      return contrastRatio(button, button, host);
    }
    await userEvent.hover(host, {position: {x: 1, y: 1}});
    const rest = await settledRatio();
    await userEvent.hover(button);
    expect(button.matches(":hover")).toBe(true);
    const hover = await settledRatio();
    button.focus();
    await userEvent.keyboard("[Space>]");
    try {
      expect(button.matches(":active")).toBe(true);
      const hold = await settledRatio();
      expect(Math.min(rest, hover, hold), JSON.stringify({rest, hover, hold})).toBeGreaterThanOrEqual(4.5);
    } finally {
      await userEvent.keyboard("[/Space]");
    }
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
