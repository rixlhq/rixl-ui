import {describe, it, expect, vi} from "vitest";
import {assert, constantFrom, integer, property, string} from "fast-check";
import {render, screen} from "@testing-library/react";
import {forwardRef, memo} from "react";
import {Button, buttonVariants} from "../button";

const PlusIcon = () => <svg data-testid="icon" />;
const RefPlusIcon = forwardRef<SVGSVGElement, {className?: string}>((props, ref) => <svg {...props} ref={ref} data-testid="icon" />);
RefPlusIcon.displayName = "RefPlusIcon";
const MemoPlusIcon = memo(PlusIcon);

describe("Button", () => {
  it("renders as a native <button>", () => {
    render(<Button>Save</Button>);
    const btn = screen.getByRole("button", {name: "Save"});
    expect(btn.tagName).toBe("BUTTON");
  });

  it("sets data-slot='button' for slot targeting", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("data-slot", "button");
  });

  it("applies primary glass by default", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-rixl-glass", "text-rixl-primary-fg");
  });

  it("keeps danger ink on destructive glass", () => {
    render(<Button variant="destructive">Delete</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-rixl-glass", "text-rixl-danger-fg");
  });

  it("applies the primary variant when asked for it by name", () => {
    render(<Button variant="primary">Save</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-rixl-glass", "text-rixl-primary-fg");
  });

  it("styles secondary-destructive as danger text on the secondary surface", () => {
    render(<Button variant="secondary-destructive">Remove</Button>);
    const cls = screen.getByRole("button").className;
    expect(cls).toContain("text-(color:--rixl-danger-label)");
    expect(cls).toContain("bg-rixl-glass");
    expect(cls).not.toContain("bg-rixl-danger");
  });

  it("respects the sm size", () => {
    render(<Button size="sm">Save</Button>);
    expect(screen.getByRole("button").className).toContain("h-8");
  });

  it("respects the lg size", () => {
    render(<Button size="lg">Save</Button>);
    expect(screen.getByRole("button").className).toContain("h-10");
  });

  it("defaults to the base size", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button").className).toContain("h-9");
  });

  it("respects the xs size", () => {
    render(<Button size="xs">Save</Button>);
    expect(screen.getByRole("button").className).toContain("h-7");
  });

  it("forwards additional className without dropping variant classes", () => {
    render(<Button className="w-full">Wide</Button>);
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("w-full");
    expect(btn.className).toContain("bg-rixl-glass");
  });

  it("lets a consumer radius replace the pill", () => {
    render(<Button className="rounded-md">Edit</Button>);
    const cls = screen.getByRole("button").className;
    expect(cls).toContain("rounded-md");
    expect(cls).not.toContain("rounded-full");
  });

  it("uses a pill for actions at every size", () => {
    for (const size of ["xs", "sm", "base", "lg"] as const) {
      const {unmount} = render(<Button size={size}>Save</Button>);
      expect(screen.getByRole("button")).toHaveClass("rounded-full");
      unmount();
    }
  });

  it("last-write-wins on conflicting Tailwind utilities via cn", () => {
    render(
      <Button size="base" className="h-14">
        Tall
      </Button>
    );
    const cls = screen.getByRole("button").className;
    expect(cls).toContain("h-14");
    expect(cls).not.toContain("h-9");
  });

  it("calls onClick when clicked", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    screen.getByRole("button").click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("does not fire onClick when disabled", () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        Save
      </Button>
    );
    screen.getByRole("button").click();
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders a spinner, sets aria-busy, and suppresses clicks when loading", () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} loading>
        Save
      </Button>
    );
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(btn).toHaveAttribute("data-loading", "true");
    expect(document.querySelector("[data-slot='button-spinner']")).not.toBeNull();
    btn.click();
    expect(onClick).not.toHaveBeenCalled();
  });

  describe("icon", () => {
    it("renders an icon component before the children", () => {
      render(<Button icon={PlusIcon}>Create</Button>);
      const btn = screen.getByRole("button", {name: "Create"});
      expect(btn.firstElementChild).toBe(screen.getByTestId("icon"));
      expect(btn.lastChild?.textContent).toBe("Create");
    });

    it("renders a forwardRef icon component", () => {
      render(<Button icon={RefPlusIcon}>Create</Button>);
      expect(screen.getByTestId("icon")).toBeInTheDocument();
    });

    it("renders a memo icon component", () => {
      render(<Button icon={MemoPlusIcon}>Create</Button>);
      expect(screen.getByTestId("icon")).toBeInTheDocument();
    });

    it("renders an icon element as given", () => {
      render(<Button icon={<svg data-testid="icon" className="custom" />}>Create</Button>);
      expect(screen.getByTestId("icon")).toHaveClass("custom");
    });

    it("renders text given as the icon", () => {
      render(<Button icon="★">Star</Button>);
      expect(screen.getByRole("button").textContent).toBe("★Star");
    });

    it("renders only the icon for an icon-only button", () => {
      render(<Button shape="square" icon={PlusIcon} aria-label="Add" />);
      expect(screen.getByRole("button", {name: "Add"}).querySelector("svg")).not.toBeNull();
    });

    it("renders nothing for a missing icon", () => {
      render(<Button icon={null}>Create</Button>);
      expect(screen.getByRole("button").querySelector("svg")).toBeNull();
    });

    it("swaps the icon for the spinner while loading", () => {
      render(
        <Button icon={PlusIcon} loading>
          Create
        </Button>
      );
      expect(screen.queryByTestId("icon")).toBeNull();
      expect(document.querySelectorAll("[data-slot='button-spinner']")).toHaveLength(1);
    });
  });

  it("renders as a non-button element via `render`", () => {
    render(
      <Button render={<a href="/somewhere" />} variant="ghost">
        Link
      </Button>
    );
    // Base UI keeps role="button" for a11y on the polymorphic element; the
    // underlying tag is what we care about here.
    const el = screen.getByText("Link");
    expect(el.tagName).toBe("A");
    expect(el).toHaveAttribute("href", "/somewhere");
  });

  describe("press feedback", () => {
    it("scales down on press using the shared token and prevents text selection or tap delay", () => {
      render(<Button>Save</Button>);
      const cls = screen.getByRole("button").className;
      expect(cls).toContain("active:scale-[var(--rixl-press-scale)]");
      expect(cls).toContain("select-none");
      expect(cls).toContain("touch-manipulation");
    });

    it("collapses the flat variant shadow on press", () => {
      render(<Button glass={false}>Save</Button>);
      const cls = screen.getByRole("button").className;
      expect(cls).toContain("shadow-xs");
      expect(cls).toContain("active:shadow-none");
    });

    it("uses the shallower scale on the lg size", () => {
      render(<Button size="lg">Save</Button>);
      expect(screen.getByRole("button").className).toContain("active:scale-[var(--rixl-press-scale-lg)]");
    });

    it("does not jump or lift on hover", () => {
      render(<Button>Save</Button>);
      const cls = screen.getByRole("button").className;
      expect(cls).not.toContain("hover:-translate-y");
      expect(cls).not.toContain("hover:shadow-sm");
    });

    it("drops the transform but keeps flat colour under reduced motion", () => {
      render(<Button glass={false}>Save</Button>);
      const cls = screen.getByRole("button").className;
      expect(cls).toContain("motion-reduce:active:scale-100");
      expect(cls).toContain("active:bg-rixl-primary-active");
    });

    // transition-all animates layout properties too, which makes a press feel
    // mushy and risks jank on width/height changes.
    it("transitions only the properties it animates", () => {
      render(<Button>Save</Button>);
      const cls = screen.getByRole("button").className;
      // Tailwind's scale-* utility sets the `scale` property, not `transform`;
      // naming transform here would leave the press untransitioned.
      expect(cls).toContain("transition-[scale,background-color,box-shadow,border-color,color]");
      expect(cls).not.toContain("transition-all");
    });
  });

  describe("shape", () => {
    it("is a rectangle with padding by default", () => {
      render(<Button>Save</Button>);
      const cls = screen.getByRole("button").className;
      expect(cls).toContain("px-4");
      expect(cls).not.toContain("size-9");
    });

    it("makes a square the size's height on both axes with no padding", () => {
      for (const [size, box] of [
        ["xs", "size-7"],
        ["sm", "size-8"],
        ["base", "size-9"],
        ["lg", "size-10"],
      ] as const) {
        const {unmount} = render(<Button shape="square" size={size} aria-label="Search" />);
        const cls = screen.getByRole("button").className;
        expect(cls).toContain(box);
        expect(cls).toContain("rounded-md");
        expect(cls).toContain("p-0");
        expect(cls).not.toMatch(/(?<![:\w-])px-\d/);
        unmount();
      }
    });

    it("squares the base size when no size is given", () => {
      render(<Button shape="square" aria-label="Search" />);
      expect(screen.getByRole("button").className).toContain("size-9");
    });

    it("rounds a circle fully instead of with the medium radius", () => {
      render(<Button shape="circle" aria-label="Add" />);
      const cls = screen.getByRole("button").className;
      expect(cls).toContain("rounded-full");
      expect(cls).toContain("size-9");
      expect(cls).not.toMatch(/(?<![:\w-])rounded-md(?![\w-])/);
    });

    it("lets a consumer size replace the square's box", () => {
      render(<Button shape="square" className="size-12" aria-label="Search" />);
      const cls = screen.getByRole("button").className;
      expect(cls).toContain("size-12");
      expect(cls).not.toContain("size-9");
    });

    it("keeps the icon at 14px on xs and 16px on larger sizes unless the icon sets its own size", () => {
      const {rerender} = render(<Button shape="square" size="xs" aria-label="Search" />);
      expect(screen.getByRole("button").className).toContain("[&_svg:not([class*='size-'])]:size-3.5");
      rerender(<Button shape="square" size="lg" aria-label="Search" />);
      expect(screen.getByRole("button").className).toContain("[&_svg:not([class*='size-'])]:size-4");
    });
  });

  it("does not restyle for the native color attribute", () => {
    render(<Button render={<button type="button" color="destructive" />}>Delete</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("color", "destructive");
    expect(screen.getByRole("button").className).not.toContain("bg-rixl-danger");
  });

  it("exports a buttonVariants helper that returns a class string", () => {
    expect(typeof buttonVariants({variant: "ghost", size: "lg"})).toBe("string");
  });
});

