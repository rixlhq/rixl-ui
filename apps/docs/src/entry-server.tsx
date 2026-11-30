import {StrictMode} from "react";
import {renderToString} from "react-dom/server";
import {App} from "./App";
import {showcases} from "./showcases/registry";
import {renderHead, renderLlms, renderRobots, renderSitemap, sitePages} from "./seo";
import "./styles.css";

export type PrerenderedFile = {file: string; contents: string};

/** The pre-rendered markup for `pathname`, which `main.tsx` hydrates. */
export function renderApp(pathname: string): string {
  return renderToString(
    <StrictMode>
      <App location={pathname} />
    </StrictMode>
  );
}

/** Puts the head tags and app markup into the template literally; a string replacement would expand `$&` and similar patterns. */
export function fillTemplate(template: string, head: string, html: string): string {
  return template.replace("<!--app-head-->", () => head).replace("<!--app-html-->", () => html);
}

/** Every file the build adds to `dist/`, given the client build's `index.html`. */
export function prerender(template: string): PrerenderedFile[] {
  const pages = sitePages(showcases).map((page) => ({
    file: page.pathname === "/" ? "index.html" : `${page.pathname.slice(1)}.html`,
    contents: fillTemplate(template, renderHead(page), renderApp(page.pathname)),
  }));
  return [
    ...pages,
    {file: "sitemap.xml", contents: renderSitemap(sitePages(showcases))},
    {file: "robots.txt", contents: renderRobots()},
    {file: "llms.txt", contents: renderLlms(showcases)},
  ];
}
