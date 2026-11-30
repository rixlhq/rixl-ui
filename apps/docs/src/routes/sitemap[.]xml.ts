import {createFileRoute} from "@tanstack/react-router";
import {renderSitemap, sitePages} from "../seo";
import {showcases} from "../showcases/registry";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () => new Response(renderSitemap(sitePages(showcases)), {headers: {"Content-Type": "application/xml; charset=utf-8"}}),
    },
  },
});
