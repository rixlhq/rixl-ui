import {useState} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {Input} from "@rixl/ui/input";
import {CopyBlock} from "@rixl/ui/copy-block";
import {Guide, Usage} from "../components/guide";
import {guidePage, pageHead} from "../seo";

export const Route = createFileRoute("/typography")({
  head: () => pageHead(guidePage("typography")),
  component: Typography,
});

const samples = [
  {name: "Display", size: "64 / 600", style: "text-5xl lg:text-[4rem] leading-none font-semibold tracking-tighter", example: "In motion"},
  {name: "Heading", size: "32 / 600", style: "text-[2rem] leading-tight font-semibold tracking-tight", example: "Summer collection"},
  {name: "Body", size: "16 / 400", style: "text-base leading-relaxed", example: "Choose a frame for the cover of your video."},
  {name: "Control", size: "14 / 600", style: "text-sm font-semibold", example: "Upload video"},
  {name: "Metadata", size: "12 / 400", style: "font-mono text-xs", example: "00:18 / 01:24   ·   1920 × 1080   ·   24 fps"},
];

function Typography() {
  const [text, setText] = useState("");
  return (
    <Guide title="Typography" description="Try a title, label or timecode across the interface type scale.">
      <Input
        label="Sample text"
        placeholder="Type to preview"
        value={text}
        maxLength={80}
        onChange={(event) => setText(event.currentTarget.value)}
      />
      <dl className="mt-6 divide-y divide-rixl-border rounded-xl border border-rixl-border bg-rixl-surface px-5 sm:px-8">
        {samples.map(({name, size, style, example}) => (
          <div key={name} className="grid items-center gap-4 py-7 sm:grid-cols-[9rem_minmax(0,1fr)]">
            <dt className="flex items-baseline justify-between text-sm font-semibold sm:flex-col">
              {name}
              <span className="font-mono text-xs font-normal text-rixl-fg-muted">{size}</span>
            </dt>
            <dd className={`wrap-anywhere ${style}`}>{text.trim() || example}</dd>
          </div>
        ))}
      </dl>
      <Usage title="Instrument Sans">
        <p>
          Use regular for reading and semibold for headings and actions. Keep tracking tight on large titles and leave space between lines
          in longer descriptions. The scale shows desktop pixels and font weight.
        </p>
        <CopyBlock text={'@import "@fontsource-variable/instrument-sans/wght.css";'} />
      </Usage>
      <Usage title="IBM Plex Mono">
        <p>
          Use fixed-width digits for timecodes, identifiers and code. Load the font packages in the host application alongside the preset,
          then use <code>font-sans</code> and <code>font-mono</code>.
        </p>
        <CopyBlock text={'@import "@fontsource/ibm-plex-mono/latin-400.css";'} />
      </Usage>
    </Guide>
  );
}