describe("[property] Button class resolution", () => {
  const variants = ["primary", "destructive", "outline", "secondary", "secondary-destructive", "ghost"] as const;
  const classOf = (element: React.ReactElement) => {
    const {getByRole, unmount} = render(element);
    const className = getByRole("button").className;
    unmount();
    return className;
  };

  it("a native color attribute never changes the classes", {timeout: 10000}, async () => {
    await assert(
      property(constantFrom(...variants), string(), (variant, color) => {
        const nativeProps = {type: "button", color} as const;
        expect(classOf(<Button variant={variant} {...nativeProps} />)).toBe(classOf(<Button variant={variant} />));
      }),
      {numRuns: 30}
    );
  });

  it("a square is always exactly one size-<n> box", {timeout: 10000}, async () => {
    await assert(
      property(constantFrom("xs", "sm", "base", "lg"), constantFrom("square", "circle"), (size, shape) => {
        const boxes = classOf(<Button size={size} shape={shape} aria-label="Go" />)
          .split(" ")
          .filter((token) => /^size-\d/.test(token));
        expect(boxes).toHaveLength(1);
      }),
      {numRuns: 30}
    );
  });

  it("a consumer height replaces the size's height", {timeout: 10000}, async () => {
    await assert(
      property(constantFrom("xs", "sm", "base", "lg"), integer({min: 1, max: 96}), (size, height) => {
        const heights = classOf(<Button size={size} className={`h-${height}`} />)
          .split(" ")
          .filter((token) => /^h-\d+$/.test(token));
        expect(heights).toEqual([`h-${height}`]);
      }),
      {numRuns: 30}
    );
  });
});
