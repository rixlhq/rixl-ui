import {afterEach, describe, expect, it} from "vitest";
import {userEvent} from "vitest/browser";
import {render, cleanup} from "@testing-library/react";
import {Banner, BannerDescription, BannerTitle} from "../../components/banner";
import {Badge} from "../../components/badge";
import {Toaster, toast} from "../../components/toaster";
import {contrastRatio, paintedBackground} from "../../../test/contrast";

const THEMES = ["light", "dark"] as const;
const WCAG_AA_TEXT = 4.5;
type Theme = (typeof THEMES)[number];

async function renderFeedback(theme: Theme, host = "bg-rixl-surface") {
  document.documentElement.classList.add(theme);
  const view = render(
    <div data-testid="backdrop" className={`${host} h-96 p-4`}>
      {(["destructive", "success", "warning"] as const).map((variant) => (
        <Banner key={variant} variant={variant} data-variant={variant}>
          <BannerTitle>Title</BannerTitle>
          <BannerDescription>Description</BannerDescription>
        </Banner>
      ))}
      <Badge variant="success">Live</Badge>
      <Badge variant="warning">Pending</Badge>
      <Badge variant="destructive">Failed</Badge>
      <Badge variant="success" glass={false}>
        Flat success
      </Badge>
      <Badge variant="warning" rim="static">
        Warning with rim
      </Badge>
      <Toaster closeButton duration={Infinity} />
    </div>
  );
  toast.success("Saved", {description: "Your changes are live."});
  toast.error("Failed", {description: "The file is too large."});
  toast.warning("Careful", {description: "Storage is almost full."});
  await expect.poll(() => document.querySelectorAll("[data-sonner-toast]").length).toBe(3);
  return view.getByTestId("backdrop");
}

const bannerFor = (backdrop: Element, variant: string) => backdrop.querySelector(`[data-slot=banner][data-variant=${variant}]`)!;
const toastFor = (type: string) => document.querySelector(`[data-sonner-toast][data-type=${type}]`)!;

// Skip the rim layers and sample each stop of the glass fill.
function glassStops(element: Element) {
  const gradient = getComputedStyle(element).backgroundImage.split("linear-gradient(").at(-1)!;
  return gradient.match(/color\(srgb [^)]+\)/g) ?? [];
}

function checkBadgeContrast(badge: Element, backdrop: Element) {
  const sample = document.createElement("div");
  backdrop.append(sample);
  const stops = glassStops(badge);
  for (const color of stops.length ? stops : [getComputedStyle(badge).backgroundColor]) {
    sample.style.backgroundColor = color;
    expect(contrastRatio(badge, sample, backdrop), badge.textContent ?? "").toBeGreaterThanOrEqual(WCAG_AA_TEXT);
  }
  sample.remove();
}

describe("feedback fills", () => {
  afterEach(() => {
    toast.dismiss();
    cleanup();
    document.documentElement.classList.remove("light", "dark");
  });

  for (const theme of THEMES) {
    describe(`in the ${theme} theme`, () => {
      it.each(["bg-rixl-surface", "bg-rixl-surface-muted"])("keeps Banner text at 4.5:1 across glass stops over %s", async (host) => {
        const backdrop = await renderFeedback(theme, host);
        const sample = document.createElement("div");
        backdrop.append(sample);
        const descriptions = new Set<string>();
        for (const variant of ["destructive", "success", "warning"]) {
          const banner = bannerFor(backdrop, variant);
          const style = getComputedStyle(banner);
          expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
          const stops = glassStops(banner);
          expect(stops.map((stop) => parseFloat(stop.split("/")[1]))).toEqual(theme === "light" ? [0.93, 0.09, 0.88] : [0.14, 0.07, 0.13]);
          const title = banner.querySelector("[data-slot=banner-title]")!;
          const description = banner.querySelector("[data-slot=banner-description]")!;
          descriptions.add(getComputedStyle(description).color);
          expect(getComputedStyle(title).color).not.toBe(getComputedStyle(description).color);
          for (const stop of stops) {
            sample.style.backgroundColor = stop;
            expect(contrastRatio(title, sample, backdrop), variant + " title " + stop).toBeGreaterThanOrEqual(WCAG_AA_TEXT);
            expect(contrastRatio(description, sample, backdrop), variant + " body " + stop).toBeGreaterThanOrEqual(WCAG_AA_TEXT);
          }
        }
        expect(descriptions.size).toBe(1);
      });

      it("keeps status colour and contrast when the host disables transparency", async () => {
        const backdrop = await renderFeedback(theme);
        backdrop.setAttribute("data-opaque", "");
        for (const badge of backdrop.querySelectorAll("[data-slot=badge]")) {
          expect(getComputedStyle(badge).backgroundImage).toBe("none");
          checkBadgeContrast(badge, backdrop);
        }
        for (const [variant, type] of [
          ["destructive", "error"],
          ["success", "success"],
          ["warning", "warning"],
        ]) {
          const banner = bannerFor(backdrop, variant);
          expect(getComputedStyle(banner).backgroundImage).toBe("none");
          expect(paintedBackground(banner, backdrop)).toEqual(paintedBackground(toastFor(type), backdrop));
          for (const text of banner.children) {
            expect(contrastRatio(text, banner, backdrop), variant).toBeGreaterThanOrEqual(WCAG_AA_TEXT);
          }
        }
      });

      it.each(["bg-rixl-surface", "bg-rixl-surface-muted"])("keeps Badge text at 4.5:1 over %s", async (host) => {
        const backdrop = await renderFeedback(theme, host);
        for (const badge of backdrop.querySelectorAll("[data-slot=badge]")) {
          checkBadgeContrast(badge, backdrop);
        }
      });

      it("keeps a linked Badge's text at 4.5:1 while hovered", async () => {
        document.documentElement.classList.add(theme);
        const {getByTestId, getByText} = render(
          <div data-testid="backdrop" className="bg-rixl-surface p-4">
            <Badge variant="success" className="transition-none" render={<a href="#live">Live</a>} />
            <Badge variant="warning" className="transition-none" render={<a href="#pending">Pending</a>} />
            <Badge variant="destructive" className="transition-none" render={<a href="#failed">Failed</a>} />
          </div>
        );
        const backdrop = getByTestId("backdrop");
        for (const label of ["Live", "Pending", "Failed"]) {
          const badge = getByText(label);
          await userEvent.hover(badge);
          checkBadgeContrast(badge, backdrop);
        }
      });

      it("keeps Toaster title and description at 4.5:1 on their fill", async () => {
        const backdrop = await renderFeedback(theme);
        for (const type of ["success", "error", "warning"]) {
          const element = toastFor(type);
          for (const part of ["data-title", "data-description"]) {
            const text = element.querySelector(`[${part}]`)!;
            expect(contrastRatio(text, element, backdrop), `${type} ${part}`).toBeGreaterThanOrEqual(WCAG_AA_TEXT);
          }
        }
      });

      it("uses light reflections or a dark status tint for success and warning badges", async () => {
        const backdrop = await renderFeedback(theme);
        const badges = backdrop.querySelectorAll("[data-slot=badge]");
        for (const [index, type] of ["success", "warning"].entries()) {
          if (theme === "light") {
            expect(glassStops(badges[index])).toEqual(glassStops(bannerFor(backdrop, type)));
            continue;
          }
          const fill = paintedBackground(badges[index], backdrop);
          const toastFill = paintedBackground(toastFor(type), backdrop);
          fill.forEach((channel, i) => expect(Math.abs(channel - toastFill[i])).toBeLessThanOrEqual(1));
        }
      });
    });
  }
});
