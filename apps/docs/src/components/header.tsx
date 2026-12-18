import {Link} from "@tanstack/react-router";
import {Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator} from "@rixl/ui/breadcrumb";
import {Separator} from "@rixl/ui/separator";
import {SidebarTrigger, useSidebar} from "@rixl/ui/sidebar";
import {Tabs, TabsList, TabsTrigger} from "@rixl/ui/tabs";
import {ComponentSearch} from "./component-search";
import type {Theme} from "../hooks/use-theme";
import type {Showcase} from "../showcases/registry";
import {MonitorIcon, MoonIcon, SunIcon} from "./icons";

type HeaderProps = {
  theme: Theme;
  onThemeChange: (next: Theme) => void;
  active: Pick<Showcase, "title"> | null;
  /** True on the overview, where the "Components" crumb is the current page. */
  home: boolean;
};

export function Header({theme, onThemeChange, active, home}: HeaderProps) {
  const {open, isMobile} = useSidebar();
  const showTrigger = !open || isMobile;

  return (
    <header className="docs-header">
      <div className="flex min-w-0 items-center gap-3">
        {showTrigger ? (
          <>
            <SidebarTrigger aria-label="Toggle sidebar" shape="circle" className="size-9" />
            {!isMobile ? <Separator orientation="vertical" className="hidden h-4 md:block" /> : null}
          </>
        ) : null}
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              {home ? <BreadcrumbPage>Components</BreadcrumbPage> : <BreadcrumbLink render={<Link to="/" />}>Components</BreadcrumbLink>}
            </BreadcrumbItem>
            {active ? (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{active.title}</BreadcrumbPage>
                </BreadcrumbItem>
              </>
            ) : null}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <ComponentSearch />
        <ThemeToggle theme={theme} onChange={onThemeChange} />
      </div>
    </header>
  );
}

function ThemeToggle({theme, onChange}: {theme: Theme; onChange: (next: Theme) => void}) {
  return (
    <Tabs
      value={theme}
      onValueChange={(value) => {
        if (value === "light" || value === "dark" || value === "system") onChange(value);
      }}
      variant="segmented"
    >
      <TabsList aria-label="Theme">
        <TabsTrigger value="system" aria-label="System theme">
          <MonitorIcon />
        </TabsTrigger>
        <TabsTrigger value="light" aria-label="Light theme">
          <SunIcon />
        </TabsTrigger>
        <TabsTrigger value="dark" aria-label="Dark theme">
          <MoonIcon />
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
