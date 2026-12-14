import {useState} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {Badge} from "@rixl/ui/badge";
import {Button} from "@rixl/ui/button";
import {CopyBlock} from "@rixl/ui/copy-block";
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

function Cover({frame, onPlay}: {frame: Frame; onPlay: () => void}) {
  return (
    <div className="rixl-clear aspect-[3/2] w-full sm:aspect-[5/2]">
      <Artwork name={frame.name.toLowerCase()} alt={frame.alt} />
      <Badge className="absolute start-4 top-4 border-0 px-3 py-1 font-mono" glass>
        00:18
      </Badge>
      <Button className="absolute bottom-4 start-4 h-11 px-5" glass rim="glow" onClick={onPlay}>
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M3 2.8a1 1 0 0 1 1.5-.86l9 5.2a1 1 0 0 1 0 1.72l-9 5.2a1 1 0 0 1-1.5-.86Z" />
        </svg>
        Play reel
      </Button>
    </div>
  );
}

function Frames({selected, onSelect}: {selected: Frame; onSelect: (frame: Frame) => void}) {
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
            className={`relative aspect-[3/2] h-auto w-full overflow-hidden rounded-md p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rixl-focus-ring ${active ? "rixl-clear [--rixl-corner:var(--rixl-radius-md)]" : ""}`}
            onClick={() => onSelect(frame)}
          >
            <Artwork name={frame.name.toLowerCase()} alt="" thumbnail />
            {active && (
              <Badge aria-hidden="true" className="absolute start-1.5 top-1.5 size-6 border-0 p-0 [&>svg]:size-4" glass>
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
  function selectCover(next: Frame) {
    setFrame(next);
    setView("cover");
  }
  return (
    <Guide title="Glass" description="See how the same glass controls read over dark streets, bright snow and moving water.">
      <div data-rim="hover">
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
          <Cover frame={frame} onPlay={() => setView("reel")} />
        )}
        {view === "error" && (
          <p role="alert" className="mt-3 text-sm text-rixl-danger">
            The reel could not load. Try playing it again.
          </p>
        )}
        <Frames selected={frame} onSelect={selectCover} />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-rixl-fg-muted">
            Cover · <strong className="text-rixl-fg">{frame.name}</strong>
          </p>
          <Button variant="secondary" onClick={() => selectCover(frames[0])}>
            Reset cover
          </Button>
        </div>
      </div>
      <Usage title="Controls">
        <p>
          Secondary buttons, selected tabs and fields use glass by default. Add <code>glass</code> to a badge or another button variant to
          use the same surface.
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
          Set <code>data-rim="hover"</code> on a section to sweep each glass edge once on hover. Try Reset cover above. Native inputs and
          text areas need browser support for <code>background-clip: border-area</code>.
        </p>
        <CopyBlock text={'<section data-rim="hover">{controls}</section>'} />
        <p>
          Move across Play reel to steer Glow around the button. Button, Badge and Tabs add the hover regions automatically. Use{" "}
          <code>rim="static"</code> to keep an individual edge still.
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
