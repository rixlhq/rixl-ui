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

/** Every file the build adds to `dist/`, given the client build's `index.html`. */
export function prerender(template: string): PrerenderedFile[] {
  const pages = sitePages(showcases).map((page) => ({
    file: page.pathname === "/" ? "index.html" : `${page.pathname.slice(1)}.html`,
    contents: template.replace("<!--app-head-->", () => renderHead(page)).replace("<!--app-html-->", () => renderApp(page.pathname)),
  }));
  return [
    ...pages,
    {file: "sitemap.xml", contents: renderSitemap(sitePages(showcases))},
    {file: "robots.txt", contents: renderRobots()},
    {file: "llms.txt", contents: renderLlms(showcases)},
  ];
}
