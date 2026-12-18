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
  {size: "xs", height: 28, use: "Inline edits and row actions"},
  {size: "sm", height: 32, use: "Filters and dense toolbars"},
  {size: "base", height: 36, use: "Forms and navigation (default)"},
  {size: "lg", height: 40, use: "Standalone actions and spacious forms"},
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
      description="Start with 36px controls. Use 32px for dense dashboard rows and match the size of controls that sit together."
    >
      <div className="divide-y divide-rixl-border rounded-xl border border-rixl-border bg-rixl-surface px-4 sm:px-6">
        {scale.map(({size, height, use}) => (
          <section key={size} className="grid items-center gap-4 py-5 xl:grid-cols-[2fr_3fr]">
            <div>
              <h2 className="flex items-baseline gap-3 font-semibold">
                <code>{size}</code>
                <span className="text-sm font-normal text-rixl-fg-muted">{height}px</span>
              </h2>
              <p className="mt-1 text-sm text-rixl-fg-muted">{use}</p>
            </div>
            <SizeExample size={size} />
          </section>
        ))}
      </div>
      <Usage title="Segmented tabs">
        <p>Match the whole switcher to its neighbors. The selected pill sits 2px inside the track. Taller content can expand the row.</p>
        {(["sm", "base"] as const).map((size) => (
          <div key={size} className="flex flex-wrap items-center gap-3 text-rixl-fg">
            <Tabs size={size} defaultValue="grid">
              <TabsList aria-label={`View, ${size}`}>
                <TabsTrigger value="grid">Grid</TabsTrigger>
                <TabsTrigger value="list">List</TabsTrigger>
              </TabsList>
            </Tabs>
            <code>
              {size} · {size === "sm" ? 32 : 36}px
            </code>
          </div>
        ))}
      </Usage>
      <Usage title="Text and touch">
        <p>
          Desktop fields and buttons use 12px text at xs and 14px at larger sizes. Fields use 16px text on narrow screens. Leave space
          around compact actions so touch targets can grow without overlapping.
        </p>
      </Usage>
    </Guide>
  );
}
