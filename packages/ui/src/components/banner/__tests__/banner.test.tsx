import {createRef} from "react";
import {describe, it, expect} from "vitest";
import {render, screen} from "@testing-library/react";
import {Banner, BannerDescription, BannerTitle, bannerVariants} from "../banner";

const getBanner = () => document.querySelector<HTMLElement>("[data-slot=banner]")!;

describe("Banner", () => {
  it("has no implicit role, so a static banner is not announced", () => {
    render(<Banner>Saved</Banner>);
    expect(getBanner()).not.toHaveAttribute("role");
  });

  it("takes a role from the consumer", () => {
    render(<Banner role="alert">Upload failed</Banner>);
    expect(screen.getByRole("alert")).toBe(getBanner());
  });

  it("takes the polite status role from the consumer", () => {
    render(<Banner role="status">Saved</Banner>);
    expect(screen.getByRole("status")).toBe(getBanner());
  });

  it("sets data-slot='banner' on the root", () => {
    render(
      <Banner>
        <BannerTitle>Heads up</BannerTitle>
      </Banner>
    );
    expect(getBanner()).toHaveAttribute("data-slot", "banner");
  });

  it("applies the default variant classes", () => {
    render(
      <Banner>
        <BannerTitle>Heads up</BannerTitle>
      </Banner>
    );
    const cls = getBanner().className;
    expect(cls).toContain("bg-rixl-glass");
    expect(cls).toContain("text-rixl-fg");
  });

  it("respects the destructive variant", () => {
    render(
      <Banner variant="destructive">
        <BannerTitle>Broken</BannerTitle>
      </Banner>
    );
    expect(getBanner().className).toContain("text-rixl-danger");
  });

  it("respects the success and warning variants", () => {
    const {rerender} = render(
      <Banner variant="success">
        <BannerTitle>Saved</BannerTitle>
      </Banner>
    );
    expect(getBanner()).toHaveClass("bg-rixl-glass", "[--rixl-status:var(--rixl-success)]");
    rerender(
      <Banner variant="warning">
        <BannerTitle>Caution</BannerTitle>
      </Banner>
    );
    expect(getBanner()).toHaveClass("bg-rixl-glass", "[--rixl-status:var(--rixl-warning)]");
  });

  it("forwards additional className without dropping base classes", () => {
    render(
      <Banner className="mt-4">
        <BannerTitle>Heads up</BannerTitle>
      </Banner>
    );
    const cls = getBanner().className;
    expect(cls).toContain("mt-4");
    expect(cls).toContain("rounded-lg");
  });

  it("renders BannerTitle with data-slot='banner-title' and base classes", () => {
    render(
      <Banner>
        <BannerTitle data-testid="t">Heads up</BannerTitle>
      </Banner>
    );
    const t = screen.getByTestId("t");
    expect(t).toHaveAttribute("data-slot", "banner-title");
    expect(t.className).toContain("font-semibold");
    expect(t.className).not.toContain("line-clamp");
  });

  it("renders BannerDescription with data-slot='banner-description' and base classes", () => {
    render(
      <Banner>
        <BannerTitle>Heads up</BannerTitle>
        <BannerDescription data-testid="d">Details go here.</BannerDescription>
      </Banner>
    );
    const d = screen.getByTestId("d");
    expect(d).toHaveAttribute("data-slot", "banner-description");
    expect(d.className).toContain("--rixl-fg-muted");
  });

  it("forwards className on BannerTitle and BannerDescription", () => {
    render(
      <Banner>
        <BannerTitle data-testid="t" className="text-lg">
          Heads up
        </BannerTitle>
        <BannerDescription data-testid="d" className="italic">
          Details go here.
        </BannerDescription>
      </Banner>
    );
    expect(screen.getByTestId("t").className).toContain("text-lg");
    expect(screen.getByTestId("d").className).toContain("italic");
  });

  it("exports a bannerVariants helper that returns a class string", () => {
    expect(typeof bannerVariants({variant: "destructive"})).toBe("string");
  });

  it("forwards a ref from each part to its element", () => {
    const bannerRef = createRef<HTMLDivElement>();
    const titleRef = createRef<HTMLDivElement>();
    const descriptionRef = createRef<HTMLDivElement>();
    render(
      <Banner ref={bannerRef}>
        <BannerTitle ref={titleRef}>Heads up</BannerTitle>
        <BannerDescription ref={descriptionRef}>Details go here.</BannerDescription>
      </Banner>
    );
    expect([bannerRef.current, titleRef.current, descriptionRef.current]).toEqual([
      getBanner(),
      document.querySelector("[data-slot=banner-title]"),
      document.querySelector("[data-slot=banner-description]"),
    ]);
  });

  it("names every part for devtools", () => {
    expect([Banner, BannerTitle, BannerDescription].map((part) => part.displayName)).toEqual([
      "Banner",
      "BannerTitle",
      "BannerDescription",
    ]);
  });
});
