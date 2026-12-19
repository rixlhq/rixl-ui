import {describe, it, expect, vi} from "vitest";
import {act, render, screen} from "@testing-library/react";
import {Avatar, AvatarImage} from "../avatar";

describe("Avatar", () => {
  it("renders the root with data-slot='avatar'", () => {
    render(<Avatar data-testid="avatar" name="Max" />);
    expect(screen.getByTestId("avatar")).toHaveAttribute("data-slot", "avatar");
  });

  it("applies base classes to the root", () => {
    render(<Avatar data-testid="avatar" name="Max" />);
    const cls = screen.getByTestId("avatar").className;
    expect(cls).toContain("rounded-full");
    expect(cls).toContain("size-8");
    expect(cls).toContain("overflow-hidden");
  });

  it("forwards className on the root without dropping base classes", () => {
    render(<Avatar data-testid="avatar" name="Max" className="size-12" />);
    const cls = screen.getByTestId("avatar").className;
    expect(cls).toContain("size-12");
    expect(cls).toContain("rounded-full");
  });

  it("renders generated fold artwork when name is provided", () => {
    render(<Avatar data-testid="avatar" name="Max" />);
    const fb = screen.getByTestId("avatar").querySelector('[data-slot="avatar-fallback"]');
    const svg = fb?.querySelector("svg");
    expect(fb).toBeInTheDocument();
    expect(fb?.className).toContain("bg-rixl-surface-muted");
    expect(fb?.className).toContain("relative");
    expect(fb?.className).toContain("rounded-full");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg?.querySelectorAll("linearGradient")).toHaveLength(4);
    expect(svg?.querySelectorAll("path")).toHaveLength(3);
  });

  it("renders no fallback for a whitespace-only name or unnamed avatar", () => {
    render(
      <>
        <Avatar data-testid="blank" name="   " />
        <Avatar data-testid="empty" />
      </>
    );
    expect(screen.getByTestId("blank").querySelector('[data-slot="avatar-fallback"]')).not.toBeInTheDocument();
    expect(screen.getByTestId("empty").querySelector('[data-slot="avatar-fallback"]')).not.toBeInTheDocument();
  });

  it("shows generated folds from AvatarImage alt while loading or when the image fails", () => {
    let onerror: (() => void) | null = null;
    class FailingImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      referrerPolicy = "";
      crossOrigin: string | null = null;
      set src(_value: string) {
        onerror = () => this.onerror?.();
      }
    }
    vi.stubGlobal("Image", FailingImage);
    render(
      <Avatar data-testid="avatar">
        <AvatarImage src="/broken.png" alt="Elizabeth" />
      </Avatar>
    );
    const avatar = screen.getByTestId("avatar");
    expect(avatar.querySelector('[data-slot="avatar-fallback"] svg')).toBeInTheDocument();
    act(() => {
      onerror?.();
    });
    expect(avatar.querySelector('[data-slot="avatar-image"]')).not.toBeInTheDocument();
    expect(avatar.querySelector('[data-slot="avatar-fallback"] svg')).toBeInTheDocument();
  });

  it("finds AvatarImage alt inside a Fragment", () => {
    render(
      <>
        <Avatar data-testid="direct" name="Elizabeth" />
        <Avatar data-testid="fragment">
          <>
            <AvatarImage src="/broken.png" alt="Elizabeth" />
          </>
        </Avatar>
      </>
    );
    const stops = (id: string) => Array.from(screen.getByTestId(id).querySelectorAll("stop"), (el) => el.getAttribute("stop-color"));
    expect(stops("fragment")).toEqual(stops("direct"));
  });

  it("applies aspect-square, size-full, and object-cover to the image and hides the fallback once loaded", () => {
    let onload: (() => void) | null = null;
    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      referrerPolicy = "";
      crossOrigin: string | null = null;
      set src(_value: string) {
        onload = () => this.onload?.();
      }
    }
    vi.stubGlobal("Image", MockImage);
    render(
      <Avatar data-testid="avatar" name="Max">
        <AvatarImage data-testid="img" src="/me.png" alt="Max" />
      </Avatar>
    );
    act(() => {
      onload?.();
    });
    const img = screen.getByTestId("img");
    expect(img).toHaveAttribute("data-slot", "avatar-image");
    expect(img.className).toContain("aspect-square");
    expect(img.className).toContain("size-full");
    expect(img.className).toContain("object-cover");
    expect(screen.getByTestId("avatar").querySelector('[data-slot="avatar-fallback"]')).not.toBeInTheDocument();
  });

  it("renders Avatar name artwork over image alt when both are provided", () => {
    render(
      <>
        <Avatar data-testid="from-name" name="Max" />
        <Avatar data-testid="both" name="Max">
          <AvatarImage src="/broken.png" alt="Elizabeth" />
        </Avatar>
      </>
    );
    const stops = (id: string) => Array.from(screen.getByTestId(id).querySelectorAll("stop"), (el) => el.getAttribute("stop-color"));
    expect(stops("both")).toEqual(stops("from-name"));
  });

  it("produces matching artwork regardless of capitalization or unicode normalization", () => {
    render(
      <>
        <Avatar data-testid="a" name="  Renée  " />
        <Avatar data-testid="b" name={"RENE\u0301E"} />
      </>
    );
    const read = (id: string) => {
      const svg = screen.getByTestId(id).querySelector("svg")!;
      return {
        transform: svg.querySelector("g")?.getAttribute("transform"),
        paths: Array.from(svg.querySelectorAll("path"), (path) => path.getAttribute("d")),
        stops: Array.from(svg.querySelectorAll("stop"), (stop) => stop.getAttribute("stop-color")),
      };
    };
    expect(read("a")).toEqual(read("b"));
  });

  it("assigns distinct SVG gradient IDs across instances", () => {
    render(
      <>
        <Avatar data-testid="first" name="Max" />
        <Avatar data-testid="second" name="Max" />
      </>
    );
    const ids = (testId: string) => Array.from(screen.getByTestId(testId).querySelectorAll("linearGradient"), (el) => el.id);
    expect(new Set([...ids("first"), ...ids("second")]).size).toBe(8);
  });
});
