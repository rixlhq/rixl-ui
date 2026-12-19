import {Avatar, AvatarImage} from "@rixl/ui/avatar";
import type {Example} from "./registry";
import {AvatarPreview, StackedGroupExample} from "./avatar-preview";
import {Group} from "../components/showcase-layout";

export const path = "avatar";
export const title = "Avatar";
export const description = "Represent a person with a photo or generated fold artwork.";

export function Showcase() {
  return (
    <div className="flex items-center gap-3">
      <Avatar name="Toheeb" className="size-8" aria-hidden="true" />
      <Avatar name="Yusuf" className="size-11" aria-hidden="true" />
      <Avatar name="Max" className="size-14" aria-hidden="true" />
    </div>
  );
}

function SizesExample() {
  return (
    <Group label="Sizes">
      {["size-6", "size-8", "size-12", "size-16"].map((size) => (
        <Avatar key={size} className={size}>
          <AvatarImage src="https://i.pravatar.cc/64?img=2" alt="Ben" />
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
      </Avatar>
      <Avatar>
        <AvatarImage src="https://i.pravatar.cc/64?img=4" alt="Dana" />
      </Avatar>
    </Group>
  );
}

export const examples: Example[] = [
  {
    id: "generated",
    title: "Classic folds",
    description:
      "Type a name to change the first avatar. Generated fold artwork appears automatically from name or AvatarImage alt while a photo loads or fails. Sizes assume a 16px root font.",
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
</Avatar>`,
  },
  {id: "image", title: "With image", render: WithImageExample},
  {
    id: "stacked",
    title: "Stacked group",
    description: "Show a few members and use the last circle for the remaining count.",
    render: StackedGroupExample,
  },
];
