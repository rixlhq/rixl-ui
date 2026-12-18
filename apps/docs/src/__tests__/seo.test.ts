import {describe, expect, it} from "vite-plus/test";
import uiPackage from "../../../../packages/ui/package.json";
import {showcases} from "../showcases/registry";
import {pageHead, renderLlms, renderRobots, renderSitemap, sitePages} from "../seo";

const pages = sitePages(showcases);
const page = (pathname: string) => pages.find((p) => p.pathname === pathname)!;

describe("page metadata", () => {
  it("gives every component page its own title, description and canonical URL", () => {
    const {meta, links} = pageHead(page("/button"));
    expect(meta).toContainEqual({title: "Button · Rixl UI"});
    expect(meta).toContainEqual({name: "description", content: "Trigger an action or navigate to another page."});
    expect(meta).toContainEqual({property: "og:url", content: "https://ui.rixl.com/button"});
    expect(links).toEqual([{rel: "canonical", href: "https://ui.rixl.com/button"}]);
  });

  it("lists the overview, guides and one page per showcase", () => {
    expect(pages.map((p) => p.pathname)).toEqual([
      "/",
      "/patterns",
      "/colors",
      "/glass",
      "/sizes",
      "/typography",
      ...showcases.map((s) => `/${s.path}`),
    ]);
  });
});

describe("crawler files", () => {
  it("allows every crawler and points at the sitemap", () => {
    expect(renderRobots()).toBe("User-agent: *\nAllow: /\n\nSitemap: https://ui.rixl.com/sitemap.xml\n");
  });

  it("lists the overview, guides and every showcase in the sitemap", () => {
    const sitemap = renderSitemap(pages);
    expect(sitemap.match(/<loc>/g)).toHaveLength(pages.length);
    expect(sitemap).toContain("<loc>https://ui.rixl.com/dialog</loc>");
    expect(sitemap).not.toContain("404");
  });

  it("links every showcase from llms.txt with its import path", () => {
    const llms = renderLlms(showcases);
    for (const showcase of showcases) expect(llms).toContain(`[${showcase.title}](https://ui.rixl.com/${showcase.path})`);
    expect(llms).toContain("`@rixl/ui/button`");
  });

  it("only names import paths that @rixl/ui exports", () => {
    const imports = [...renderLlms(showcases).matchAll(/Import from `@rixl\/ui\/([^`]+)`/g)].map((match) => `./${match[1]}`);
    expect(imports).toHaveLength(showcases.length);
    for (const subpath of imports) expect(Object.keys(uiPackage.exports)).toContain(subpath);
  });
});
