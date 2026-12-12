import {describe, expect, it} from "vitest";
import {controlSizes, controlSurface, inputAreaVariants, inputVariants} from "../input-variants";

const classSet = (classes: string) => new Set(classes.split(/\s+/).filter(Boolean));

describe("controlSurface", () => {
  it("carries the border, hover, focus, disabled and invalid states", () => {
    const surface = classSet(controlSurface);
    for (const cls of [
      "border-rixl-control-border",
      "hover:border-rixl-fg-muted",
      "focus-visible:outline-rixl-focus-ring",
      "focus-visible:outline-2",
      "disabled:opacity-50",
      "aria-invalid:border-rixl-danger",
      "aria-invalid:hover:border-rixl-danger",
    ]) {
      expect(surface, cls).toContain(cls);
    }
  });

  it("has no read-only look, since :read-only matches every non-editable element such as a button", () => {
    expect(controlSurface).not.toContain("read-only:");
  });
});

describe("controlSizes", () => {
  it("steps the height xs, sm, base, lg", () => {
    expect(Object.keys(controlSizes)).toEqual(["xs", "sm", "base", "lg"]);
    expect(Object.values(controlSizes).map((size) => /(?<![:\w-])h-\d+\b/.exec(size)?.[0])).toEqual(["h-7", "h-8", "h-9", "h-10"]);
  });
});

describe("text field variants", () => {
  it("keep the read-only look that the shared surface leaves out", () => {
    for (const variants of [inputVariants(), inputAreaVariants()]) {
      const classes = classSet(variants);
      expect(classes).toContain("read-only:bg-rixl-surface-muted");
      expect(classes).toContain("read-only:cursor-default");
      expect(classes).toContain("read-only:hover:border-rixl-control-border");
    }
  });

  it("limits field transitions to the border and honours reduced motion", () => {
    for (const variants of [inputVariants(), inputAreaVariants()]) {
      const classes = classSet(variants);
      expect(classes).toContain("transition-[border-color]");
      expect(classes).toContain("motion-reduce:transition-none");
    }
  });
});
