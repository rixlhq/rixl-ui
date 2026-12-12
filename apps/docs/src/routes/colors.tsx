import {createFileRoute} from "@tanstack/react-router";
import {CopyBlock} from "@rixl/ui/copy-block";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@rixl/ui/tabs";
import {Artwork, Guide, Usage} from "../components/guide";
import {guidePage, pageHead} from "../seo";

export const Route = createFileRoute("/colors")({
  head: () => pageHead(guidePage("colors")),
  component: Colors,
});

const flare = [
  {name: "Pink", value: "#FF1481", color: "bg-rixl-flare-pink", width: "w-1/6"},
  {name: "Vermilion", value: "#FF4026", color: "bg-rixl-flare-red", width: "w-1/2"},
  {name: "Amber", value: "#FFAB37", color: "bg-rixl-flare-amber", width: "grow"},
];

const neutrals = ["surface", "bg", "surface-muted", "border", "fg-muted", "fg"];

function Palette({mode}: {mode: "light" | "dark"}) {
  return (
    <TabsContent value={mode} className={`${mode} overflow-hidden rounded-xl border border-rixl-border bg-rixl-surface text-rixl-fg`}>
      <div className="relative aspect-[3/2] overflow-hidden sm:aspect-[5/2]">
        <Artwork name={`flare-${mode}`} alt={`Flare on ${mode === "light" ? "white" : "black"}`} />
        <h2 className="absolute left-[5%] top-[8%] text-4xl font-semibold tracking-tighter sm:text-6xl">Flare</h2>
      </div>
      <div className="flex h-2" aria-hidden="true">
        {flare.map(({name, color, width}) => (
          <span key={name} className={`${color} ${width}`} />
        ))}
      </div>
      <div className="grid gap-4 p-4 sm:grid-cols-3 sm:p-6">
        {flare.map(({name, value, color}) => (
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2" key={name}>
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span className={`size-4 rounded-full ${color}`} />
              {name}
            </div>
            <CopyBlock size="sm" text={value} />
          </div>
        ))}
      </div>
      <div className="border-t border-rixl-border p-4 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Interface</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {neutrals.map((token) => (
            <div key={token} className="min-w-0">
              <div className="mb-2 h-14 rounded-md border border-rixl-border" style={{backgroundColor: `var(--rixl-${token})`}} />
              <CopyBlock size="sm" text={token} textToCopy={`var(--rixl-${token})`} />
            </div>
          ))}
        </div>
      </div>
    </TabsContent>
  );
}

function Colors() {
  return (
    <Tabs defaultValue="light" className="block">
      <Guide
        title="Colors"
        description="Compare the same artwork and interface tokens on light and dark surfaces."
        actions={
          <TabsList aria-label="Palette theme">
            <TabsTrigger value="light">Light</TabsTrigger>
            <TabsTrigger value="dark">Dark</TabsTrigger>
          </TabsList>
        }
      >
        <div className="grid [&>*]:col-start-1 [&>*]:row-start-1">
          <Palette mode="light" />
          <Palette mode="dark" />
        </div>
        <Usage title="Brand artwork">
          Use Flare for launch pages and campaign art. Keep the pink edge narrow, let vermilion cover half the ribbon and bring amber into
          the highlights.
        </Usage>
        <Usage title="Interface colors">
          Use neutral controls around photos and video. Reserve red for errors and destructive actions. Copy any interface swatch’s CSS
          variable to let the closest light or dark theme set its value.
        </Usage>
      </Guide>
    </Tabs>
  );
}
