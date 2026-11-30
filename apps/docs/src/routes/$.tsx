import {createFileRoute} from "@tanstack/react-router";
import {NotFound} from "../components/layout";
import {notFoundHead} from "../seo";

// Paths with more than one segment, such as /button/extra, match no page.
export const Route = createFileRoute("/$")({head: notFoundHead, component: NotFound});
