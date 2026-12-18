import {afterEach, expect, it, vi} from "vitest";
import {userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {Button} from "../../components/button";
import {Tabs, TabsList, TabsTrigger} from "../../components/tabs";

afterEach(cleanup);

it.each(["light", "dark"])("keeps the %s rim centered above and below the control on hover", async (theme) => {
  const click = vi.fn();
  const {getByTestId, getByRole} = render(
    <div className={theme}>
      <div data-testid="frame" className="rixl-clear h-32 w-64">
        <Button rim="sweep" onClick={click}>
          Play
        </Button>
      </div>
      <Tabs defaultValue="photos" rim="glow">
        <TabsList aria-label="Media">
          <TabsTrigger value="photos">Photos</TabsTrigger>
          <TabsTrigger value="clips">Clips</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
  const frame = getByTestId("frame");
  const play = getByRole("button");
  const indicator = document.querySelector("[data-slot=tabs-indicator]")!;
  const edge = getComputedStyle(frame, "::after").backgroundImage;
  expect(edge).toContain("at 50% 0%");
  expect(edge).toContain("at 50% 100%");
  await userEvent.hover(play);
  for (const control of [frame, play]) {
    const rim = getComputedStyle(control, "::after");
    expect(rim.backgroundImage).toBe(edge);
    expect(rim.transitionDuration).toBe("0s");
    expect(rim.pointerEvents).toBe("none");
  }
  const pill = getComputedStyle(indicator);
  expect(pill.backgroundImage).toContain(edge);
  expect(pill.backgroundClip).toBe("border-area, border-area, border-box");
  expect(pill.borderTopColor).toBe("rgba(0, 0, 0, 0)");
  await userEvent.click(play);
  expect(click).toHaveBeenCalledTimes(1);
  await userEvent.click(getByRole("tab", {name: "Clips"}));
  expect(getByRole("tablist").getAnimations()).toHaveLength(0);
  expect(pill.backgroundImage).toContain(edge);
});
