import {act} from "react";
import {hydrateRoot} from "react-dom/client";
import {afterAll, afterEach, beforeAll, describe, expect, it, vi} from "vite-plus/test";
import {App} from "../App";
import {fillTemplate, prerender, renderApp} from "../entry-server";
import {showcases} from "../showcases/registry";
import "../styles.css";

beforeAll(() => vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true));
afterAll(() => vi.unstubAllGlobals());

let container: HTMLDivElement | undefined;
let unmount: (() => void) | undefined;
afterEach(() => {
  unmount?.();
  container?.remove();
  window.history.replaceState(null, "", "/");
});

async function hydrate(pathname: string, html = renderApp(pathname)): Promise<unknown[]> {
  window.history.replaceState(null, "", pathname);
  container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);
  const errors: unknown[] = [];
  // act() flushes the whole hydration pass, so every mismatch is reported before the test asserts.
  const root = await act(async () => hydrateRoot(container!, <App />, {onRecoverableError: (error) => errors.push(error)}));
  unmount = () => act(() => root.unmount());
  return errors;
}

describe("pre-rendered pages", () => {
  it.each(["/", "/404", ...showcases.map((s) => `/${s.path}`)])("hydrates %s without a mismatch", async (pathname) => {
    expect(await hydrate(pathname)).toEqual([]);
  });

  it.each(["/", ...showcases.map((s) => `/${s.path}`)])("hydrates %s in a browser that sorts text in Czech", async (pathname) => {
    const html = renderApp(pathname);
    const compare = String.prototype.localeCompare;
    vi.spyOn(String.prototype, "localeCompare").mockImplementation(function (this: string, that, locales, options) {
      return compare.call(this, that, locales ?? "cs", options);
    });
    try {
      expect(await hydrate(pathname, html)).toEqual([]);
    } finally {
      vi.restoreAllMocks();
    }
  });

  it("leaves focus where the visitor put it before hydration", async () => {
    window.history.replaceState(null, "", "/button");
    container = document.createElement("div");
    container.innerHTML = renderApp("/button");
    document.body.append(container);
    const link = container.querySelector<HTMLAnchorElement>("#docs-main a[href]")!;
    link.focus();
    const root = await act(async () => hydrateRoot(container!, <App />));
    unmount = () => act(() => root.unmount());
    expect(link.isConnected).toBe(true);
    expect(document.activeElement).toBe(link);
  });

  it("puts the component heading and description in the static HTML", () => {
    const html = renderApp("/dialog");
    expect(html).toContain('<h1 tabindex="-1">Dialog</h1>');
    expect(html).toContain("Open a focused task above the current page.");
  });

  it("does not mark the overview as the current page on the 404 page", () => {
    const page = document.createElement("div");
    page.innerHTML = renderApp("/404");
    expect(page.querySelector('[aria-current="page"]')?.textContent ?? null).not.toBe("Overview");
    expect(page.querySelector('header a[href="/"]')?.textContent).toBe("Components");
  });

  it("puts example source code in the static HTML", () => {
    const button = showcases.find((s) => s.path === "button")!;
    const code = button.examples.find((example) => example.code)!.code!;
    const firstLine = code.trim().split("\n")[0]!;
    const text = document.createElement("div");
    text.innerHTML = renderApp("/button");
    expect(text.textContent).toContain(firstLine);
  });

  it("inserts rendered markup literally, even when it contains replacement patterns", () => {
    const filled = fillTemplate("<head><!--app-head--></head><div><!--app-html--></div>", "<title>$&</title>", "<pre>$$ $' $`</pre>");
    expect(filled).toBe("<head><title>$&</title></head><div><pre>$$ $' $`</pre></div>");
  });

  it("keeps the head metadata in step with in-app navigation", async () => {
    document.head.insertAdjacentHTML("beforeend", '<link rel="canonical" href="https://ui.rixl.com/" />');
    await hydrate("/");
    await act(async () => {
      window.history.pushState(null, "", "/dialog");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://ui.rixl.com/dialog");
    expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      showcases.find((s) => s.path === "dialog")!.description
    );
    expect(document.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe("https://ui.rixl.com/dialog");
    document.head
      .querySelectorAll('link[rel="canonical"], meta[name="description"], meta[property^="og:"], meta[name="robots"]')
      .forEach((el) => el.remove());
  });

  it("fills the template's head and root placeholders for every page", () => {
    const files = prerender('<head><!--app-head--></head><div id="root"><!--app-html--></div>');
    const button = files.find((file) => file.file === "button.html")!;
    expect(button.contents).toContain("<title>Button · Rixl UI</title>");
    expect(button.contents).toContain('<h1 tabindex="-1">Button</h1>');
    expect(files.map((file) => file.file)).toEqual(
      expect.arrayContaining(["index.html", "404.html", "robots.txt", "sitemap.xml", "llms.txt"])
    );
  });
});

describe("date-dependent pages", () => {
  it("hydrates a page pre-rendered on an earlier day without a mismatch", async () => {
    vi.useFakeTimers({toFake: ["Date"]});
    vi.setSystemTime(new Date(2020, 0, 15));
    const html = renderApp("/date-picker");
    vi.useRealTimers();
    expect(await hydrate("/date-picker", html)).toEqual([]);
    expect(container!.querySelectorAll('[data-slot="calendar"]').length).toBeGreaterThan(0);
  });
});
