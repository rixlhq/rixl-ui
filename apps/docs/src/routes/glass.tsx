import {useState} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {Badge} from "@rixl/ui/badge";
import {Button, GlassLayers} from "@rixl/ui/button";
import {CopyBlock} from "@rixl/ui/copy-block";
import {GlassControls} from "../components/glass-controls";
import {useGlow} from "../hooks/use-glass";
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

type Motion = {rim?: "glow"};

function Cover({frame, onPlay, rim}: Motion & {frame: Frame; onPlay: () => void}) {
  return (
    <div className="rixl-clear aspect-[3/2] w-full sm:aspect-[5/2]" data-rim={rim}>
      <Artwork name={frame.name.toLowerCase()} alt={frame.alt} />
      <GlassLayers rim={rim} />
      <Badge className="absolute start-4 top-4 border-0 px-3 py-1 font-mono" glass rim={rim}>
        00:18
      </Badge>
      <Button className="absolute bottom-4 start-4 h-11 px-5" glass rim={rim} onClick={onPlay}>
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M3 2.8a1 1 0 0 1 1.5-.86l9 5.2a1 1 0 0 1 0 1.72l-9 5.2a1 1 0 0 1-1.5-.86Z" />
        </svg>
        Play reel
      </Button>
    </div>
  );
}

function Frames({selected, onSelect, rim}: Motion & {selected: Frame; onSelect: (frame: Frame) => void}) {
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
            rim={active ? rim : undefined}
            className={`relative aspect-[3/2] h-auto w-full overflow-hidden rounded-md p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rixl-focus-ring ${active ? "rixl-clear [--rixl-corner:var(--rixl-radius-md)]" : ""}`}
            onClick={() => onSelect(frame)}
          >
            <Artwork name={frame.name.toLowerCase()} alt="" thumbnail />
            {active && (
              <Badge aria-hidden="true" className="absolute start-1.5 top-1.5 size-6 border-0 p-0 [&>svg]:size-4" glass rim={rim}>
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
  const rim = useGlow() ? "glow" : undefined;
  const [frame, setFrame] = useState(frames[0]);
  const [view, setView] = useState<"cover" | "reel" | "error">("cover");
  function selectCover(next: Frame) {
    setFrame(next);
    setView("cover");
  }
  return (
    <Guide title="Glass" description="Compare the rim on form controls, pagination and media.">
      <GlassControls />
      <div className="mt-8">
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
          <Cover rim={rim} frame={frame} onPlay={() => setView("reel")} />
        )}
        {view === "error" && (
          <p role="alert" className="mt-3 text-sm text-rixl-danger">
            The reel could not load. Try playing it again.
          </p>
        )}
        <Frames rim={rim} selected={frame} onSelect={selectCover} />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-rixl-fg-muted">
            Cover · <strong className="text-rixl-fg">{frame.name}</strong>
          </p>
          <Button variant="secondary" rim={rim} onClick={() => selectCover(frames[0])}>
            Reset cover
          </Button>
        </div>
      </div>
      <Usage title="Controls">
        <p>
          Primary buttons use a contrasting glass tint. Secondary buttons, selected tabs and fields use neutral glass. Set{" "}
          <code>glass={"{false}"}</code> on a button for a flat fill.
        </p>
        <CopyBlock text={"<Button glass>Play</Button>\n<Badge glass>Live</Badge>"} />
      </Usage>
      <Usage title="Clear">
        <p>
          Apply Clear to the selected frame. Keep the photo rectangular inside it. Set <code>--rixl-corner</code> to adjust the corner
          radius and inward fade. The static rim stays one pixel wide.
        </p>
        <CopyBlock
          text={'<Button variant="ghost" size={null} className="rixl-clear [--rixl-corner:10px] p-0" aria-pressed>{cover}</Button>'}
        />
      </Usage>
      <Usage title="Rim motion">
        <p>The preset draws a static reflection around the edge. For motion, import the optional stylesheet after the preset.</p>
        <CopyBlock text={'@import "@rixl/ui/glass-motion.css";'} />
        <p>
          Glow rotates the static rim. Move the pointer around Reset cover to steer it. Hold still and the reflection pauses when it reaches
          you. Sweep makes one pass on hover. Button, Badge and Tabs add the hover regions automatically. The docs header lets you preview
          pointer tracking on fields. Page-wide also turns nearby reflections toward the pointer and lets them settle as you move away.
        </p>
        <CopyBlock text={'<Button glass rim="glow">Play</Button>\n<Badge glass rim="sweep">Live</Badge>\n<Tabs rim="glow">{tabs}</Tabs>'} />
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
