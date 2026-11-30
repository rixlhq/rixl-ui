import {useEffect, useRef} from "react";
import {Link, Outlet, useLocation, useRouter, useRouterState} from "@tanstack/react-router";
import {DirectionProvider} from "@rixl/ui/direction-provider";
import {SidebarInset, SidebarProvider} from "@rixl/ui/sidebar";
import {Toaster} from "@rixl/ui/toaster";
import {Header} from "./header";
import {AppSidebar} from "./sidebar";
import {useDirection} from "../hooks/use-direction";
import {useTheme} from "../hooks/use-theme";
import {legacyHashPath, resolveRoute} from "../routing";
import {NOT_FOUND_TITLE} from "../seo";
import {showcases} from "../showcases/registry";

export function DocsLayout() {
  const [theme, setTheme] = useTheme();
  const [direction, setDirection] = useDirection();
  const router = useRouter();
  const pathname = useLocation({select: (location) => location.pathname});
  const route = resolveRoute(showcases, pathname);
  const active = route.kind === "showcase" ? route.showcase : null;
  const mainRef = useRef<HTMLElement>(null);

  // Hydration keeps the visitor's focus on the static page; only a finished navigation moves it to the new heading.
  const resolvedPath = useRouterState({select: (state) => state.resolvedLocation?.pathname});
  const shownPath = useRef(resolvedPath);
  useEffect(() => {
    if (shownPath.current === resolvedPath) return;
    const firstResolve = shownPath.current === undefined;
    shownPath.current = resolvedPath;
    if (!firstResolve) mainRef.current?.querySelector("h1")?.focus({preventScroll: true});
  }, [resolvedPath]);

  useEffect(() => {
    const redirectLegacyHash = () => {
      const legacy = legacyHashPath(window.location.hash);
      if (legacy) router.history.replace(legacy);
    };
    redirectLegacyHash();
    window.addEventListener("hashchange", redirectLegacyHash);
    return () => window.removeEventListener("hashchange", redirectLegacyHash);
  }, [router]);

  return (
    <DirectionProvider direction={direction}>
      <SidebarProvider defaultOpen className="docs-shell">
        <a
          href="#docs-main"
          onClick={(event) => {
            event.preventDefault();
            document.getElementById("docs-main")?.focus();
          }}
          className="docs-skip-link"
        >
          Skip to content
        </a>
        <AppSidebar showcases={showcases} activePath={route.kind === "home" ? "" : active?.path} />
        <SidebarInset>
          <Header
            theme={theme}
            onThemeChange={setTheme}
            direction={direction}
            onDirectionChange={setDirection}
            active={active}
            home={route.kind === "home"}
          />
          <main ref={mainRef} id="docs-main" className="docs-main" tabIndex={-1}>
            <Outlet />
          </main>
        </SidebarInset>
        <Toaster />
      </SidebarProvider>
    </DirectionProvider>
  );
}

export function NotFound() {
  return (
    <div className="docs-page-heading">
      <title>{NOT_FOUND_TITLE}</title>
      <meta name="robots" content="noindex" />
      <h1 tabIndex={-1}>Page not found</h1>
      <p>
        There is no component at this address. <Link to="/">Browse all components</Link>.
      </p>
    </div>
  );
}
