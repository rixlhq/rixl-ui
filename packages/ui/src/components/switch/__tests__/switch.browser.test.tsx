import {describe, it, expect, afterEach} from "vitest";
import {render, cleanup} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {Switch} from "../switch";

function thumbAndTrack(container: HTMLElement) {
  const track = container.querySelector<HTMLElement>("[data-slot='switch']")!.getBoundingClientRect();
  const thumb = container.querySelector<HTMLElement>("[data-slot='switch-thumb']")!.getBoundingClientRect();
  return {track, thumb};
}

describe("Switch Browser Mode", () => {
  afterEach(() => {
    cleanup();
  });

  it.each(["dark", "light"])("separates the thumb from the off track in %s mode", (theme) => {
    const {getByRole, getByTestId} = render(
      <div className={theme}>
        <Switch aria-label="Alerts" />
        <span data-testid="reference" className={theme === "dark" ? "text-rixl-fg-subtle bg-rixl-bg" : "text-rixl-fg-muted"} />
      </div>
    );
    const reference = getComputedStyle(getByTestId("reference"));
    const track = getByRole("switch");
    const thumb = track.querySelector('[data-slot="switch-thumb"]')!;
    expect(getComputedStyle(track).backgroundColor).toBe(reference.color);
    expect(getComputedStyle(thumb).backgroundColor).toBe(reference.backgroundColor);
    expect(getComputedStyle(thumb).backgroundImage).toContain("linear-gradient");
    track.setAttribute("data-opaque", "");
    expect(getComputedStyle(thumb).backgroundImage).toBe("none");
    expect(getComputedStyle(thumb).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  });

  it.each(["ltr", "rtl"] as const)("insets the thumb evenly at both ends in %s", (dir) => {
    for (const checked of [false, true]) {
      const {container, unmount} = render(
        <div dir={dir}>
          <Switch defaultChecked={checked} aria-label="Notifications" />
        </div>
      );
      const {track, thumb} = thumbAndTrack(container);
      const right = checked === (dir === "ltr");
      expect(thumb.top - track.top).toBeCloseTo(2);
      expect(track.bottom - thumb.bottom).toBeCloseTo(2);
      expect(right ? track.right - thumb.right : thumb.left - track.left).toBeCloseTo(2);
      unmount();
    }
  });

  it("has no WCAG 2.2 AA violations", async () => {
    render(<Switch aria-label="Notifications" />);

    expect(await axeViolations(document.body)).toEqual([]);
  });
});
