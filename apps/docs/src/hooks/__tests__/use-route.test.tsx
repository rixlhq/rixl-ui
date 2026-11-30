import {act} from "react";
import {createRoot} from "react-dom/client";
import {afterEach, beforeEach, describe, expect, it} from "vite-plus/test";
import {legacyHashPath, resolveRoute, showcaseHref, useRoute} from "../use-route";
import {showcases} from "../../showcases/registry";

describe("resolveRoute", () => {
  it("maps the root to the overview", () => {
    expect(resolveRoute(showcases, "/")).toEqual({kind: "home"});
  });

  it("maps a component path, with or without a trailing slash, to its showcase", () => {
    expect(resolveRoute(showcases, "/dialog/")).toMatchObject({kind: "showcase", showcase: {path: "dialog"}});
  });

  it("reports an unknown path as not found", () => {
    expect(resolveRoute(showcases, "/nope")).toEqual({kind: "not-found"});
  });
});

describe("legacyHashPath", () => {
  it("turns an old hash link into its path", () => {
    expect(legacyHashPath("#/button")).toBe("/button");
    expect(legacyHashPath("#/")).toBe("/");
  });

  it("ignores in-page anchors", () => {
    expect(legacyHashPath("#docs-main")).toBeNull();
  });
});

describe("useRoute", () => {
  let container: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let current = "";

  function Probe() {
    const route = useRoute(showcases);
    current = route.kind === "showcase" ? route.showcase.path : route.kind;
    return (
      <>
        <a href={showcaseHref("tabs")}>Tabs</a>
        <a href="https://example.com/tabs">External</a>
      </>
    );
  }

  beforeEach(() => {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });
  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    window.history.replaceState(null, "", "/");
  });

  it("redirects an old hash link to the matching path", () => {
    window.history.replaceState(null, "", "/#/switch");
    act(() => root.render(<Probe />));
    expect(window.location.pathname).toBe("/switch");
    expect(window.location.hash).toBe("");
    expect(current).toBe("switch");
  });

  it("redirects an old hash link opened on a page that is already loaded", () => {
    act(() => root.render(<Probe />));
    act(() => {
      window.history.pushState(null, "", "/#/switch");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(window.location.pathname).toBe("/switch");
    expect(window.location.hash).toBe("");
    expect(current).toBe("switch");
  });

  it("navigates same-origin docs links without a reload", () => {
    act(() => root.render(<Probe />));
    const click = new MouseEvent("click", {bubbles: true, cancelable: true, button: 0});
    act(() => container.querySelector("a")!.dispatchEvent(click));
    expect(click.defaultPrevented).toBe(true);
    expect(window.location.pathname).toBe("/tabs");
    expect(current).toBe("tabs");
  });

  it("leaves external and modified clicks to the browser", () => {
    act(() => root.render(<Probe />));
    const external = new MouseEvent("click", {bubbles: true, cancelable: true, button: 0});
    container.querySelectorAll("a")[1]!.addEventListener("click", (event) => event.preventDefault());
    act(() => container.querySelectorAll("a")[1]!.dispatchEvent(external));
    expect(window.location.pathname).toBe("/");
    const withMeta = new MouseEvent("click", {bubbles: true, cancelable: true, button: 0, metaKey: true});
    container.querySelector("a")!.addEventListener("click", (event) => event.preventDefault());
    act(() => container.querySelector("a")!.dispatchEvent(withMeta));
    expect(window.location.pathname).toBe("/");
  });

  it("follows the back button", () => {
    act(() => root.render(<Probe />));
    act(() => {
      window.history.pushState(null, "", "/badge");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(current).toBe("badge");
  });
});
