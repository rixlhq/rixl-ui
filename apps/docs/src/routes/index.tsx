import {createFileRoute} from "@tanstack/react-router";
import {HomeGrid} from "../components/home-grid";
import {homePage, pageHead} from "../seo";
import {showcases} from "../showcases/registry";

export const Route = createFileRoute("/")({
  head: () => pageHead(homePage()),
  component: Overview,
});

function Overview() {
  return <HomeGrid showcases={showcases} />;
}
