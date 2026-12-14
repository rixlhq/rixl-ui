import {Link} from "@tanstack/react-router";
import {Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator} from "@rixl/ui/breadcrumb";
import {Button} from "@rixl/ui/button";
import {Separator} from "@rixl/ui/separator";
import {SidebarTrigger} from "@rixl/ui/sidebar";
import {Tabs, TabsList, TabsTrigger} from "@rixl/ui/tabs";
import {useGlass} from "../hooks/use-glass";
import {ComponentSearch} from "./component-search";
import type {Direction} from "../hooks/use-direction";
import type {Theme} from "../hooks/use-theme";
import type {Showcase} from "../showcases/registry";
import {MonitorIcon, MoonIcon, SunIcon} from "./icons";

type HeaderProps = {
  theme: Theme;
  onThemeChange: (next: Theme) => void;
  direction: Direction;
  onDirectionChange: (next: Direction) => void;
  active: Pick<Showcase, "title"> | null;
  /** True on the overview, where the "Components" crumb is the current page. */
  home: boolean;
};

export function Header({theme, onThemeChange, direction, onDirectionChange, active, home}: HeaderProps) {
  const {motion, angle} = useGlass();
  return (
    <header className="docs-header">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger aria-label="Toggle sidebar" shape="circle" className="size-9" />
        <Separator orientation="vertical" className="hidden h-4 md:block" />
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

      <div className="docs-glass-options">
        <RimOptions label="Rim motion" {...motion} />
        <RimOptions label="Static rim direction" {...angle} />
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <ComponentSearch />
        <Button
          variant={direction === "rtl" ? "secondary" : "ghost"}
          aria-label="RTL layout"
          aria-pressed={direction === "rtl"}
          onClick={() => onDirectionChange(direction === "rtl" ? "ltr" : "rtl")}
        >
          RTL
        </Button>
        <ThemeToggle theme={theme} onChange={onThemeChange} />
      </div>
    </header>
  );
}

function RimOptions({
  label,
  options,
  value,
  onValueChange,
}: {
  label: string;
  options: string[];
  value: string;
  onValueChange: (next: unknown) => void;
}) {
  return (
    <Tabs size="sm" value={value} onValueChange={onValueChange}>
      <TabsList aria-label={label} className="gap-0">
        {options.map((option) => (
          <TabsTrigger key={option} value={option}>
            {option}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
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
      size="sm"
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
