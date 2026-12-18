import {showcaseImport, type Showcase} from "./showcases/registry";

export const SITE_URL = "https://ui.rixl.com";
const SITE_NAME = "Rixl UI";
const HOME_DESCRIPTION =
  "Interactive previews of the Rixl design system: React components on Base UI, design tokens and a Tailwind 4 preset, published as @rixl/ui.";

export type Page = {pathname: string; title: string; description: string};

/** The `head()` of every route that shows the "Page not found" view. */
export function notFoundHead() {
  return {meta: [{title: `Page not found · ${SITE_NAME}`}, {name: "robots", content: "noindex"}]};
}

export function homePage(): Page {
  return {pathname: "/", title: `Components · ${SITE_NAME}`, description: HOME_DESCRIPTION};
}

export function showcasePage(showcase: Showcase): Page {
  return {pathname: `/${showcase.path}`, title: `${showcase.title} · ${SITE_NAME}`, description: showcase.description ?? HOME_DESCRIPTION};
}

export const guides = [
  {
    path: "patterns",
    title: "Patterns",
    description: "Interactive examples of forms, preferences, dialogs and data views built with Rixl UI.",
  },
  {
    path: "colors",
    title: "Colors",
    description: "Compare Flare artwork and neutral interface colors in light and dark themes. Copy Rixl color tokens.",
  },
  {path: "glass", title: "Glass", description: "Preview glass controls over media and inspect the selection frame."},
  {path: "sizes", title: "Sizes", description: "Compare control heights and choose a size for forms, filters and dashboard toolbars."},
  {path: "typography", title: "Typography", description: "Try Instrument Sans and IBM Plex Mono at Rixl interface sizes."},
] as const;

export function guidePage(path: (typeof guides)[number]["path"]): Page {
  const guide = guides.find((item) => item.path === path)!;
  return {pathname: `/${path}`, title: `${guide.title} · ${SITE_NAME}`, description: guide.description};
}

export function sitePages(showcases: Showcase[]): Page[] {
  return [homePage(), ...guides.map(({path}) => guidePage(path)), ...showcases.map(showcasePage)];
}

/** A route's `head()`: title, description, canonical URL and Open Graph tags. */
export function pageHead(page: Page) {
  const url = new URL(page.pathname, SITE_URL).toString();
  return {
    meta: [
      {title: page.title},
      {name: "description", content: page.description},
      {property: "og:type", content: "website"},
      {property: "og:site_name", content: SITE_NAME},
      {property: "og:title", content: page.title},
      {property: "og:description", content: page.description},
      {property: "og:url", content: url},
      {name: "twitter:card", content: "summary"},
    ],
    links: [{rel: "canonical", href: url}],
  };
}

export function renderSitemap(pages: Page[]): string {
  const urls = pages.map((page) => `  <url><loc>${new URL(page.pathname, SITE_URL).toString()}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function renderRobots(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap.xml", SITE_URL).toString()}\n`;
}

/** The llms.txt index (https://llmstxt.org): a Markdown list of every component page. */
export function renderLlms(showcases: Showcase[]): string {
  const line = (showcase: Showcase) =>
    `- [${showcase.title}](${new URL(`/${showcase.path}`, SITE_URL).toString()}): ${showcase.description ?? ""} Import from \`${showcaseImport(showcase)}\`.`;
  const components = showcases.filter((showcase) => !showcase.group);
  const providers = showcases.filter((showcase) => showcase.group === "providers");
  return [
    `# ${SITE_NAME}`,
    "",
    `> ${HOME_DESCRIPTION}`,
    "",
    'Install with `npm install @rixl/ui @base-ui/react`, then `@import "@rixl/ui/preset.css";` once after `@import "tailwindcss";`.',
    "",
    "## Guides",
    "",
    ...guides.map(({path, title, description}) => `- [${title}](${SITE_URL}/${path}) ${description}`),
    "",
    "## Components",
    "",
    ...components.map(line),
    "",
    "## Providers",
    "",
    ...providers.map(line),
    "",
  ].join("\n");
}
