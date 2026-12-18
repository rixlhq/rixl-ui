import {useState} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {Button} from "@rixl/ui/button";
import {Input} from "@rixl/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@rixl/ui/select";
import {Tabs, TabsList, TabsTrigger} from "@rixl/ui/tabs";
import {Guide, Usage} from "../components/guide";
import {guidePage, pageHead} from "../seo";

export const Route = createFileRoute("/sizes")({
  head: () => pageHead(guidePage("sizes")),
  component: Sizes,
});

const scale = [
  {size: "xs", rem: 1.75, use: "Inline edits and row actions"},
  {size: "sm", rem: 2, use: "Filters and dense toolbars"},
  {size: "base", rem: 2.25, use: "Forms and navigation (default)"},
  {size: "lg", rem: 2.5, use: "Standalone actions and spacious forms"},
] as const;

function SizeExample({size}: {size: (typeof scale)[number]["size"]}) {
  const [status, setStatus] = useState("Draft");
  return (
    <form className="flex flex-wrap items-center gap-2" onSubmit={(event) => event.preventDefault()} onReset={() => setStatus("Draft")}>
      <Input size={size} aria-label={`Project name, ${size}`} defaultValue="Studio" className="flex-1 basis-20 max-[375px]:basis-full" />
      <Select value={status} onValueChange={(value) => setStatus(value ?? "Draft")}>
        <SelectTrigger size={size} aria-label={`Status, ${size}`} className="w-24 sm:w-28">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Draft">Draft</SelectItem>
          <SelectItem value="Live">Live</SelectItem>
        </SelectContent>
      </Select>
      <Button type="reset" size={size} variant="secondary">
        Reset
      </Button>
    </form>
  );
}

function Sizes() {
  return (
    <Guide
      title="Sizes"
      description="Start with base for forms and sm for dense dashboard rows. Heights scale with the root font size. Pixel examples assume a 16px root."
    >
      <div className="divide-y divide-rixl-border rounded-xl border border-rixl-border bg-rixl-surface px-4 sm:px-6">
        {scale.map(({size, rem, use}) => (
          <section key={size} className="grid items-center gap-4 py-5 xl:grid-cols-[2fr_3fr]">
            <div>
              <h2 className="flex items-baseline gap-3 font-semibold">
                <code>{size}</code>
                <span className="text-sm font-normal text-rixl-fg-muted">
                  {rem}rem · {rem * 16}px
                </span>
              </h2>
              <p className="mt-1 text-sm text-rixl-fg-muted">{use}</p>
            </div>
            <SizeExample size={size} />
          </section>
        ))}
      </div>
      <Usage title="Spacing">
        <p>
          One Tailwind step is 0.25rem. Use <code>gap-1</code> between related icons, <code>gap-2</code> between controls and{" "}
          <code>gap-4</code> between groups. A half step works for tight insets.
        </p>
      </Usage>
      <Usage title="Segmented tabs">
        <p>
          Match the whole switcher to its neighbors. The pill sits 0.125rem inside the track on each side. Taller content can expand the
          row.
        </p>
        {scale
          .filter((entry) => entry.size === "sm" || entry.size === "base")
          .map(({size, rem}) => (
            <div key={size} className="flex flex-wrap items-center gap-3 text-rixl-fg">
              <Tabs size={size} defaultValue="grid">
                <TabsList aria-label={`View, ${size}`}>
                  <TabsTrigger value="grid">Grid</TabsTrigger>
                  <TabsTrigger value="list">List</TabsTrigger>
                </TabsList>
              </Tabs>
              <code>
                {size} · {rem}rem
              </code>
            </div>
          ))}
      </Usage>
      <Usage title="Text and touch">
        <p>
          Desktop fields and buttons use 0.75rem text at xs and 0.875rem at larger sizes. Fields use 1rem text on narrow screens. Leave
          space around compact actions so touch targets can grow without overlapping.
        </p>
      </Usage>
    </Guide>
  );
}
