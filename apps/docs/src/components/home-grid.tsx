import {Link} from "@tanstack/react-router";
import {memo, useMemo} from "react";
import {SidebarTrigger} from "@rixl/ui/sidebar";
import {byTitle, type Showcase} from "../showcases/registry";
import {Artwork} from "./guide";
import {ArrowRightIcon} from "./icons";

export function HomeGrid({showcases}: {showcases: Showcase[]}) {
  const sorted = useMemo(() => [...showcases].sort(byTitle), [showcases]);
  return (
    <div>
      <div className="docs-page-heading">
        <h1 tabIndex={-1}>Components</h1>
        <p>Interactive previews of the Rixl design system.</p>
      </div>
      <DesignGuides />
      <div className="docs-index-bar">
        <span>{showcases.filter((s) => !s.group).length} components</span>
      </div>
      <ul className="docs-demo-grid">
        {sorted.map((showcase) => (
          <Cell key={showcase.path} showcase={showcase} />
        ))}
      </ul>
    </div>
  );
}

const previews = [
  {title: "Colors", to: "/colors", image: "flare-light"},
  {title: "Glass", to: "/glass", image: "swell"},
  {title: "Typography", to: "/typography", image: null},
] as const;

function DesignGuides() {
  return (
    <nav aria-label="Design guides" className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
      {previews.map(({title, to, image}) => (
        <Link
          key={to}
          to={to}
          className="group relative h-32 overflow-hidden rounded-xl border border-rixl-border bg-rixl-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rixl-focus-ring last:col-span-2 last:h-20 lg:h-44 lg:last:col-span-1 lg:last:h-44"
        >
          {image ? (
            <Artwork name={image} alt="" thumbnail />
          ) : (
            <span
              aria-hidden="true"
              className="absolute end-5 top-1/2 -translate-y-1/2 text-5xl font-semibold tracking-tighter lg:top-5 lg:translate-y-0 lg:text-7xl"
            >
              Aa
            </span>
          )}
          <span
            className="rixl-glass absolute start-3 bottom-3 inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold group-hover:underline group-hover:underline-offset-4"
            data-surface={image ? "original" : "pearl"}
            data-contrast={image === "flare-light" || undefined}
          >
            {title}
            <ArrowRightIcon />
          </span>
        </Link>
      ))}
    </nav>
  );
}

const Cell = memo(function Cell({showcase}: {showcase: Showcase}) {
  return (
    <li className="docs-demo-cell">
      <Link to="/$path" params={{path: showcase.path}} className="docs-demo-caption">
        <span>{showcase.title}</span>
        <ArrowRightIcon />
      </Link>
      <div className="docs-demo-preview">
        <div className="docs-demo-content">
          {showcase.path === "sidebar" ? (
            <div className="docs-mini-shell">
              <div className="docs-mini-sidebar" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="docs-mini-main">
                <SidebarTrigger aria-label="Toggle app sidebar" />
                <span className="text-xs text-rixl-fg-muted">Toggle sidebar</span>
              </div>
            </div>
          ) : (
            <showcase.Showcase />
          )}
        </div>
      </div>
    </li>
  );
});
