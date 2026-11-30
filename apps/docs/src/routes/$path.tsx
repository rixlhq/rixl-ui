import {createFileRoute, notFound} from "@tanstack/react-router";
import {Detail} from "../components/detail";
import {NotFound} from "../components/layout";
import {pageHead, showcasePage} from "../seo";
import {findShowcase} from "../showcases/registry";

export const Route = createFileRoute("/$path")({
  loader: ({params}) => {
    if (!findShowcase(params.path)) throw notFound();
  },
  head: ({params}) => {
    const showcase = findShowcase(params.path);
    return showcase ? pageHead(showcasePage(showcase)) : {};
  },
  component: ShowcasePage,
  notFoundComponent: NotFound,
});

function ShowcasePage() {
  const {path} = Route.useParams();
  const showcase = findShowcase(path);
  return showcase ? <Detail key={path} showcase={showcase} /> : <NotFound />;
}
