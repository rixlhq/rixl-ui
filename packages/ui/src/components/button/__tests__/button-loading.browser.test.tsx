import {afterEach, describe, expect, it, vi} from "vitest";
import {cdp} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {Button} from "../button";

afterEach(cleanup);

function PlainIcon() {
  return <svg aria-hidden="true" />;
}

function AddIcon() {
  return <svg aria-hidden="true" className="size-4" />;
}

describe.each(["no-preference", "reduce"])("motion preference %s", (value) => {
  it("loading preserves width, sibling position and name while blocking repeat activation", async () => {
    const media = cdp();
    await media.send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-motion", value}]});
    try {
      const onSave = vi.fn();
      for (const size of ["xs", "sm", "base", "lg"] as const) {
        for (const icon of [undefined, AddIcon, PlainIcon]) {
          const example = (loading: boolean) => (
            <div className="flex gap-2">
              <Button size={size} icon={icon} loading={loading} onClick={onSave}>
                Save changes
              </Button>
              <Button variant="outline">Cancel</Button>
            </div>
          );
          const {getByRole, rerender, unmount} = render(example(false));
          const button = getByRole("button", {name: "Save changes"});
          const cancel = getByRole("button", {name: "Cancel"});
          const geometry = () => [button.getBoundingClientRect().width, cancel.getBoundingClientRect().left];
          const before = geometry();
          rerender(example(true));
          expect(geometry(), size).toEqual(before);
          expect(button).toHaveAccessibleName("Save changes");
          expect(button).toHaveAttribute("aria-busy", "true");
          expect(button).toBeDisabled();
          const spinner = button.querySelector('[data-slot="button-spinner"]')!;
          expect(spinner).toBeVisible();
          expect(getComputedStyle(spinner).animationName).toBe(value === "reduce" ? "none" : "spin");
          button.click();
          expect(onSave).not.toHaveBeenCalled();
          if (size === "base") expect(await axeViolations(document.body)).toEqual([]);
          rerender(example(false));
          expect(button).toBeEnabled();
          expect(geometry()).toEqual(before);
          unmount();
        }
      }
    } finally {
      await media.send("Emulation.setEmulatedMedia", {features: []});
    }
  });
});

it.each([
  {
    name: "leading SVG",
    label: (
      <>
        <AddIcon />
        Save changes
      </>
    ),
  },
  {
    name: "trailing hint",
    label: (
      <>
        Save changes <span aria-hidden="true">→</span>
      </>
    ),
  },
])("preserves $name spacing while busy", ({label}) => {
  const {getByRole, rerender} = render(<Button>{label}</Button>);
  const button = getByRole("button", {name: "Save changes"});
  const before = button.getBoundingClientRect().width;
  rerender(<Button loading>{label}</Button>);
  expect(button.getBoundingClientRect().width).toBe(before);
  expect(button).toHaveAccessibleName("Save changes");
  expect(button.querySelector('[data-slot="button-spinner"]')).toBeVisible();
});
