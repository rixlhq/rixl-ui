import {useState} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {Badge} from "@rixl/ui/badge";
import {Button} from "@rixl/ui/button";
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

type Material = {"data-rim": string; "data-surface": string; "data-contrast"?: boolean};

function Glow({rim}: {rim: string}) {
  if (rim !== "glow") return null;
  return (
    <>
      <span className="rixl-cw" aria-hidden="true" />
      <span className="rixl-ccw" aria-hidden="true" />
    </>
  );
}

function Options({
  label,
  choices,
  value,
  onChange,
  rim,
}: {
  label: string;
  choices: string[];
  value: string;
  onChange: (value: string) => void;
  rim: string;
}) {
  return (
    <Tabs size="sm" value={value} onValueChange={onChange} className="flex-row items-center">
      <span className="hidden text-sm font-medium text-rixl-fg-muted sm:inline">{label}</span>
      <TabsList aria-label={label} data-rim={rim}>
        {choices.map((choice) => (
          <TabsTrigger key={choice} value={choice.toLowerCase()}>
            {choice}
            <Glow rim={rim} />
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

function Cover({frame, material, onPlay}: {frame: Frame; material: Material; onPlay: () => void}) {
  const rim = material["data-rim"];
  return (
    <div className="rixl-clear aspect-[3/2] w-full sm:aspect-[5/2]" data-rim={rim}>
      <Artwork name={frame.name.toLowerCase()} alt={frame.alt} />
      <Glow rim={rim} />
      <Badge className="rixl-glass absolute start-4 top-4 border-0 px-3 py-1 font-mono" {...material}>
        00:18
        <Glow rim={rim} />
      </Badge>
      <Button className="rixl-glass absolute bottom-4 start-4 h-11 px-5" {...material} onClick={onPlay}>
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M3 2.8a1 1 0 0 1 1.5-.86l9 5.2a1 1 0 0 1 0 1.72l-9 5.2a1 1 0 0 1-1.5-.86Z" />
        </svg>
        Play reel
        <Glow rim={rim} />
      </Button>
    </div>
  );
}

function Frames({selected, material, onSelect}: {selected: Frame; material: Material; onSelect: (frame: Frame) => void}) {
  const rim = material["data-rim"];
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
            data-rim={active ? rim : undefined}
            className={`relative aspect-[3/2] h-auto w-full overflow-hidden rounded-md p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rixl-focus-ring ${active ? "rixl-clear [--rixl-corner:var(--rixl-radius-md)]" : ""}`}
            onClick={() => onSelect(frame)}
          >
            <Artwork name={frame.name.toLowerCase()} alt="" thumbnail />
            {active && (
              <>
                <Glow rim={rim} />
                <span className="rixl-glass absolute start-1.5 top-1.5 grid size-6 place-items-center" {...material}>
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="m3 8 3 3 7-7" />
                  </svg>
                  <Glow rim={rim} />
                </span>
              </>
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
  const [surface, setSurface] = useState("original");
  const [rim, setRim] = useState("static");
  const canTint = !opaque && surface === "original";
  const material = {"data-surface": surface, "data-rim": rim, "data-contrast": (canTint && contrast) || undefined};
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
          <Button className="rixl-glass" data-surface="pearl" data-rim={rim} onClick={() => selectCover(frames[0])}>
            Reset cover
            <Glow rim={rim} />
          </Button>
        </div>
      </div>
      <Usage title="Original">
        <p>
          Import the preset after Tailwind. Use the transparent 40 px filter over media. On bright or changing footage, add{" "}
          <code>data-contrast</code> for a dark tint behind white text and icons.
        </p>
        <CopyBlock text={'<Button className="rixl-glass" data-surface="original">Play</Button>'} />
      </Usage>
      <Usage title="Pearl">
        <p>The reset button and selected tabs use a 22 px blur and a neutral fill. Both fill and ink follow the surrounding theme.</p>
        <CopyBlock text={'<Button className="rixl-glass" data-surface="pearl">Reset cover</Button>'} />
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
        <p>Sweep moves the light across the rim once on hover. Glow follows the pointer around the edge using two CSS hover regions.</p>
        <CopyBlock text={'<Badge className="rixl-glass" data-rim="sweep">Live</Badge>'} />
        <CopyBlock
          text={
            '<Button className="rixl-glass" data-rim="glow">\n  Play\n  <span className="rixl-cw" aria-hidden="true" />\n  <span className="rixl-ccw" aria-hidden="true" />\n</Button>'
          }
        />
        <p>
          For tabs, set <code>data-rim</code> on TabsList and put Glow’s spans inside each TabsTrigger. Motion requires a fine pointer and
          respects reduced motion.
        </p>
        <p>
          Set <code>data-opaque</code> on a material or its container for solid controls and selection edges. Reduced transparency and
          forced colors apply this automatically.
        </p>
      </Usage>
    </Guide>
  );
}
