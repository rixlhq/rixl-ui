import {useState} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {Badge} from "@rixl/ui/badge";
import {Button, GlassLayers, type GlassRim} from "@rixl/ui/button";
import {CopyBlock} from "@rixl/ui/copy-block";
import {Tabs, TabsList, TabsTrigger} from "@rixl/ui/tabs";
import {Switch} from "@rixl/ui/switch";
import {Artwork, Guide, Usage} from "../components/guide";
import {guidePage, pageHead} from "../seo";

export const Route = createFileRoute("/glass")({
  head: () => pageHead(guidePage("glass")),
  component: Glass,
});

const frames = [
  {name: "Swell", alt: "A surfer inside a curling wave"},
  {name: "Veil", alt: "A dancer trailing red fabric across the sand"},
  {name: "Alpine", alt: "A skier tracing a curve through fresh snow"},
  {name: "Night", alt: "City lights reflected on a wet street"},
  {name: "Sprint", alt: "A runner in a blue jacket"},
  {name: "Citrus", alt: "Lemons in a splash of water"},
];

type Frame = (typeof frames)[number];

type Material = {glass: "original" | "pearl"; rim: GlassRim; "data-contrast"?: boolean};

function Options<T extends string>({
  label,
  choices,
  value,
  onChange,
  rim,
}: {
  label: string;
  choices: string[];
  value: T;
  onChange: (value: T) => void;
  rim: GlassRim;
}) {
  return (
    <Tabs rim={rim} size="sm" value={value} onValueChange={onChange} className="flex-row items-center">
      <span className="hidden text-sm font-medium text-rixl-fg-muted sm:inline">{label}</span>
      <TabsList aria-label={label}>
        {choices.map((choice) => (
          <TabsTrigger key={choice} value={choice.toLowerCase()}>
            {choice}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

function Cover({frame, material, onPlay}: {frame: Frame; material: Material; onPlay: () => void}) {
  return (
    <div className="rixl-clear aspect-[3/2] w-full sm:aspect-[5/2]" data-rim={material.rim}>
      <Artwork name={frame.name.toLowerCase()} alt={frame.alt} />
      <GlassLayers rim={material.rim} />
      <Badge className="absolute start-4 top-4 border-0 px-3 py-1 font-mono" {...material}>
        00:18
      </Badge>
      <Button className="absolute bottom-4 start-4 h-11 px-5" {...material} onClick={onPlay}>
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M3 2.8a1 1 0 0 1 1.5-.86l9 5.2a1 1 0 0 1 0 1.72l-9 5.2a1 1 0 0 1-1.5-.86Z" />
        </svg>
        Play reel
      </Button>
    </div>
  );
}

function Frames({selected, material, onSelect}: {selected: Frame; material: Material; onSelect: (frame: Frame) => void}) {
  return (
    <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
      {frames.map((frame) => {
        const active = frame === selected;
        return (
          <Button
            key={frame.name}
            variant="ghost"
            size={null}
            aria-pressed={active}
            aria-label={frame.name}
            rim={active ? material.rim : undefined}
            className={`relative aspect-[3/2] h-auto w-full overflow-hidden rounded-md p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rixl-focus-ring ${active ? "rixl-clear [--rixl-corner:var(--rixl-radius-md)]" : ""}`}
            onClick={() => onSelect(frame)}
          >
            <Artwork name={frame.name.toLowerCase()} alt="" thumbnail />
            {active && (
              <Badge aria-hidden="true" className="absolute start-1.5 top-1.5 size-6 border-0 p-0 [&>svg]:size-4" {...material}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="m3 8 3 3 7-7" />
                </svg>
              </Badge>
            )}
          </Button>
        );
      })}
    </div>
  );
}

function focusReel(video: HTMLVideoElement | null) {
  video?.focus({preventScroll: true});
}

function Glass() {
  const [frame, setFrame] = useState(frames[0]);
  const [view, setView] = useState<"cover" | "reel" | "error">("cover");
  const [opaque, setOpaque] = useState(false);
  const [contrast, setContrast] = useState(false);
  const [surface, setSurface] = useState<Material["glass"]>("original");
  const [rim, setRim] = useState<GlassRim>("static");
  const canTint = !opaque && surface === "original";
  const material = {glass: surface, rim, "data-contrast": (canTint && contrast) || undefined};
  function selectCover(next: Frame) {
    setFrame(next);
    setView("cover");
  }
  return (
    <Guide title="Glass" description="Compare controls on the same frame, from deep shadows to bright snow.">
      <div data-opaque={opaque || undefined}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Options label="Surface" choices={["Original", "Pearl"]} value={surface} onChange={setSurface} rim={rim} />
          <Options label="Rim" choices={["Static", "Glow", "Sweep"]} value={rim} onChange={setRim} rim={rim} />
          <div className="flex items-center gap-4">
            <Switch label="Contrast" checked={canTint && contrast} disabled={!canTint} onCheckedChange={setContrast} />
            <Switch label="Opaque" checked={opaque} onCheckedChange={setOpaque} />
          </div>
        </div>
        {view === "reel" ? (
          <video
            className="aspect-video w-full rounded-xl bg-black"
            aria-label="Silent reel of the six cover scenes"
            src="/return/glass-reel.mp4"
            ref={focusReel}
            controls
            muted
            playsInline
            autoPlay
            onError={() => setView("error")}
          />
        ) : (
          <Cover frame={frame} material={material} onPlay={() => setView("reel")} />
        )}
        {view === "error" && (
          <p role="alert" className="mt-3 text-sm text-rixl-danger">
            The reel could not load. Try playing it again.
          </p>
        )}
        <Frames selected={frame} material={material} onSelect={selectCover} />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-rixl-fg-muted">
            Cover · <strong className="text-rixl-fg">{frame.name}</strong>
          </p>
          <Button variant="secondary" rim={rim} onClick={() => selectCover(frames[0])}>
            Reset cover
          </Button>
        </div>
      </div>
      <Usage title="Original">
        <p>
          Import the preset after Tailwind. Use the transparent 40 px filter over media. On bright or changing footage, add{" "}
          <code>data-contrast</code> for a dark tint behind white text and icons.
        </p>
        <CopyBlock text={'<Button glass="original">Play</Button>'} />
      </Usage>
      <Usage title="Pearl">
        <p>
          Secondary buttons and selected tabs use a 22 px blur with theme-aware fill and ink. Pass <code>{"glass={false}"}</code> for a flat
          secondary button.
        </p>
        <CopyBlock text={'<Button variant="secondary">Reset cover</Button>'} />
      </Usage>
      <Usage title="Clear">
        <p>
          Apply Clear to the selected frame. Keep the photo rectangular inside it. The frame clips the corners and scales the inward fade
          and rim with <code>--rixl-corner</code>.
        </p>
        <CopyBlock
          text={'<Button variant="ghost" size={null} className="rixl-clear [--rixl-corner:10px] p-0" aria-pressed>{cover}</Button>'}
        />
      </Usage>
      <Usage title="Rim motion">
        <p>Static uses the preset’s vertical white reflection. For motion, import the optional stylesheet after the preset.</p>
        <CopyBlock text={'@import "@rixl/ui/glass-motion.css";'} />
        <p>
          Hover to sweep the light across the edge once, or choose Glow to steer it around the rim. Button, Badge and Tabs add the hover
          regions automatically.
        </p>
        <CopyBlock
          text={
            '<Button glass="original" rim="glow">Play</Button>\n<Badge glass="pearl" rim="sweep">Live</Badge>\n<Tabs rim="glow">{tabs}</Tabs>'
          }
        />
        <p>
          On custom elements, use <code>data-rim</code> and import <code>GlassLayers</code> from <code>@rixl/ui/button</code>. Motion
          requires a fine pointer and respects reduced motion.
        </p>
        <CopyBlock text={'<div className="rixl-clear" data-rim={rim}>\n  {cover}\n  <GlassLayers rim={rim} />\n</div>'} />
        <p>
          Set <code>data-opaque</code> on a material or its container for solid controls and selection edges. Reduced transparency and
          forced colors apply this automatically.
        </p>
      </Usage>
    </Guide>
  );
}
