import {createFileRoute} from "@tanstack/react-router";
import {NotFound} from "../components/layout";

// Pre-rendered as 404.html, which Cloudflare serves with a 404 status for any unknown path.
export const Route = createFileRoute("/404")({component: NotFound});
