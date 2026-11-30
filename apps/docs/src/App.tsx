import {useEffect, useRef} from "react";
import {DirectionProvider} from "@rixl/ui/direction-provider";
import {SidebarInset, SidebarProvider} from "@rixl/ui/sidebar";
import {Toaster} from "@rixl/ui/toaster";
import {Detail} from "./components/detail";
import {Header} from "./components/header";
import {HomeGrid} from "./components/home-grid";
import {AppSidebar} from "./components/sidebar";
import {useDirection} from "./hooks/use-direction";
import {showcaseHref, useRoute} from "./hooks/use-route";
import {useTheme} from "./hooks/use-theme";
import {showcases} from "./showcases/registry";
import {applyHead, routePage} from "./seo";

/** `location` is the pathname being pre-rendered; the browser reads its own. */
export function App({location}: {location?: string}) {
  const [theme, setTheme] = useTheme();
  const [direction, setDirection] = useDirection();
  const route = useRoute(showcases, location);
  const active = route.kind === "showcase" ? route.showcase : null;
  const mainRef = useRef<HTMLElement>(null);

  // Hydration keeps the visitor's scroll and focus on the static page; only later route changes reset them.
  const shownRoute = useRef(route);
  useEffect(() => {
    applyHead(routePage(route));
    if (shownRoute.current === route) return;
    shownRoute.current = route;
    window.scrollTo({top: 0});
    mainRef.current?.querySelector("h1")?.focus({preventScroll: true});
  }, [route]);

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
            {route.kind === "home" ? <HomeGrid showcases={showcases} /> : null}
            {route.kind === "showcase" ? <Detail key={route.showcase.path} showcase={route.showcase} /> : null}
            {route.kind === "not-found" ? <NotFound /> : null}
          </main>
        </SidebarInset>
        <Toaster />
      </SidebarProvider>
    </DirectionProvider>
  );
}

function NotFound() {
  return (
    <div className="docs-page-heading">
      <h1 tabIndex={-1}>Page not found</h1>
      <p>
        There is no component at this address. <a href={showcaseHref()}>Browse all components</a>.
      </p>
    </div>
  );
}
