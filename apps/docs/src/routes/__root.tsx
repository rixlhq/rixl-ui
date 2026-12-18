import type {ReactNode} from "react";
import {createRootRoute, HeadContent, Scripts} from "@tanstack/react-router";
import instrumentSansLatin from "@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2?url";
import {DocsLayout, NotFound} from "../components/layout";
import appCss from "../styles.css?url";

// Before the page paints: loads the page an old `#/<path>` link points at, so React never hydrates the wrong page, then applies
// the saved theme and direction (keys match src/hooks/use-theme.ts and use-direction.ts).
const restorePreferences = `var legacy = /^#\\/([a-z0-9-]*)\\/?$/.exec(location.hash);
if (legacy) location.replace("/" + legacy[1]);
try {
  var theme = localStorage.getItem("rixl-ui-playground-theme");
  if (theme !== "light" && theme !== "dark") theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.classList.remove("light", "dark");
  document.documentElement.classList.add(theme);
  if (localStorage.getItem("rixl-ui-playground-direction") === "rtl") document.documentElement.dir = "rtl";
} catch {}`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {charSet: "utf-8"},
      {name: "viewport", content: "width=device-width, initial-scale=1.0, viewport-fit=cover, interactive-widget=resizes-content"},
      {name: "theme-color", content: "#000000"},
    ],
    links: [
      // Preload the primary Latin font ahead of CSS discovery so first paint can render without a swap.
      {rel: "preload", href: instrumentSansLatin, as: "font", type: "font/woff2", crossOrigin: "anonymous"},
      {rel: "stylesheet", href: appCss},
      {rel: "icon", href: "/favicon.ico", sizes: "any"},
      {rel: "icon", href: "/favicon.svg", type: "image/svg+xml"},
      {rel: "icon", href: "/favicon-32x32.png", type: "image/png", sizes: "32x32"},
      {rel: "icon", href: "/favicon-16x16.png", type: "image/png", sizes: "16x16"},
      {rel: "icon", href: "/favicon-48x48.png", type: "image/png", sizes: "48x48"},
      {rel: "icon", href: "/icon.png", type: "image/png", sizes: "512x512"},
      {rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180"},
      {rel: "mask-icon", href: "/mask-icon.svg", color: "#000000"},
      {rel: "manifest", href: "/manifest.json"},
    ],
  }),
  shellComponent: RootDocument,
  component: DocsLayout,
  notFoundComponent: NotFound,
});

function RootDocument({children}: {children: ReactNode}) {
  return (
    // The inline script sets the theme class and dir before React hydrates.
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
