import {useGlow} from "../hooks/use-glass";
import {Button} from "@rixl/ui/button";
import type {ControlValue, Example} from "./registry";
import {Group} from "../components/showcase-layout";

export const path = "button";
export const title = "Button";
export const description = "Trigger an action or navigate to another page.";
export const notes =
  "Primary action primitive. Six variants, four sizes, three shapes, an icon, a tooltip title, token-driven press feedback, and a loading state.";

export function Showcase() {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2">
        <Button>
          Continue <span aria-hidden="true">→</span>
        </Button>
        <Button variant="secondary">Cancel</Button>
      </div>
      <Button variant="ghost" size="sm">
        Learn more
      </Button>
    </div>
  );
}

function PressExample() {
  return (
    <div className="space-y-6">
      <Group label="Press and hold to compare fills">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="secondary-destructive">Remove</Button>
        <Button variant="ghost">Ghost</Button>
      </Group>

      <Group label="Amplitude by size — lg presses shallower so the travel reads the same">
        <Button size="sm">Small · 0.97</Button>
        <Button>Base · 0.97</Button>
        <Button size="lg">Large · 0.98</Button>
      </Group>

      <p className="text-sm text-rixl-fg-muted">
        Press scale comes from <code className="text-rixl-fg">--rixl-press-scale</code>, shared by every pressable component so a button,
        tab and checkbox depress by the same amount. Change it once and the whole system follows. Under{" "}
        <code className="text-rixl-fg">prefers-reduced-motion</code> the transform is dropped and the colour and shadow changes remain, so
        the press stays legible without movement.
      </p>
    </div>
  );
}

function VariantGridExample() {
  return (
    <Group>
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="secondary-destructive">Secondary destructive</Button>
    </Group>
  );
}

function SizesExample() {
  return (
    <div className="space-y-6">
      <Group label="Sizes">
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button size="base">Base</Button>
        <Button size="lg">Large</Button>
      </Group>
      <Group label="Square — one box per size, for icon-only buttons">
        <Button shape="square" size="xs" variant="ghost" aria-label="Search">
          <SearchIcon />
        </Button>
        <Button shape="square" size="sm" variant="outline" aria-label="Search">
          <SearchIcon />
        </Button>
        <Button shape="square" aria-label="Search">
          <SearchIcon />
        </Button>
        <Button shape="square" size="lg" aria-label="Search">
          <SearchIcon />
        </Button>
      </Group>
      <Group label="Circle">
        <Button shape="circle" variant="outline" aria-label="Add">
          <PlusIcon />
        </Button>
        <Button shape="circle" aria-label="Add">
          <PlusIcon />
        </Button>
      </Group>
    </div>
  );
}

function IconExample() {
  return (
    <div className="space-y-6">
      <Group label="Icon — a component or a node, rendered before the label">
        <Button icon={PlusIcon}>Create project</Button>
        <Button variant="outline" icon={<SearchIcon />}>
          Search
        </Button>
      </Group>
      <Group label="Icon only — square or circle, named with aria-label">
        <Button shape="square" variant="outline" icon={SearchIcon} aria-label="Search" />
        <Button shape="circle" icon={PlusIcon} aria-label="Add" />
      </Group>
      <Group label="Loading — the spinner replaces the icon">
        <Button icon={PlusIcon} loading>
          Creating
        </Button>
      </Group>
    </div>
  );
}

function TitleExample() {
  return (
    <Group label="Title — a tooltip, and the accessible name of an icon-only button">
      <Button shape="square" variant="outline" icon={SearchIcon} title="Search" />
      <Button variant="secondary" title="Create a project in the current workspace" icon={PlusIcon}>
        Create
      </Button>
      <Button variant="outline" title="Available on the Pro plan" disabled>
        Upgrade
      </Button>
    </Group>
  );
}

function StatesExample({state}: {state: Record<string, ControlValue>}) {
  const loading = Boolean(state.loading);
  return (
    <div className="space-y-6">
      <Group label="Toggle loading to compare the button widths">
        <Button loading={loading}>Save changes</Button>
        <Button variant="secondary" icon={PlusIcon} loading={loading}>
          Create
        </Button>
        <Button variant="outline">Cancel</Button>
      </Group>
      <Group label="Disabled">
        <Button disabled>Disabled</Button>
        <Button variant="destructive" disabled>
          Delete
        </Button>
        <Button variant="outline" disabled>
          Outline
        </Button>
      </Group>
      <Group label="Focus — tab into these, the ring is a 3px token-coloured halo">
        <Button>Tab to me</Button>
        <Button variant="destructive">Then me</Button>
        <Button variant="outline">And me</Button>
      </Group>
      <p className="text-sm text-rixl-fg-muted">
        Keyboard focus is drawn with <code className="text-rixl-fg">focus-visible</code>, so it appears for keyboard users without ringing
        on every mouse click. Destructive carries its own ring colour.
      </p>
    </div>
  );
}

