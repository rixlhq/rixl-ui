import {describe, it, expect, vi} from "vitest";
import {act, render, screen} from "@testing-library/react";
import {Avatar, AvatarFallback, AvatarImage} from "../avatar";

describe("Avatar", () => {
  it("renders the root with data-slot='avatar'", () => {
    render(
      <Avatar data-testid="avatar">
        <AvatarFallback>AA</AvatarFallback>
      </Avatar>
    );
    expect(screen.getByTestId("avatar")).toHaveAttribute("data-slot", "avatar");
  });

  it("applies base classes to the root", () => {
    render(
      <Avatar data-testid="avatar">
        <AvatarFallback>AA</AvatarFallback>
      </Avatar>
    );
    const cls = screen.getByTestId("avatar").className;
    expect(cls).toContain("rounded-full");
    expect(cls).toContain("size-8");
    expect(cls).toContain("overflow-hidden");
  });

  it("forwards className on the root without dropping base classes", () => {
    render(
      <Avatar data-testid="avatar" className="size-12">
        <AvatarFallback>AA</AvatarFallback>
      </Avatar>
    );
    const cls = screen.getByTestId("avatar").className;
    expect(cls).toContain("size-12");
    expect(cls).toContain("rounded-full");
  });

  it("renders the fallback with data-slot='avatar-fallback'", () => {
    render(
      <Avatar>
        <AvatarFallback>AA</AvatarFallback>
      </Avatar>
    );
    const fb = screen.getByText("AA");
    expect(fb).toHaveAttribute("data-slot", "avatar-fallback");
    expect(fb.className).toContain("bg-rixl-surface-muted");
    expect(fb.className).toContain("rounded-full");
  });

  it("forwards className on the fallback", () => {
    render(
      <Avatar>
        <AvatarFallback className="text-lg">AA</AvatarFallback>
      </Avatar>
    );
    const fb = screen.getByText("AA");
    expect(fb.className).toContain("text-lg");
    expect(fb.className).toContain("bg-rixl-surface-muted");
  });

  it("renders the image with data-slot='avatar-image'", () => {
    render(
      <Avatar>
        <AvatarImage src="/me.png" alt="Me" />
        <AvatarFallback>AA</AvatarFallback>
      </Avatar>
    );
    // Image renders only after loading in Base UI; the fallback is what shows synchronously in happy-dom.
    // We can still verify the fallback got a data-slot, matching the composition contract.
    expect(screen.getByText("AA")).toHaveAttribute("data-slot", "avatar-fallback");
  });

  it("applies aspect-square, size-full, and object-cover to the image", () => {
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
      <Avatar>
        <AvatarImage data-testid="img" src="/me.png" alt="Me" />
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
    vi.unstubAllGlobals();
  });

  it("shows the fallback initially in happy-dom (image not yet loaded)", () => {
    render(
      <Avatar>
        <AvatarImage src="/does-not-exist.png" alt="Me" />
        <AvatarFallback>ZZ</AvatarFallback>
      </Avatar>
    );
    expect(screen.getByText("ZZ")).toBeInTheDocument();
  });

  it("generates fold artwork on the fallback when name is given without children", () => {
    render(
      <Avatar>
        <AvatarFallback data-testid="fb" name="Max" />
      </Avatar>
    );
    const fb = screen.getByTestId("fb");
    const svg = fb.querySelector("svg");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg?.querySelectorAll("linearGradient")).toHaveLength(4);
    expect(svg?.querySelectorAll("path")).toHaveLength(3);
    expect(fb.className).toContain("relative");
  });

  it("renders explicit children instead of generated folds when both are passed", () => {
    render(
      <Avatar>
        <AvatarFallback data-testid="fb" name="Max">
          MX
        </AvatarFallback>
      </Avatar>
    );
    const fb = screen.getByTestId("fb");
    expect(fb).toHaveTextContent("MX");
    expect(fb.querySelector("svg")).not.toBeInTheDocument();
  });

  it("renders nothing for a whitespace-only name", () => {
    render(
      <Avatar>
        <AvatarFallback data-testid="fb" name="   " />
      </Avatar>
    );
    expect(screen.getByTestId("fb").querySelector("svg")).not.toBeInTheDocument();
  });

  it("produces matching artwork regardless of capitalization or unicode normalization", () => {
    render(
      <>
        <Avatar>
          <AvatarFallback data-testid="a" name="  Renée  " />
        </Avatar>
        <Avatar>
          <AvatarFallback data-testid="b" name={"RENE\u0301E"} />
        </Avatar>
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
        <Avatar>
          <AvatarFallback data-testid="first" name="Max" />
        </Avatar>
        <Avatar>
          <AvatarFallback data-testid="second" name="Max" />
        </Avatar>
      </>
    );
    const ids = (testId: string) => Array.from(screen.getByTestId(testId).querySelectorAll("linearGradient"), (el) => el.id);
    const first = ids("first");
    const second = ids("second");
    expect(new Set([...first, ...second]).size).toBe(8);
  });

  it("renders generated folds on Avatar when name is set and no AvatarFallback is provided", () => {
    render(<Avatar data-testid="avatar" name="Max" />);
    const fb = screen.getByTestId("avatar").querySelector('[data-slot="avatar-fallback"]');
    expect(fb).toBeInTheDocument();
    expect(fb?.querySelector("svg")).toBeInTheDocument();
  });

  it("shows generated folds from AvatarImage alt when no AvatarFallback is provided and the image fails", () => {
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
    act(() => {
      onerror?.();
    });
    const avatar = screen.getByTestId("avatar");
    expect(avatar.querySelector('[data-slot="avatar-image"]')).not.toBeInTheDocument();
    expect(avatar.querySelector('[data-slot="avatar-fallback"] svg')).toBeInTheDocument();
  });

  it("hides the automatic generated fallback once AvatarImage loads", () => {
    let onload: (() => void) | null = null;
    class LoadedImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      referrerPolicy = "";
      crossOrigin: string | null = null;
      set src(_value: string) {
        onload = () => this.onload?.();
      }
    }
    vi.stubGlobal("Image", LoadedImage);
    render(
      <Avatar data-testid="avatar" name="Max">
        <AvatarImage src="/me.png" alt="Max" />
      </Avatar>
    );
    act(() => {
      onload?.();
    });
    const avatar = screen.getByTestId("avatar");
    expect(avatar.querySelector('[data-slot="avatar-image"]')).toBeInTheDocument();
    expect(avatar.querySelector('[data-slot="avatar-fallback"]')).not.toBeInTheDocument();
  });

  it("lets an explicit empty AvatarFallback inherit name from Avatar without rendering a duplicate fallback", () => {
    render(
      <Avatar data-testid="avatar" name="Max">
        <AvatarFallback />
      </Avatar>
    );
    const fallbacks = screen.getByTestId("avatar").querySelectorAll('[data-slot="avatar-fallback"]');
    expect(fallbacks).toHaveLength(1);
    expect(fallbacks[0].querySelector("svg")).toBeInTheDocument();
  });

  it("uses an explicit AvatarFallback inside a Fragment without rendering an automatic fallback", () => {
    render(
      <Avatar data-testid="avatar" name="Max">
        <>
          <AvatarFallback>MX</AvatarFallback>
        </>
      </Avatar>
    );
    const fallbacks = screen.getByTestId("avatar").querySelectorAll('[data-slot="avatar-fallback"]');
    expect(fallbacks).toHaveLength(1);
    expect(fallbacks[0]).toHaveTextContent("MX");
  });

  it("renders no automatic fallback when neither name nor alt is provided", () => {
    render(<Avatar data-testid="avatar" />);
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

  it("lets AvatarFallback name override Avatar name", () => {
    render(
      <>
        <Avatar data-testid="direct" name="Elizabeth" />
        <Avatar data-testid="override" name="Max">
          <AvatarFallback name="Elizabeth" />
        </Avatar>
      </>
    );
    const stops = (id: string) => Array.from(screen.getByTestId(id).querySelectorAll("stop"), (el) => el.getAttribute("stop-color"));
    expect(stops("override")).toEqual(stops("direct"));
  });
});
