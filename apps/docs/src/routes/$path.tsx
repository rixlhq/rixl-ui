import {createFileRoute} from "@tanstack/react-router";
import {Detail} from "../components/detail";
import {NotFound} from "../components/layout";
import {notFoundHead, pageHead, showcasePage} from "../seo";
import {findShowcase} from "../showcases/registry";

export const Route = createFileRoute("/$path")({
  head: ({params}) => {
    const showcase = findShowcase(params.path);
    return showcase ? pageHead(showcasePage(showcase)) : notFoundHead();
  },
  component: ShowcasePage,
});

// An unknown path renders the same tree as the pre-rendered 404.html that Cloudflare serves for it, so it hydrates cleanly.
function ShowcasePage() {
  const {path} = Route.useParams();
  const showcase = findShowcase(path);
  return showcase ? <Detail key={path} showcase={showcase} /> : <NotFound />;
}
