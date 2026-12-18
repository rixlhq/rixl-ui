import {Link} from "@tanstack/react-router";
import {memo, useMemo} from "react";
import {Switch} from "@rixl/ui/switch";
import type {Direction} from "../hooks/use-direction";
import {
  Sidebar,
  useSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
} from "@rixl/ui/sidebar";
import {guides} from "../seo";
import {byTitle, type Showcase} from "../showcases/registry";

/** `activePath` is the current showcase's path, `""` on the overview, or undefined on the 404 page. */
export const AppSidebar = memo(function AppSidebar({
  showcases,
  activePath,
  direction,
  onDirectionChange,
}: {
  showcases: Showcase[];
  activePath?: string;
  direction: Direction;
  onDirectionChange: (next: Direction) => void;
}) {
  const {setOpenMobile} = useSidebar();
  const [components, providers] = useMemo(() => {
    const sorted = [...showcases].sort(byTitle);
    return [sorted.filter((s) => !s.group), sorted.filter((s) => s.group === "providers")];
  }, [showcases]);

  return (
    <Sidebar collapsible="offcanvas" aria-label="Components">
      <SidebarHeader className="docs-brand">
        <div className="flex items-center justify-between gap-2">
          <div dir="ltr" className="inline-flex items-center gap-2">
            <a
              href="https://rixl.com"
              className="inline-flex items-center rounded-sm transition-opacity duration-(--rixl-motion-fast) hover:opacity-80"
            >
              <img src="/logos/rixl-wordmark.svg" alt="Rixl" className="h-5 w-auto shrink-0 dark:invert" />
            </a>
            <svg
              viewBox="0 0 10 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              aria-hidden="true"
              className="h-6 w-auto shrink-0 text-rixl-border-strong"
            >
              <path d="M8.5 1 1.5 23" />
            </svg>
            <Link
              to="/"
              aria-label="Rixl UI"
              className="inline-flex items-center rounded-sm text-[1.6875rem] font-medium leading-none tracking-[-0.025em] text-rixl-fg-muted transition-colors duration-(--rixl-motion-fast) hover:text-rixl-fg"
              onClick={() => setOpenMobile(false)}
            >
              UI
            </Link>
          </div>
          <SidebarTrigger aria-label="Collapse sidebar" shape="circle" className="size-8 text-rixl-fg-muted hover:text-rixl-fg" />
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={activePath === ""}
                  render={
                    <Link
                      to="/"
                      aria-label="Overview"
                      aria-current={activePath === "" ? "page" : undefined}
                      onClick={() => setOpenMobile(false)}
                    />
                  }
                >
                  Overview
                </SidebarMenuButton>
              </SidebarMenuItem>
              {guides.map(({path, title}) => (
                <SidebarMenuItem key={path}>
                  <SidebarMenuButton
                    isActive={activePath === path}
                    render={
                      <Link to={`/${path}`} aria-current={activePath === path ? "page" : undefined} onClick={() => setOpenMobile(false)} />
                    }
                  >
                    {title}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <NavGroup label="Components" items={components} activePath={activePath} onNavigate={() => setOpenMobile(false)} />
        <NavGroup label="Providers" items={providers} activePath={activePath} onNavigate={() => setOpenMobile(false)} />
      </SidebarContent>

      <SidebarFooter className="docs-sidebar-footer">
        <Switch
          label="Right-to-left layout"
          controlFirst={false}
          checked={direction === "rtl"}
          onCheckedChange={(checked) => onDirectionChange(checked ? "rtl" : "ltr")}
        />
      </SidebarFooter>
      <SidebarRail aria-label="Toggle sidebar" />
    </Sidebar>
  );
});

function NavGroup({label, items, activePath, onNavigate}: {label: string; items: Showcase[]; activePath?: string; onNavigate: () => void}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((s) => (
            <SidebarMenuItem key={s.path}>
              <SidebarMenuButton
                isActive={s.path === activePath}
                render={
                  <Link
                    to="/$path"
                    params={{path: s.path}}
                    activeOptions={{exact: true}}
                    aria-label={s.title}
                    aria-current={s.path === activePath ? "page" : undefined}
                    onClick={onNavigate}
                  />
                }
              >
                {s.title}
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
