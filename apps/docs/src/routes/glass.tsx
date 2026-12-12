import {useState} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {Badge} from "@rixl/ui/badge";
import {Button} from "@rixl/ui/button";
import {CopyBlock} from "@rixl/ui/copy-block";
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

function Cover({frame, opaque, onPlay}: {frame: Frame; opaque?: boolean; onPlay: () => void}) {
  return (
    <>
      <Artwork name={frame.name.toLowerCase()} alt={frame.alt} />
      <Badge className="rixl-glass absolute start-4 top-4 border-0 px-3 py-1 font-mono" data-surface="original" data-opaque={opaque}>
        00:18
      </Badge>
      <Button className="rixl-glass absolute bottom-4 start-4 h-11 px-5" data-surface="original" data-opaque={opaque} onClick={onPlay}>
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M3 2.8a1 1 0 0 1 1.5-.86l9 5.2a1 1 0 0 1 0 1.72l-9 5.2a1 1 0 0 1-1.5-.86Z" />
        </svg>
        Play reel
      </Button>
    </>
  );
}

function Frames({selected, opaque, onSelect}: {selected: Frame; opaque?: boolean; onSelect: (frame: Frame) => void}) {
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
            data-opaque={opaque}
            className={`relative aspect-[3/2] h-auto w-full overflow-hidden rounded-lg p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rixl-focus-ring ${active ? "rixl-clear" : ""}`}
            onClick={() => onSelect(frame)}
          >
            <Artwork name={frame.name.toLowerCase()} alt="" thumbnail />
            {active && (
              <span
                className="rixl-glass absolute end-1.5 top-1.5 grid size-6 place-items-center"
                data-surface="original"
                data-opaque={opaque}
              >
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m3 8 3 3 7-7" />
                </svg>
              </span>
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
  function selectCover(next: Frame) {
    setFrame(next);
    setView("cover");
  }
  const solid = opaque || undefined;
  return (
    <Guide
      title="Glass"
      description="Change the cover to see how controls read against different light and color."
      actions={<Switch label="Opaque" checked={opaque} onCheckedChange={setOpaque} />}
    >
      <div className="relative aspect-[3/2] w-full sm:aspect-video overflow-hidden rounded-xl bg-rixl-surface-inverse">
        {view === "reel" ? (
          <video
            className="size-full"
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
          <Cover frame={frame} opaque={solid} onPlay={() => setView("reel")} />
        )}
      </div>
      {view === "error" && (
        <p role="alert" className="mt-3 text-sm text-rixl-danger">
          The reel could not load. Try playing it again.
        </p>
      )}
      <Frames selected={frame} opaque={solid} onSelect={selectCover} />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-rixl-fg-muted">
          Cover · <strong className="text-rixl-fg">{frame.name}</strong>
        </p>
        <Button className="rixl-glass" data-surface="pearl" data-opaque={solid} onClick={() => selectCover(frames[0])}>
          Reset cover
        </Button>
      </div>
      <Usage title="Original">
        <p>Place controls and duration badges over photos or video. The dark tint keeps white labels legible on bright frames.</p>
        <CopyBlock text={'<Button className="rixl-glass" data-surface="original">Play</Button>'} />
      </Usage>
      <Usage title="Pearl">
        <p>Use Pearl on quiet surfaces, as in the reset button and selected tabs. Its text color follows the surrounding theme.</p>
        <CopyBlock text={'<Button className="rixl-glass" data-surface="pearl">Reset cover</Button>'} />
      </Usage>
      <Usage title="Clear">
        <p>
          Frame only the selected image. The white rim and blur fade toward a sharp center. Pair the frame with a checkmark and expose
          selection through aria-pressed.
        </p>
        <CopyBlock
          text={'<Button variant="ghost" size={null} className="rixl-clear overflow-hidden rounded-lg p-0" aria-pressed>{cover}</Button>'}
        />
        <p>
          Import the preset after Tailwind. Glass respects reduced transparency automatically. Set <code>data-opaque</code> on a material to
          preview its solid fallback.
        </p>
      </Usage>
    </Guide>
  );
}
