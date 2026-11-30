import type {Showcase} from "./showcases/registry";

export type Route = {kind: "home"} | {kind: "showcase"; showcase: Showcase} | {kind: "not-found"};

export function resolveRoute(showcases: Showcase[], pathname: string): Route {
  const path = pathname.replace(/^\/+|\/+$/g, "");
  if (path === "") return {kind: "home"};
  const showcase = showcases.find((s) => s.path === path);
  return showcase ? {kind: "showcase", showcase} : {kind: "not-found"};
}

/** Maps a link from the old hash router (`#/button`) to its path; `null` for anything else, such as `#docs-main`. */
export function legacyHashPath(hash: string): string | null {
  if (!hash.startsWith("#/")) return null;
  const path = hash.slice(2).replace(/\/+$/, "");
  return path ? `/${path}` : "/";
}

export function matchesShowcase(showcase: Showcase, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  return showcase.title.toLowerCase().includes(q) || (showcase.description?.toLowerCase().includes(q) ?? false);
}
