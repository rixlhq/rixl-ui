import type {Showcase} from "./showcases/registry";

/** Maps a link from the old hash router (`#/button`) to its path; `null` for anything else, such as `#docs-main`. */
export function legacyHashPath(hash: string): string | null {
  if (!hash.startsWith("#/")) return null;
  // Leading slashes are dropped too: "#//evil.example" must not become the protocol-relative "//evil.example".
  const path = hash.slice(2).replace(/^\/+|\/+$/g, "");
  return path ? `/${path}` : "/";
}

export function matchesShowcase(showcase: Showcase, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  return showcase.title.toLowerCase().includes(q) || (showcase.description?.toLowerCase().includes(q) ?? false);
}
