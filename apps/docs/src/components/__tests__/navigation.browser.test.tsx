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
});

describe("showcase navigation", () => {
  it("links Rixl to rixl.com and UI to the docs home in the sidebar header", async () => {
    await page.viewport(1280, 900);
    const rixl = page.getByRole("link", {name: "Rixl", exact: true});
    const ui = page.getByRole("link", {name: "Rixl UI", exact: true});
    await expect.element(rixl).toHaveAttribute("href", "https://rixl.com");
    await expect.element(ui).toHaveAttribute("href", "/");
    const logo = rixl.element().querySelector("img");
    expect(logo?.getAttribute("src")).toBe("/logos/rixl-wordmark.svg");
    expect(logo?.getAttribute("alt")).toBe("Rixl");
    expect(logo?.className).toContain("dark:invert");
    expect(ui.element().textContent).toBe("UI");
    expect(document.querySelector(".docs-brand svg[aria-hidden='true']")).not.toBeNull();
    expect(document.querySelector(".docs-brand [data-slot='badge']")).toBeNull();
  });

  it("moves the sidebar toggle between the sidebar header and top bar on desktop", async () => {
    await page.viewport(1280, 900);
    const collapse = page.getByRole("button", {name: "Collapse sidebar", exact: true});
    const headerTrigger = () => document.querySelector(".docs-header [data-slot=sidebar-trigger]");
    await expect.element(collapse).toBeVisible();
    expect(headerTrigger()).toBeNull();
    await collapse.click();
    await expect.poll(() => headerTrigger()).not.toBeNull();
    const reopen = page.elementLocator(headerTrigger()!);
    await expect.element(reopen).toBeVisible();
    await reopen.click();
    await expect.element(collapse).toBeVisible();
    await expect.poll(() => headerTrigger()).toBeNull();
  });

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
  it.each(["Colors", "Glass", "Typography", "Sizes"])("opens %s from the sidebar and fits a phone", async (name) => {
    await page.viewport(1280, 900);
    await page.getByRole("link", {name, exact: true}).click();
    await expect.element(page.getByRole("heading", {name, level: 1})).toHaveFocus();
    await page.viewport(320, 740);
    await expect.poll(() => document.querySelector("[data-slot=sidebar-container]")).toBeNull();
    const main = document.querySelector("main#docs-main")!;
    // CopyBlock updates tab order from ResizeObserver after the phone layout takes effect.
    await expect
      .poll(() =>
        Array.from(main.querySelectorAll<HTMLElement>("[data-slot=copy-block] [tabindex]")).filter(
          (value) => value.scrollWidth > value.clientWidth + 1 && value.tabIndex < 0
        )
      )
      .toHaveLength(0);
    expect(main.scrollWidth).toBeLessThanOrEqual(main.clientWidth);
    expect(await axeViolations(main)).toEqual([]);
    await page.getByRole("tab", {name: "Dark theme"}).click();
    await page.getByRole("button", {name: "Toggle sidebar", exact: true}).click();
    await page.getByRole("switch", {name: "Right-to-left layout"}).click();
    await userEvent.keyboard("{Escape}");
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
    await expect.poll(() => document.documentElement.dir).toBe("rtl");
    expect(main.scrollWidth).toBeLessThanOrEqual(main.clientWidth);
    expect(await axeViolations(main)).toEqual([]);
  });

  it("scales fields, actions and the theme inset with the root font", async () => {
    await page.viewport(1800, 1000);
    const rootStyle = document.documentElement.style;
    const previous = rootStyle.fontSize;
    try {
      rootStyle.fontSize = "20px";
      await page.getByRole("link", {name: "Sizes", exact: true}).click();
      await expect.element(page.getByRole("heading", {name: "Sizes", level: 1})).toHaveFocus();
      for (const [size, height] of Object.entries({xs: 35, sm: 40, base: 45, lg: 50})) {
        const field = page.getByRole("textbox", {name: `Project name, ${size}`}).element();
        const select = page.getByRole("combobox", {name: `Status, ${size}`}).element();
        const reset = field.closest("form")!.querySelector("button[type=reset]")!;
        for (const control of [field, select, reset]) {
          expect(control.getBoundingClientRect().height, size).toBe(height);
        }
      }
      const theme = page.getByRole("tablist", {name: "Theme"}).element();
      await expect
        .poll(() => {
          const track = theme.getBoundingClientRect();
          const pill = theme.querySelector("[data-slot=tabs-indicator]")!.getBoundingClientRect();
          return [track.height, pill.top - track.top, track.bottom - pill.bottom];
        })
        .toEqual([45, 2.5, 2.5]);
      expect(document.querySelector(".docs-search-trigger kbd svg")!.getBoundingClientRect().height).toBe(13.75);
    } finally {
      rootStyle.fontSize = previous;
    }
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

  it.each(["Button", "Badge", "Tabs"])("shows the static %s rim in a live example", async (name) => {
    await page.viewport(1280, 900);
    if (name !== "Button") await page.getByRole("link", {name, exact: true}).click();
    const sample = page.getByRole("region", {name: "Glass rim", exact: true});
    await expect.element(sample).toBeVisible();
    const glass = sample.element().querySelector(".docs-example-stage .rixl-glass")!;
    const rim = name === "Button" ? getComputedStyle(glass, "::after") : getComputedStyle(glass);
    expect(rim.backgroundImage).toContain("radial-gradient");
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
    }
    for (const item of [play, check, time]) expect(getComputedStyle(item).backdropFilter).toContain("blur");
    expect(getComputedStyle(reset).backdropFilter).toBe("none");
    for (const surface of [play.closest(".rixl-clear")!, play, check, time, reset]) {
      expect(getComputedStyle(surface, "::after").backgroundImage).toContain("radial-gradient");
    }
    await page.getByRole("button", {name: "Reset cover"}).hover();
    expect(getComputedStyle(reset).animationName).toBe("none");
    expect(page.getByRole("tablist", {name: /rim/i}).elements()).toHaveLength(0);
    expect(document.querySelector("video")).toBeNull();
  });

  it.each(["Light", "Dark"])("keeps the same vertical %s rim on fields, media and portalled search", async (theme) => {
    await page.viewport(1280, 900);
    await page.getByRole("link", {name: "Glass", exact: true}).click();
    await page.getByRole("tab", {name: theme + " theme"}).click();
    const play = page.getByRole("button", {name: "Play reel"}).element();
    const rim = getComputedStyle(play, "::after").backgroundImage;
    expect(rim).toContain("radial-gradient");
    const field = page.getByRole("textbox", {name: "Workspace"});
    await field.fill("Second studio");
    await field.hover({position: {x: 24, y: 10}});
    expect(getComputedStyle(field.element()).backgroundImage.startsWith(rim)).toBe(true);
    await page.getByRole("button", {name: "Search components"}).click();
    const search = page.getByRole("textbox", {name: "Search components"});
    const group = search.element().closest('[data-slot="input-group"]')!;
    await search.hover({position: {x: 10, y: 10}});
    expect(getComputedStyle(group).backgroundImage.startsWith(rim)).toBe(true);
    await userEvent.keyboard("{Escape}");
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
    for (const name of ["Colors", "Glass", "Sizes", "Typography"]) {
      await expect.element(guides.getByRole("link", {name})).toHaveAttribute("href", `/${name.toLowerCase()}`);
      const artwork = guides.getByRole("link", {name}).element().querySelector("img");
      expect(artwork?.alt).toBe("");
      await expect.poll(() => artwork?.naturalWidth).toBeGreaterThan(0);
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
  it("aligns Search and Theme across header sizes", async () => {
    const trigger = page.getByRole("button", {name: "Search components", exact: true});
    for (const width of [1441, 1440, 320]) {
      await page.viewport(width, 900);
      await expect.element(trigger).toBeVisible();
      const search = trigger.element();
      const style = getComputedStyle(search);
      expect(style.backgroundImage).toContain("linear-gradient");
      const box = search.getBoundingClientRect();
      expect(page.getByRole("tablist", {name: "Theme"}).element().getBoundingClientRect().height).toBe(box.height);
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
  it("keeps sentence punctuation after the last English word in RTL previews", async () => {
    await page.viewport(1600, 900);
    await page.getByRole("switch", {name: "Right-to-left layout", exact: true}).click();
    const paragraph = page.getByText(/the press stays legible without movement\./).element();
    const ending = paragraph.lastChild!;
    const period = ending.textContent!.lastIndexOf(".");
    const range = document.createRange();
    range.setStart(ending, period - 1);
    range.setEnd(ending, period);
    const letter = range.getBoundingClientRect();
    range.setStart(ending, period);
    range.setEnd(ending, period + 1);
    expect(range.getBoundingClientRect().left).toBeGreaterThan(letter.left);
  });
  it("mirrors the whole page when the direction toggle is set to RTL", async () => {
    await page.viewport(1600, 900);
    const toggle = page.getByRole("switch", {name: "Right-to-left layout", exact: true});
    await expect.element(toggle).not.toBeChecked();
    const search = page.getByRole("button", {name: "Search components", exact: true}).element();
    const shortcut = search.querySelector("kbd")!;
    const inset = search.getBoundingClientRect().right - shortcut.getBoundingClientRect().right;
    await toggle.click();
    await expect.element(toggle).toBeChecked();
    expect(document.documentElement.dir).toBe("rtl");
    expect(shortcut.getBoundingClientRect().left - search.getBoundingClientRect().left).toBeCloseTo(inset);
    expect(getComputedStyle(document.querySelector(".docs-outline button")!).paddingInlineStart).toBe("16px");
    expect(getComputedStyle(document.querySelector(".docs-import")!).paddingInlineStart).toBe("16px");
    const preview = document.querySelector(".docs-example-toolbar [aria-selected=true]")!;
    const pill = document.querySelector(".docs-example-toolbar [data-slot=tabs-indicator]")!;
    await expect.poll(() => Math.round(Math.abs(preview.getBoundingClientRect().left - pill.getBoundingClientRect().left))).toBe(0);
    const sidebar = document.querySelector("[data-slot='sidebar-container']")!.getBoundingClientRect();
    expect(Math.round(sidebar.right)).toBe(window.innerWidth);
    // axe on the whole page takes over 10 s.
    expect(await axeViolations(toggle.element())).toEqual([]);
    expect(await axeViolations(document.querySelector("[data-slot='sidebar-container']")!)).toEqual([]);
    await toggle.click();
    expect(document.documentElement.dir).toBe("ltr");
  });
  it("keeps the direction toggle in the phone sidebar", async () => {
    await page.viewport(390, 900);
    await page.getByRole("button", {name: "Toggle sidebar", exact: true}).click();
    await expect.element(page.getByRole("dialog").getByRole("switch", {name: "Right-to-left layout"})).toBeVisible();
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
