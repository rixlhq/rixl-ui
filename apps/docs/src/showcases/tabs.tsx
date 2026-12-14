import {useGlow} from "../hooks/use-glass";
import {Badge} from "@rixl/ui/badge";
import {Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator} from "@rixl/ui/breadcrumb";
import {Button} from "@rixl/ui/button";
import {Tabs, TabsContent, TabsList, TabsTrigger, type TabsProps} from "@rixl/ui/tabs";
import {Group} from "../components/showcase-layout";
import type {Example} from "./registry";

export const path = "tabs";
export const title = "Tabs";
export const description = "Switch between related views in the same space.";
export const notes =
  "Tabbed content built on Base UI Tabs. Hovering an inactive tab changes text intensity only while a single indicator glides across tabs over 300ms. Overflowing tab lists scroll in one row with fade + chevron controls, drag-to-scroll, and smooth scrollIntoView. The overflow buttons are pointer-only affordances: they are aria-hidden and not tabbable, because arrowing between tabs already scrolls the focused tab into view.";

const CLOUDFLARE = ["Overview", "Metrics", "Deployments", "Bindings", "Observability", "Domains", "Access", "Settings"];

export function Showcase() {
  return (
    <Tabs defaultValue="overview" variant="segmented" className="w-full max-w-xs">
      <TabsList aria-label="Demo sections" className="w-full [&_[role=tab]]:flex-1">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      {/* Exiting and entering panels share a cell during the fade. Reserve two lines for narrow previews. */}
      <div className="grid min-h-[2lh] text-sm text-rixl-fg-muted [&>*]:col-start-1 [&>*]:row-start-1">
        <TabsContent value="overview">Everything in your workspace, at a glance.</TabsContent>
        <TabsContent value="activity">You're all caught up. No recent activity.</TabsContent>
        <TabsContent value="settings">Manage your workspace preferences.</TabsContent>
      </div>
    </Tabs>
  );
}

/** A tab row with panels, so every example stays a couple of lines. */
function Row({labels, ...rest}: {labels: string[]} & Partial<TabsProps>) {
  const value = (label: string) => label.toLowerCase().replace(/\s+/g, "-");
  return (
    <Tabs defaultValue={value(labels[0])} {...rest}>
      <TabsList>
        {labels.map((label) => (
          <TabsTrigger key={label} value={value(label)}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {labels.map((label) => (
        <TabsContent key={label} value={value(label)}>
          <p className="text-sm text-rixl-fg-muted">{label} panel</p>
        </TabsContent>
      ))}
    </Tabs>
  );
}

function SlideExample() {
  return (
    <div className="space-y-4">
      <Row labels={CLOUDFLARE} />
      <p className="text-xs text-rixl-fg-muted">
        Hovering an inactive trigger only shifts text intensity (<code className="text-rixl-fg">text-rixl-fg-muted → text-rixl-fg</code>),
        so the travelling pill is the single moving surface across the bar.
      </p>
    </div>
  );
}

function OverflowExample() {
  return (
    <div className="space-y-6">
      <div className="max-w-sm space-y-2">
        <p className="text-xs font-medium text-rixl-fg-muted">
          Segmented overflow (narrow container — use chevrons, drag, or click partially visible tabs)
        </p>
        <Row labels={CLOUDFLARE} variant="segmented" />
      </div>

      <div className="max-w-md space-y-4 rounded-lg border border-rixl-border bg-rixl-bg p-5">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Workers &amp; Pages</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>api-gateway-prod</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h3 className="text-base font-semibold text-rixl-fg">api-gateway-prod</h3>
            <Badge variant="success">Active</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              Visit
            </Button>
          </div>
        </div>

        <Row labels={CLOUDFLARE} variant="underline" />
      </div>
    </div>
  );
}

function AllVariantsExample() {
  return (
    <div className="space-y-6">
      <Group label="Segmented — pill indicator on a muted track">
        <Row labels={["Overview", "Metrics", "Settings"]} variant="segmented" />
      </Group>
      <Group label="Underline — bottom bar for page-level navigation">
        <Row labels={["Overview", "Metrics", "Settings"]} variant="underline" />
      </Group>
      <Group label="Ghost — minimal chrome">
        <Row labels={["Overview", "Metrics", "Settings"]} variant="ghost" />
      </Group>
    </div>
  );
}

function SizesExample() {
  return (
    <div className="space-y-6">
      <Group label="base — 32px triggers">
        <Row labels={["Overview", "Metrics", "Settings"]} size="base" />
      </Group>
      <Group label="sm — 28px triggers, for toolbars and card headers">
        <Row labels={["Overview", "Metrics", "Settings"]} size="sm" />
      </Group>
    </div>
  );
}

function GlassRimExample() {
  const glow = useGlow();
  return <Row rim={glow ? "glow" : undefined} labels={["Videos", "Photos"]} />;
}

export const examples: Example[] = [
  {
    id: "slide",
    title: "Travelling indicator",
    description: "Hover changes text intensity only; clicking glides the single active pill across tabs over 300ms.",
    render: SlideExample,
    code: `<Tabs defaultValue="overview" variant="segmented">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="metrics">Metrics</TabsTrigger>
    <TabsTrigger value="deployments">Deployments</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">Overview panel</TabsContent>
</Tabs>`,
  },
  {
    id: "glass-rim",
    title: "Glass rim",
    description:
      "Hover the selected tab to steer the reflection. Segmented and ghost tabs share the glass indicator. Import @rixl/ui/glass-motion.css after the preset.",
    render: GlassRimExample,
    code: `<Tabs rim="glow" defaultValue="videos">
  <TabsList aria-label="Media">
    <TabsTrigger value="videos">Videos</TabsTrigger>
    <TabsTrigger value="photos">Photos</TabsTrigger>
  </TabsList>
  <TabsContent value="videos">Videos panel</TabsContent>
  <TabsContent value="photos">Photos panel</TabsContent>
</Tabs>`,
  },
  {
    id: "overflow",
    title: "Overflow & page header",
    description:
      "When tabs exceed the container width, TabsList scrolls horizontally with start/end fade controls, mouse drag-to-scroll, and auto-scrollIntoView on click.",
    render: OverflowExample,
  },
  {id: "all-variants", title: "Variants", render: AllVariantsExample},
  {id: "sizes", title: "Sizes", render: SizesExample},
];
