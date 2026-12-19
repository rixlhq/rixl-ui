import {Avatar, AvatarFallback, AvatarImage} from "@rixl/ui/avatar";
import type {Example} from "./registry";
import {AvatarPreview, StackedGroupExample} from "./avatar-preview";
import {Group} from "../components/showcase-layout";

export const path = "avatar";
export const title = "Avatar";
export const description = "Represent a person with a photo, initials or a custom fallback.";

export function Showcase() {
  return (
    <div className="flex items-center gap-3">
      <Avatar className="size-8">
        <AvatarFallback>JL</AvatarFallback>
      </Avatar>
      <Avatar className="size-11">
        <AvatarFallback>SK</AvatarFallback>
      </Avatar>
      <Avatar className="size-14">
        <AvatarFallback>AM</AvatarFallback>
      </Avatar>
    </div>
  );
}

function SizesExample() {
  return (
    <Group label="Sizes">
      {["size-6", "size-8", "size-12", "size-16"].map((size) => (
        <Avatar key={size} className={size}>
          <AvatarImage src="https://i.pravatar.cc/64?img=2" alt="Ben" />
          <AvatarFallback>BN</AvatarFallback>
        </Avatar>
      ))}
    </Group>
  );
}

function WithImageExample() {
  return (
    <Group label="With image">
      <Avatar>
        <AvatarImage src="https://i.pravatar.cc/64?img=3" alt="Cai" />
        <AvatarFallback>CI</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="https://i.pravatar.cc/64?img=4" alt="D" />
        <AvatarFallback>DA</AvatarFallback>
      </Avatar>
    </Group>
  );
}

function InitialsAndIconExample() {
  return (
    <Group>
      <Avatar>
        <AvatarFallback>
          <span aria-hidden="true">AL</span>
          <span className="sr-only">Alex</span>
        </AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>
          <UserIcon />
          <span className="sr-only">Unknown user</span>
        </AvatarFallback>
      </Avatar>
    </Group>
  );
}

export const examples: Example[] = [
  {
    id: "generated",
    title: "Classic folds",
    description:
      "Type a name to change the first avatar. Pass name to Avatar (or omit AvatarFallback with an AvatarImage alt) for deterministic fold artwork. Sizes assume a 16px root font.",
    render: AvatarPreview,
    code: `<Avatar name="Max">
  <AvatarImage src={photoUrl} alt="Max" />
</Avatar>`,
  },
  {
    id: "sizes",
    title: "Sizes",
    description: "Avatar scales with consumer size classes.",
    render: SizesExample,
    code: `<Avatar className="size-12">
  <AvatarImage src="https://i.pravatar.cc/64?img=2" alt="Ben" />
  <AvatarFallback>BN</AvatarFallback>
</Avatar>`,
  },
  {id: "image", title: "With image", render: WithImageExample},
  {
    id: "fallback",
    title: "Initials and icons",
    description: "AvatarFallback displays its children while the photo loads, if it fails or when there is no photo.",
    render: InitialsAndIconExample,
    code: `<Avatar>
  <AvatarImage src={photoUrl} alt="Alex" />
  <AvatarFallback>AL</AvatarFallback>
</Avatar>`,
  },
  {
    id: "stacked",
    title: "Stacked group",
    description: "Show a few members and use the last circle for the remaining count.",
    render: StackedGroupExample,
  },
];

function UserIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
