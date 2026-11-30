import type {Route} from "./hooks/use-route";
import {showcaseImport, type Showcase} from "./showcases/registry";

export const SITE_URL = "https://ui.rixl.com";
const SITE_NAME = "Rixl UI";
const HOME_DESCRIPTION =
  "Interactive previews of the Rixl design system: React components on Base UI, design tokens and a Tailwind 4 preset, published as @rixl/ui.";

export type Page = {pathname: string; title: string; description: string; indexable: boolean};

function pageTitle(route: Route): string {
  if (route.kind === "showcase") return `${route.showcase.title} · ${SITE_NAME}`;
  if (route.kind === "not-found") return `Page not found · ${SITE_NAME}`;
  return `Components · ${SITE_NAME}`;
}

/** The metadata for the page a route points at. */
export function routePage(route: Route): Page {
  if (route.kind === "showcase")
    return {
      pathname: `/${route.showcase.path}`,
      title: pageTitle(route),
      description: route.showcase.description ?? HOME_DESCRIPTION,
      indexable: true,
    };
  if (route.kind === "not-found")
    return {
      pathname: "/404",
      title: pageTitle(route),
      description: "There is no component at this address.",
      indexable: false,
    };
  return {pathname: "/", title: pageTitle(route), description: HOME_DESCRIPTION, indexable: true};
}

/** Every page the build writes: the overview, one per showcase, and the 404 page. */
export function sitePages(showcases: Showcase[]): Page[] {
  return [
    routePage({kind: "home"}),
    ...showcases.map((showcase) => routePage({kind: "showcase", showcase})),
    routePage({kind: "not-found"}),
  ];
}

function setHeadTag(selector: string, create: () => HTMLElement, attribute: string, value: string | null): void {
  let tag = document.head.querySelector(selector);
  if (value === null) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = create();
    document.head.append(tag);
  }
  tag.setAttribute(attribute, value);
}

function meta(key: "name" | "property", value: string): () => HTMLElement {
  return () => {
    const tag = document.createElement("meta");
    tag.setAttribute(key, value);
    return tag;
  };
}

/** Brings the live document's head in line with `renderHead(page)` after client-side navigation. */
export function applyHead(page: Page): void {
  const url = page.indexable ? new URL(page.pathname, SITE_URL).toString() : null;
  document.title = page.title;
  setHeadTag('meta[name="description"]', meta("name", "description"), "content", page.description);
  setHeadTag(
    'link[rel="canonical"]',
    () => {
      const link = document.createElement("link");
      link.rel = "canonical";
      return link;
    },
    "href",
    url
  );
  setHeadTag('meta[name="robots"]', meta("name", "robots"), "content", page.indexable ? null : "noindex");
  setHeadTag('meta[property="og:title"]', meta("property", "og:title"), "content", page.title);
  setHeadTag('meta[property="og:description"]', meta("property", "og:description"), "content", page.description);
  setHeadTag('meta[property="og:url"]', meta("property", "og:url"), "content", url);
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function renderHead(page: Page): string {
  const url = new URL(page.pathname, SITE_URL).toString();
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    page.indexable ? `<link rel="canonical" href="${url}" />` : `<meta name="robots" content="noindex" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    page.indexable ? `<meta property="og:url" content="${url}" />` : "",
    `<meta name="twitter:card" content="summary" />`,
  ];
  return tags.filter(Boolean).join("\n    ");
}

export function renderSitemap(pages: Page[]): string {
  const urls = pages
    .filter((page) => page.indexable)
    .map((page) => `  <url><loc>${new URL(page.pathname, SITE_URL).toString()}</loc></url>`)
    .join("\n");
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
    'Install with `npm install @rixl/ui`, then `@import "@rixl/ui/preset.css";` once after `@import "tailwindcss";`.',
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
