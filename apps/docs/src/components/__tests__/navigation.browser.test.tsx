import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {afterEach, beforeEach, describe, expect, it} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import axe from "axe-core";
import {RouterProvider} from "@tanstack/react-router";
import {loadDocsRouter} from "../../__tests__/render-docs";
import {showcases} from "../../showcases/registry";
import "../../styles.css";

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
async function mount(url: string) {
  window.history.replaceState(null, "", url);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  const router = await loadDocsRouter();
  flushSync(() => root.render(<RouterProvider router={router} />));
}
beforeEach(() => mount("/button"));
afterEach(() => {
  flushSync(() => root.unmount());
  container.remove();
  document.documentElement.removeAttribute("dir");
  window.history.replaceState(null, "", "/");
  localStorage.removeItem("rixl-ui-playground-direction");
  localStorage.removeItem("rixl-ui-playground-theme");
  localStorage.removeItem("rixl-ui-playground-motion");
  localStorage.removeItem("rixl-ui-playground-angle");
});

describe("showcase navigation", () => {
  it("highlights adjacent component labels without underlining the links", async () => {
    const links = page.getByRole("navigation", {name: "Adjacent components"}).getByRole("link");
    await expect.element(links.first()).toBeInTheDocument();
    for (const link of links.elements()) {
      await page.elementLocator(link).hover();
      expect(getComputedStyle(link).textDecorationLine).toBe("none");
      expect(getComputedStyle(link.querySelector("span")!).color).toBe(getComputedStyle(link).color);
    }
  });

  it("includes the Loading switch inside its touch label", async () => {
    const toggle = page.getByRole("switch", {name: "Loading", exact: true});
    await expect.element(toggle).toBeVisible();
    const label = toggle.element().closest("label");
    expect(label?.textContent).toContain("Loading");
    await userEvent.click(label!);
    await expect.element(toggle).not.toBeChecked();
  });
  it.each(["Colors", "Glass", "Typography"])("opens %s from the sidebar and fits a phone", async (name) => {
    await page.viewport(1280, 900);
    await page.getByRole("link", {name, exact: true}).click();
    await expect.element(page.getByRole("heading", {name, level: 1})).toHaveFocus();
    await page.viewport(320, 740);
    await expect.poll(() => document.querySelector("[data-slot=sidebar-container]")).toBeNull();
    const main = document.querySelector("main#docs-main")!;
    expect(main.scrollWidth).toBeLessThanOrEqual(main.clientWidth);
    expect(await axeViolations(main)).toEqual([]);
    await page.getByRole("tab", {name: "Dark theme"}).click();
    await page.getByRole("button", {name: "RTL layout"}).click();
    await expect.poll(() => document.documentElement.dir).toBe("rtl");
    expect(main.scrollWidth).toBeLessThanOrEqual(main.clientWidth);
    expect(await axeViolations(main)).toEqual([]);
  });

  it("replaces every specimen with the typed sample and restores defaults when cleared", async () => {
    await page.viewport(1280, 900);
    await page.getByRole("link", {name: "Typography", exact: true}).click();
    const sample = page.getByRole("textbox", {name: "Sample text"});
    await sample.fill("Morning light");
    expect(document.querySelectorAll("dd")).toHaveLength(5);
    for (const item of document.querySelectorAll("dd")) expect(item.textContent).toBe("Morning light");
    await sample.fill("");
    await expect.element(page.getByText("In motion", {exact: true})).toBeVisible();
  });

  it("switches the Flare artwork and the scoped neutral tokens together", async () => {
    await page.viewport(1280, 900);
    await page.getByRole("link", {name: "Colors", exact: true}).click();
    await page.getByRole("tab", {name: "Dark", exact: true}).click();
    const art = page.getByRole("img", {name: "Flare on black"});
    await expect.element(art).toBeVisible();
    expect(art.element().closest(".dark")).not.toBeNull();
  });

  it.each(["Button", "Badge", "Tabs"])("shows the %s rim API in a live example", async (name) => {
    await page.viewport(1280, 900);
    if (name !== "Button") await page.getByRole("link", {name, exact: true}).click();
    const sample = page.getByRole("region", {name: "Glass rim", exact: true});
    await expect.element(sample).toBeVisible();
    expect(sample.element().querySelector('[data-rim="glow"] .rixl-cw')).not.toBeNull();
    expect(await axeViolations(sample.element())).toEqual([]);
  });

  it("shows one glass treatment on all media controls without a material picker", async () => {
    await page.viewport(1280, 900);
    await page.getByRole("link", {name: "Glass", exact: true}).click();
    const play = page.getByRole("button", {name: "Play reel"}).element();
    expect(play.closest(".rixl-clear")).not.toBeNull();
    const check = page.getByRole("button", {name: "Swell"}).element().querySelector(".rixl-glass")!;
    const time = page.getByText("00:18", {exact: true}).element();
    const reset = page.getByRole("button", {name: "Reset cover"}).element();
    for (const item of [play, check, time, reset]) {
      expect(getComputedStyle(item).backgroundImage).toContain("linear-gradient");
      expect(getComputedStyle(item).backdropFilter).toBe(getComputedStyle(reset).backdropFilter);
    }
    for (const surface of [play.closest(".rixl-clear")!, play, check, time, reset]) {
      expect(surface.getAttribute("data-rim")).toBe("glow");
      expect(surface.querySelectorAll(":scope > :is(.rixl-cw, .rixl-ccw)")).toHaveLength(2);
    }
    await page.getByRole("button", {name: "Reset cover"}).hover();
    expect(getComputedStyle(reset).animationName).toBe("rixl-forward, rixl-reverse");
    expect(getComputedStyle(play).animationName).toBe("none");
    expect(page.getByRole("tablist", {name: "Surface"}).elements()).toHaveLength(0);
    expect(page.getByRole("switch", {name: "Contrast"}).elements()).toHaveLength(0);
    expect(document.querySelector("video")).toBeNull();
  });

  it("applies the navbar rim settings across routes and portalled controls", async () => {
    await page.viewport(1280, 900);
    await page.getByRole("tab", {name: "Vertical"}).click();
    await page.getByRole("tab", {name: "Static"}).click();
    const sample = page.getByRole("region", {name: "Glass rim"});
    expect(sample.element().querySelector('[data-rim="glow"],[data-rim="sweep"]')).toBeNull();
    await page.getByRole("link", {name: "Glass", exact: true}).click();
    const play = page.getByRole("button", {name: "Play reel"});
    await expect.element(play).toBeVisible();
    expect(play.element().querySelector(".rixl-cw")).toBeNull();
    await page.getByRole("tab", {name: "Page-wide"}).click();
    await page.getByRole("button", {name: "Search components"}).click();
    const field = page.getByRole("textbox", {name: "Search components"});
    const group = field.element().closest('[data-slot="input-group"]')!;
    const resting = getComputedStyle(group).backgroundImage;
    await field.hover({position: {x: 10, y: 10}});
    expect(getComputedStyle(group).getPropertyValue("--rixl-direction")).toBe("180deg");
    await expect.poll(() => getComputedStyle(group).backgroundImage).not.toBe(resting);
    await page.getByRole("navigation", {name: "Component results"}).getByRole("link", {name: "Button", exact: true}).click();
    await expect.element(page.getByRole("heading", {name: "Button", exact: true})).toBeVisible();
    await expect.element(page.getByRole("tab", {name: "Page-wide"})).toHaveAttribute("aria-selected", "true");
    await expect.element(page.getByRole("tab", {name: "Vertical"})).toHaveAttribute("aria-selected", "true");
  });

  it.each(["Light", "Dark"])("steers only nearby %s rims in Page-wide", async (theme) => {
    await page.viewport(1280, 900);
    await page.getByRole("link", {name: "Glass", exact: true}).click();
    await page.getByRole("tab", {name: theme + " theme"}).click();
    const field = page.getByRole("textbox", {name: "Workspace"});
    const email = page.getByRole("textbox", {name: "Email"}).element();
    const copy = document.querySelector('[data-slot="copy-block"]')!;
    const search = page.getByRole("button", {name: "Search components"});
    const distant = getComputedStyle(search.element(), "::after");
    const resting = distant.backgroundImage;
    const edge = getComputedStyle(copy, "::after");
    const input = getComputedStyle(field.element());
    const original = [input.backgroundImage, edge.backgroundImage];
    const withoutAngle = (image: string) => image.replace(/^linear-gradient\([\d.]+deg, /, "linear-gradient(");
    const thickness = edge.padding;
    await Promise.all(email.getAnimations().map((animation) => animation.finished));
    const invalid = getComputedStyle(email).borderColor;
    await page.getByRole("tab", {name: "Page-wide"}).click();
    await field.hover({position: {x: 24, y: 10}});
    await expect.poll(() => input.backgroundImage).not.toBe(original[0]);
    await expect.poll(() => distant.backgroundImage).toBe(resting);
    expect(edge.backgroundImage).toBe(original[1]);
    expect([input.backgroundImage, edge.backgroundImage].map(withoutAngle)).toEqual(original.map(withoutAngle));
    expect(edge.padding).toBe(thickness);
    expect(getComputedStyle(email).borderColor).toBe(invalid);
    await search.hover({position: {x: 8, y: 12}});
    await expect.poll(() => distant.backgroundImage).not.toBe(resting);
    await expect.poll(() => input.backgroundImage).toBe(original[0]);
    await page.getByRole("tab", {name: "Static"}).click();
    expect([input.backgroundImage, edge.backgroundImage]).toEqual(original);
  });

  it("compares rim positions on the live controls and media without losing edits", async () => {
    await page.viewport(1280, 900);
    await page.getByRole("link", {name: "Glass", exact: true}).click();
    const field = page.getByRole("textbox", {name: "Workspace"});
    await field.fill("Second studio");
    const play = page.getByRole("button", {name: "Play reel"}).element();
    await page.getByRole("tab", {name: "Vertical"}).click();
    const edge = getComputedStyle(play, "::after");
    const vertical = edge.backgroundImage;
    expect(vertical).toContain("radial-gradient");
    expect(getComputedStyle(field.element()).backgroundClip).toBe("border-area, border-area, border-box");
    expect(getComputedStyle(field.element()).backgroundImage.startsWith(vertical)).toBe(true);
    await page.getByRole("tab", {name: "Diagonal"}).click();
    expect(edge.backgroundImage).not.toBe(vertical);
    expect(getComputedStyle(field.element()).backgroundImage.startsWith(edge.backgroundImage)).toBe(true);
    await page.getByRole("tab", {name: "Static", exact: true}).click();
    expect(play.querySelector(".rixl-cw")).toBeNull();
    await page.getByRole("tab", {name: "Glow", exact: true}).click();
    expect(play.querySelector(".rixl-cw")).not.toBeNull();
    await expect.element(field).toHaveValue("Second studio");
  });

  it("selects a Clear frame and loads the reel only on request", async () => {
    await page.viewport(1280, 900);
    await page.getByRole("link", {name: "Glass", exact: true}).click();
    const night = page.getByRole("button", {name: "Night", exact: true});
    await night.click();
    await expect.element(night).toHaveAttribute("aria-pressed", "true");
    expect(night.element().classList.contains("rixl-clear")).toBe(true);
    const play = page.getByRole("button", {name: "Play reel"});
    expect(document.querySelector("video")).toBeNull();
    await play.click({position: {x: 14, y: 21}});
    await expect.poll(() => document.querySelector("video")?.getAttribute("src")).toBe("/return/glass-reel.mp4");
    await expect.poll(() => document.activeElement?.tagName).toBe("VIDEO");
    await expect.poll(() => document.querySelector("video")?.currentTime).toBeGreaterThan(0);
    await page.getByRole("button", {name: "Reset cover"}).click();
    expect(document.querySelector("video")).toBeNull();
    await expect.element(page.getByRole("button", {name: "Swell"})).toHaveAttribute("aria-pressed", "true");
  });

  it("keeps overview tiles square without overflowing previews", async () => {
    flushSync(() => {
      window.history.pushState(null, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    await expect.element(page.getByRole("heading", {name: "Components", exact: true})).toBeVisible();
    const guides = page.getByRole("navigation", {name: "Design guides"});
    await expect.element(guides).toBeVisible();
    for (const name of ["Colors", "Glass", "Typography"]) {
      await expect.element(guides.getByRole("link", {name})).toHaveAttribute("href", `/${name.toLowerCase()}`);
    }
    for (const width of [1440, 768, 390]) {
      await page.viewport(width, 900);
      const cells = [...document.querySelectorAll<HTMLElement>(".docs-demo-cell")];
      expect(cells).toHaveLength(showcases.length);
      for (const cell of cells) {
        const bounds = cell.getBoundingClientRect();
        expect(Math.abs(bounds.width - bounds.height), `${width}px: ${cell.querySelector("a")?.textContent}`).toBeLessThanOrEqual(1);
        const content = cell.querySelector<HTMLElement>(".docs-demo-content")!.getBoundingClientRect();
        expect(Math.abs(content.y + content.height / 2 - bounds.y - bounds.height / 2), "preview center").toBeLessThanOrEqual(1);
        const preview = cell.querySelector<HTMLElement>(".docs-demo-preview")!;
        expect(preview.scrollWidth).toBeLessThanOrEqual(preview.clientWidth);
        expect(preview.scrollHeight).toBeLessThanOrEqual(preview.clientHeight);
      }
    }
  });
  it("moves focus to the component heading after sidebar navigation", async () => {
    await page.viewport(1440, 900);
    await page.getByRole("link", {name: "Checkbox", exact: true}).click();
    await expect.element(page.getByRole("heading", {name: "Checkbox", exact: true})).toHaveFocus();
    await page.getByRole("link", {name: "Overview", exact: true}).click();
    await expect.element(page.getByRole("heading", {name: "Components", exact: true})).toHaveFocus();
  });
  it("focuses the new page after the mobile sidebar closes", async () => {
    await page.viewport(390, 900);
    await page.getByRole("button", {name: "Toggle sidebar", exact: true}).click();
    await page.getByRole("link", {name: "Checkbox", exact: true}).click();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
    await expect.element(page.getByRole("heading", {name: "Checkbox", exact: true})).toHaveFocus();
  });
  it("searches without replacing the current demo and restores focus on Escape", async () => {
    const trigger = page.getByRole("button", {name: "Search components", exact: true});
    await trigger.click();
    const input = page.getByRole("textbox", {name: "Search components", exact: true});
    await expect.element(input).toHaveFocus();
    await userEvent.type(input, "switch");
    await expect.element(page.getByRole("heading", {name: "Button", exact: true})).toBeVisible();
    const popup = page.getByRole("dialog", {name: "Component search"});
    await expect.element(popup.getByRole("link", {name: "Switch", exact: true})).toBeVisible();
    expect(await axeViolations(popup.element())).toEqual([]);
    await userEvent.keyboard("{Escape}");
    await expect.element(trigger).toHaveFocus();
    await expect.element(popup).not.toBeInTheDocument();
  });
  it("keeps Search glass across header sizes and highlights RTL when selected", async () => {
    const trigger = page.getByRole("button", {name: "Search components", exact: true});
    for (const width of [1441, 1440, 320]) {
      await page.viewport(width, 900);
      await expect.element(trigger).toBeVisible();
      const search = trigger.element();
      const style = getComputedStyle(search);
      expect(style.backgroundImage).toContain("linear-gradient");
      expect(style.backdropFilter).toContain("blur");
      const box = search.getBoundingClientRect();
      if (width === 1441) expect(box.width).toBeGreaterThan(box.height);
      else expect(box.width).toBe(box.height);
    }
    await expect.poll(() => document.querySelector("[data-slot=sidebar-container]")).toBeNull();
    const header = document.querySelector(".docs-header")!;
    expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth);
    for (const list of header.querySelectorAll('[role="tablist"]')) {
      await expect.poll(() => list.scrollWidth - list.clientWidth).toBe(0);
    }
    const sidebar = header.querySelector("[data-slot=sidebar-trigger]")!;
    expect(getComputedStyle(sidebar).backgroundImage).toBe("none");
    const rtl = page.getByRole("button", {name: "RTL layout"});
    expect(getComputedStyle(rtl.element()).backgroundImage).toBe("none");
    await rtl.click();
    await expect.element(rtl).toHaveAttribute("aria-pressed", "true");
    expect(getComputedStyle(rtl.element()).backgroundImage).toContain("linear-gradient");
  });
  it("names the search trigger from its visible text", async () => {
    await page.viewport(1441, 900);
    const trigger = page.getByRole("button", {name: "Search components", exact: true});
    // The rule is experimental, so the WCAG tag set skips it unless it is turned on by id.
    const {violations} = await axe.run(trigger.element(), {
      rules: {"label-content-name-mismatch": {enabled: true}},
      runOnly: ["label-content-name-mismatch"],
    });
    expect(violations.map((violation) => violation.id)).toEqual([]);
  });
  it("navigates to the result with the keyboard", async () => {
    await userEvent.keyboard("{Control>}k{/Control}");
    const input = page.getByRole("textbox", {name: "Search components", exact: true});
    await userEvent.type(input, "  switch  ");
    await userEvent.keyboard("{Enter}");
    await expect.element(page.getByRole("heading", {name: "Switch", exact: true})).toBeVisible();
    await expect.element(page.getByRole("dialog", {name: "Component search"})).not.toBeInTheDocument();
    await expect.element(page.getByRole("heading", {name: "Switch", exact: true})).toHaveFocus();
    await userEvent.keyboard("{Control>}k{/Control}");
    await expect.element(input).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect.element(page.getByRole("button", {name: "Search components", exact: true})).toHaveFocus();
  });
  it("shows an empty result without changing the page and dismisses on outside press", async () => {
    await page.getByRole("button", {name: "Search components", exact: true}).click();
    await userEvent.type(page.getByRole("textbox", {name: "Search components", exact: true}), "not-a-component");
    await expect.element(page.getByRole("status")).toHaveTextContent("No components found. Try a shorter search.");
    await page.getByRole("heading", {name: "Variants", exact: true}).click();
    await expect.element(page.getByRole("dialog", {name: "Component search"})).not.toBeInTheDocument();
    await expect.element(page.getByRole("heading", {name: "Button", exact: true})).toBeVisible();
  });
  it("mirrors the whole page when the direction toggle is set to RTL", async () => {
    await page.viewport(1440, 900);
    const toggle = page.getByRole("button", {name: "RTL layout", exact: true});
    await expect.element(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await expect.element(toggle).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.dir).toBe("rtl");
    const sidebar = document.querySelector("[data-slot='sidebar-container']")!.getBoundingClientRect();
    expect(Math.round(sidebar.right)).toBe(window.innerWidth);
    // axe on the whole page takes over 10 s.
    expect(await axeViolations(toggle.element())).toEqual([]);
    expect(await axeViolations(document.querySelector("[data-slot='sidebar-container']")!)).toEqual([]);
    await toggle.click();
    expect(document.documentElement.dir).toBe("ltr");
  });
  it("keeps the header inside a phone viewport with the direction toggle", async () => {
    await page.viewport(390, 900);
    await expect.element(page.getByRole("button", {name: "RTL layout", exact: true})).toBeVisible();
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  });
  it("jumps to an example from the compact selector", async () => {
    await page.viewport(768, 900);
    // The preceding phone layout has no sidebar. Wait for it to take its desktop space before aiming the click.
    await expect.element(page.getByRole("link", {name: "Patterns", exact: true})).toBeVisible();
    const selector = page.getByRole("combobox", {name: "Jump to example"});
    await selector.click();
    const popup = page.getByRole("listbox");
    await expect.element(popup).toBeVisible();
    expect(await axeViolations(popup.element())).toEqual([]);
    await page.getByRole("option", {name: "Sizes", exact: true}).click();
    await expect.element(page.getByRole("heading", {name: "Sizes", exact: true})).toBeInViewport();
    await expect.poll(() => page.getByRole("region", {name: "Sizes", exact: true}).element().contains(document.activeElement)).toBe(true);
  });
  it("redirects an old hash link opened on a page that is already loaded", async () => {
    window.location.hash = "#/switch";
    await expect.element(page.getByRole("heading", {name: "Switch", exact: true})).toBeVisible();
    expect(window.location.pathname).toBe("/switch");
    expect(window.location.hash).toBe("");
  });
  it("shows a noindex 404 page for an unknown path", async () => {
    window.history.pushState(null, "", "/nope");
    window.dispatchEvent(new PopStateEvent("popstate"));
    await expect.element(page.getByRole("heading", {name: "Page not found", exact: true})).toBeVisible();
    await expect.poll(() => document.title).toBe("Page not found · Rixl UI");
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
    expect(document.querySelector("[aria-current='page']")).toBeNull();
    expect(document.querySelector("header a[href='/']")?.textContent).toBe("Components");
  });
  it("drops the 404 page's noindex and title after navigating away", async () => {
    await page.viewport(1440, 900);
    window.history.pushState(null, "", "/nope");
    window.dispatchEvent(new PopStateEvent("popstate"));
    await expect.element(page.getByRole("heading", {name: "Page not found", exact: true})).toBeVisible();
    await page.getByRole("link", {name: "Dialog", exact: true}).click();
    await expect.element(page.getByRole("heading", {name: "Dialog", exact: true})).toBeVisible();
    await expect.poll(() => document.querySelectorAll('meta[name="robots"]').length).toBe(0);
    expect([...document.querySelectorAll("title")].map((title) => title.textContent)).not.toContain("Page not found · Rixl UI");
    expect(document.title).toBe("Dialog · Rixl UI");
  });
  it("shows the 404 page, not a component, for a path with extra segments", async () => {
    window.history.pushState(null, "", "/button/extra");
    window.dispatchEvent(new PopStateEvent("popstate"));
    await expect.element(page.getByRole("heading", {name: "Page not found", exact: true})).toBeVisible();
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.querySelector("[data-slot='sidebar'] [aria-current='page']")).toBeNull();
  });
  it("keeps the head metadata in step with in-app navigation", async () => {
    await page.viewport(1440, 900);
    await page.getByRole("link", {name: "Dialog", exact: true}).click();
    await expect.poll(() => document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://ui.rixl.com/dialog");
    expect(document.title).toBe("Dialog · Rixl UI");
    expect(document.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe("https://ui.rixl.com/dialog");
  });
  it("lists the providers in their own sidebar group, apart from the components", async () => {
    await page.viewport(1280, 900);
    const groupLinks = (label: string) => {
      const group = [...document.querySelectorAll("[data-slot='sidebar-group']")].find((el) => el.firstElementChild?.textContent === label);
      return [...(group?.querySelectorAll("a") ?? [])].map((a) => a.textContent);
    };
    await expect.poll(() => groupLinks("Components").length).toBeGreaterThan(0);
    expect(groupLinks("Providers")).toEqual(["Direction", "Locale"]);
    expect(groupLinks("Components")).not.toContain("Direction");
    expect(groupLinks("Components")).not.toContain("Locale");
  });
});

describe("legacy hash links", () => {
  it("redirects an old hash link to the matching path on load", async () => {
    flushSync(() => root.unmount());
    container.remove();
    await mount("/#/switch");
    await expect.element(page.getByRole("heading", {name: "Switch", exact: true})).toBeVisible();
    expect(window.location.pathname).toBe("/switch");
    expect(window.location.hash).toBe("");
  });
});

async function axeViolations(element: Element) {
  await Promise.all(element.getAnimations({subtree: true}).map((animation) => animation.finished.catch(() => undefined)));
  const {violations} = await axe.run(element, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]}});
  return violations.map((violation) => violation.id);
}
