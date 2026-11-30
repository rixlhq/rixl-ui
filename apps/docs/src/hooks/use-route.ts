import {useEffect, useMemo, useSyncExternalStore} from "react";
import type {Showcase} from "../showcases/registry";

export type Route = {kind: "home"} | {kind: "showcase"; showcase: Showcase} | {kind: "not-found"};

const NAVIGATE_EVENT = "docs:navigate";

export function showcaseHref(path?: string): string {
  return path ? `/${path}` : "/";
}

export function resolveRoute(showcases: Showcase[], pathname: string): Route {
  const path = pathname.replace(/^\/+|\/+$/g, "");
  if (path === "") return {kind: "home"};
  const showcase = showcases.find((s) => s.path === path);
  return showcase ? {kind: "showcase", showcase} : {kind: "not-found"};
}

/** Maps a link from the old hash router (`#/button`) to its path; `null` for anything else, such as `#docs-main`. */
export function legacyHashPath(hash: string): string | null {
  return hash.startsWith("#/") ? showcaseHref(hash.slice(2).replace(/\/+$/, "")) : null;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("popstate", onChange);
  window.addEventListener(NAVIGATE_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(NAVIGATE_EVENT, onChange);
  };
}

function readPathname(): string {
  return window.location.pathname;
}

function navigate(href: string, replace = false): void {
  if (replace) window.history.replaceState(null, "", href);
  else window.history.pushState(null, "", href);
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
}

function interceptedHref(event: MouseEvent, showcases: Showcase[]): string | null {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return null;
  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin || url.hash) return null;
  return resolveRoute(showcases, url.pathname).kind === "not-found" ? null : url.pathname;
}

/**
 * The page the URL points at. `serverPathname` is the path being pre-rendered; in the browser, hydration reads the URL, which
 * is the path the static page was rendered for. Same-origin links to a docs page navigate without a reload.
 */
export function useRoute(showcases: Showcase[], serverPathname?: string): Route {
  const pathname = useSyncExternalStore(subscribe, readPathname, () => serverPathname ?? readPathname());

  useEffect(() => {
    const migrateLegacyHash = () => {
      const legacy = legacyHashPath(window.location.hash);
      if (legacy) navigate(legacy, true);
    };
    migrateLegacyHash();
    window.addEventListener("hashchange", migrateLegacyHash);

    const onClick = (event: MouseEvent) => {
      const href = interceptedHref(event, showcases);
      if (!href) return;
      event.preventDefault();
      if (href !== window.location.pathname) navigate(href);
    };
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", migrateLegacyHash);
      document.removeEventListener("click", onClick);
    };
  }, [showcases]);

  return useMemo(() => resolveRoute(showcases, pathname), [showcases, pathname]);
}

export function matchesShowcase(showcase: Showcase, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  return showcase.title.toLowerCase().includes(q) || (showcase.description?.toLowerCase().includes(q) ?? false);
}
