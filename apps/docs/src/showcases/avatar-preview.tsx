import {useState} from "react";
import {Avatar} from "@rixl/ui/avatar";
import {Button} from "@rixl/ui/button";
import {Input} from "@rixl/ui/input";

const defaultName = "Max";
const sampleNames = [
  "Yusuf",
  "Toheeb",
  "Elizabeth",
  "Sora",
  "Iris",
  "Kai",
  "Eva",
  "Jade",
  "Alex",
  "Bo",
  "Lumi",
  "Mika",
  "Cody",
  "Nico",
  "Aria",
  "Finn",
  "Riley",
  "Theo",
  "Zoe",
];
const sizes = [
  {label: "90 px", className: "size-[5.625rem]"},
  {label: "32 px", className: "size-8"},
  {label: "24 px", className: "size-6"},
];
function FoldAvatar({name, className}: {name: string; className: string}) {
  return <Avatar name={name} className={className} aria-hidden="true" />;
}

export function AvatarPreview() {
  const [value, setValue] = useState(defaultName);
  const [samples, setSamples] = useState(sampleNames);
  const [size, setSize] = useState(sizes[0]);
  const name = value.trim() || defaultName;
  const others = samples.filter((sample) => sample.toLowerCase() !== name.toLowerCase());
  const people = [name, ...others.slice(0, 11)];

  function shuffle() {
    const next = [...sampleNames];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setValue(next[0].toLowerCase() === name.toLowerCase() ? next[1] : next[0]);
    setSamples(next);
  }
  return (
    <div className="@container grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 basis-48 items-center gap-2">
          <Input
            aria-label="Name"
            value={value}
            placeholder={defaultName}
            onChange={(event) => setValue(event.currentTarget.value)}
            maxLength={64}
            autoComplete="off"
            className="min-w-0"
          />
          <Button type="button" variant="secondary" onClick={shuffle}>
            Shuffle
          </Button>
        </div>
        <div className="flex flex-wrap gap-1">
          {sizes.map((option) => (
            <Button
              key={option.label}
              type="button"
              size="xs"
              variant="ghost"
              aria-pressed={size === option}
              className="text-rixl-fg-muted aria-pressed:bg-rixl-surface-muted aria-pressed:text-rixl-fg"
              onClick={() => setSize(option)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>
      <ul
        aria-label="Classic folds"
        className="grid grid-cols-2 @min-[19rem]:grid-cols-3 @min-[26rem]:grid-cols-4 @min-[38rem]:grid-cols-6"
      >
        {people.map((person) => (
          <li
            key={person}
            className="flex min-w-0 flex-col items-center gap-2 border-t border-rixl-border px-1 py-4 text-xs text-rixl-fg-muted"
          >
            <FoldAvatar name={person} className={size.className} />
            <bdi className="max-w-full truncate">{person}</bdi>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StackedGroupExample() {
  return (
    <ul aria-label="Team members" className="flex justify-center -space-x-2">
      {["Mika", "Sora", "Jade", "Iris"].map((name) => (
        <li key={name}>
          <span className="sr-only">{name}</span>
          <FoldAvatar name={name} className="size-10 ring-2 ring-rixl-bg" />
        </li>
      ))}
      <li>
        <span className="bg-rixl-surface-muted font-semibold tracking-tight ring-rixl-bg flex size-10 items-center justify-center rounded-full text-xs ring-2">
          <span aria-hidden="true">+3</span>
          <span className="sr-only">3 more members</span>
        </span>
      </li>
    </ul>
  );
}
