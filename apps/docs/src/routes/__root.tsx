import type {ReactNode} from "react";
import {createRootRoute, HeadContent, Scripts} from "@tanstack/react-router";
import {DocsLayout, NotFound} from "../components/layout";
import appCss from "../styles.css?url";

// Before the page paints: loads the page an old `#/<path>` link points at, so React never hydrates the wrong page, then applies
// the saved theme and direction (keys match src/hooks/use-theme.ts and use-direction.ts).
const restorePreferences = `if (location.hash.indexOf("#/") === 0) location.replace("/" + location.hash.slice(2).replace(/^\\/+|\\/+$/g, ""));
try {
  var theme = localStorage.getItem("rixl-ui-playground-theme");
  if (theme !== "light" && theme !== "dark") theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  if (localStorage.getItem("rixl-ui-playground-direction") === "rtl") document.documentElement.dir = "rtl";
} catch {}`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {charSet: "utf-8"},
      {name: "viewport", content: "width=device-width, initial-scale=1.0, viewport-fit=cover, interactive-widget=resizes-content"},
    ],
    links: [{rel: "stylesheet", href: appCss}],
  }),
  shellComponent: RootDocument,
  component: DocsLayout,
  notFoundComponent: NotFound,
});

function RootDocument({children}: {children: ReactNode}) {
  return (
    // The inline script sets data-theme and dir before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{__html: restorePreferences}} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
