import type {ReactNode} from "react";
import {createRootRoute, createRouter, HeadContent, RouterProvider} from "@tanstack/react-router";
import {routeTree} from "../routeTree.gen";
import {Route as rootRoute} from "../routes/__root";

/** Stands in for the `<html>` document shell in a test container; React hoists the head tags into `<head>`. */
function TestShell({children}: {children: ReactNode}) {
  return (
    <>
      <HeadContent />
      {children}
    </>
  );
}

export async function loadDocsRouter() {
  const options = {component: rootRoute.options.component, shellComponent: TestShell} satisfies Parameters<typeof createRootRoute>[0];
  rootRoute.update(options);
  const router = createRouter({routeTree});
  await router.load();
  return router;
}

/** Renders `ui` under a router, for components that contain links. */
export function WithRouter({children}: {children: ReactNode}) {
  const router = createRouter({routeTree: createRootRoute({component: () => children})});
  return <RouterProvider router={router} />;
}
