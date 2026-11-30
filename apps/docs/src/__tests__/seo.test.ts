import {describe, expect, it} from "vite-plus/test";
import uiPackage from "../../../../packages/ui/package.json";
import {showcases} from "../showcases/registry";
import {renderHead, renderLlms, renderRobots, renderSitemap, sitePages} from "../seo";

const pages = sitePages(showcases);
const page = (pathname: string) => pages.find((p) => p.pathname === pathname)!;

describe("pre-rendered page metadata", () => {
  it("gives every component page its own title, description and canonical URL", () => {
    const head = renderHead(page("/button"));
    expect(head).toContain("<title>Button · Rixl UI</title>");
    expect(head).toContain('<meta name="description" content="Trigger an action or navigate to another page." />');
    expect(head).toContain('<link rel="canonical" href="https://ui.rixl.com/button" />');
    expect(head).toContain('<meta property="og:url" content="https://ui.rixl.com/button" />');
  });

  it("writes one page per showcase plus the overview and the 404 page", () => {
    expect(pages.map((p) => p.pathname)).toEqual(["/", ...showcases.map((s) => `/${s.path}`), "/404"]);
  });

  it("marks the 404 page noindex without a canonical URL", () => {
    const head = renderHead(page("/404"));
    expect(head).toContain('<meta name="robots" content="noindex" />');
    expect(head).not.toContain("canonical");
  });

  it("escapes markup in titles and descriptions", () => {
    const head = renderHead({pathname: "/x", title: 'A & "B" <c>', description: "<script>", indexable: true});
    expect(head).toContain("<title>A &amp; &quot;B&quot; &lt;c&gt;</title>");
    expect(head).not.toContain("<script>");
  });
});

describe("crawler files", () => {
  it("allows every crawler and points at the sitemap", () => {
    expect(renderRobots()).toBe("User-agent: *\nAllow: /\n\nSitemap: https://ui.rixl.com/sitemap.xml\n");
  });

  it("lists every indexable page in the sitemap and leaves out the 404 page", () => {
    const sitemap = renderSitemap(pages);
    expect(sitemap.match(/<loc>/g)).toHaveLength(showcases.length + 1);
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
