import {createFileRoute} from "@tanstack/react-router";
import {renderLlms} from "../seo";
import {showcases} from "../showcases/registry";

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () => new Response(renderLlms(showcases), {headers: {"Content-Type": "text/plain; charset=utf-8"}}),
    },
  },
});