function PolymorphicExample() {
  return (
    <Group label="Polymorphic (render={<a/>})">
      <Button render={<a href="https://rixl.com" target="_blank" rel="noreferrer" aria-label="Open rixl.com" />} variant="ghost">
        Open rixl.com
      </Button>
      <Button
        render={<a href="https://rixl.com" target="_blank" rel="noreferrer" aria-label="Anchor styled as button" />}
        variant="outline"
      >
        <PlusIcon /> Anchor styled as button
      </Button>
    </Group>
  );
}

function GlassRimExample() {
  const glow = useGlow();
  return (
    <Group>
      <Button variant="secondary" rim="static">
        Static
      </Button>
      <Button variant="secondary" rim={glow ? "glow" : undefined}>
        Glow
      </Button>
      <Button variant="secondary" rim={glow ? "sweep" : undefined}>
        Sweep
      </Button>
    </Group>
  );
}

export const examples: Example[] = [
  {
    id: "variants",
    title: "Variants",
    description: "Secondary uses a soft fill for a supporting action. Outline keeps the page colour and draws a border.",
    render: VariantGridExample,
    code: `<Button>Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Destructive</Button>
<Button variant="secondary-destructive">Secondary destructive</Button>`,
  },
  {
    id: "glass-rim",
    title: "Glass rim",
    description:
      "Primary and secondary buttons use glass by default. Hover to compare reflections. Import @rixl/ui/glass-motion.css after the preset.",
    render: GlassRimExample,
    code: `<Button variant="secondary">Static</Button>
<Button variant="secondary" rim="glow">Glow</Button>
<Button variant="secondary" rim="sweep">Sweep</Button>`,
  },
  {
    id: "press",
    title: "Press & motion",
    description: "Hover, then hold Remove. Its red text stays distinct as the secondary fill darkens or lightens.",
    render: PressExample,
    code: `/* preset.css — shared by every pressable component */
--rixl-press-scale: 0.97;
--rixl-press-scale-lg: 0.98;

/* button.tsx */
active:scale-[var(--rixl-press-scale)]
motion-reduce:active:scale-100
shadow-xs active:shadow-none
transition-[scale,background-color,box-shadow,border-color,color]
duration-(--rixl-motion-fast) ease-out`,
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "Four sizes, plus square and circle shapes for icon-only buttons.",
    render: SizesExample,
    code: `<Button size="xs">Extra small</Button>
<Button size="sm">Small</Button>
<Button size="base">Base</Button>
<Button size="lg">Large</Button>
<Button shape="square" aria-label="Search"><SearchIcon /></Button>
<Button shape="square" size="sm" aria-label="Search"><SearchIcon /></Button>
<Button shape="circle" aria-label="Add"><PlusIcon /></Button>`,
  },
  {
    id: "icon",
    title: "Icon",
    description: "Pass an icon component or a node; it renders before the label and gives way to the spinner while loading.",
    render: IconExample,
    code: `<Button icon={PlusIcon}>Create project</Button>
<Button variant="outline" icon={<SearchIcon />}>Search</Button>
<Button shape="square" icon={SearchIcon} aria-label="Search" />
<Button icon={PlusIcon} loading>Creating</Button>`,
  },
  {
    id: "title",
    title: "Title",
    description:
      "Wraps the button in a tooltip. A string title also names a button that has no text, and a disabled button keeps its tooltip.",
    render: TitleExample,
    code: `<Button shape="square" icon={SearchIcon} title="Search" />
<Button icon={PlusIcon} title="Create a project in the current workspace">Create</Button>
<Button title="Available on the Pro plan" disabled>Upgrade</Button>`,
  },
  {
    id: "states",
    title: "States",
    render: StatesExample,
    controls: [{name: "loading", label: "Loading", type: "boolean", defaultValue: true}],
    code: `<Button loading={loading}>Save changes</Button>
<Button variant="secondary" icon={PlusIcon} loading={loading}>Create</Button>
<Button variant="outline">Cancel</Button>
<Button disabled>Disabled</Button>
<Button variant="destructive" disabled>
  Delete
</Button>`,
  },
  {
    id: "polymorphic",
    title: "Polymorphic",
    description: "Render as a different element while keeping button styling.",
    render: PolymorphicExample,
    code: `<Button render={<a href="https://rixl.com" />} variant="ghost">
  Open rixl.com
</Button>`,
  },
];

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
