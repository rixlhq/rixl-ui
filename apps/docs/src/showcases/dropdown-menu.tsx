import {Button} from "@rixl/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@rixl/ui/dropdown-menu";
import type {ControlValue, Example} from "./registry";
import {Group} from "../components/showcase-layout";

export const path = "dropdown-menu";
export const title = "Dropdown Menu";
export const description = "Present a menu of actions from a button.";
export const notes =
  "Rows highlight as you move with the arrow keys or pointer. Checkbox and radio items keep their selection marks as you browse the menu.";

export function Showcase() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="secondary">Open</Button>} />
      <DropdownMenuContent>
        <DropdownMenuLabel>My Account</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>Profile</DropdownMenuItem>
        <DropdownMenuItem>Billing</DropdownMenuItem>
        <DropdownMenuItem disabled>Settings (disabled)</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="danger">Delete account</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function BasicExample(_props: {state: Record<string, ControlValue>}) {
  return (
    <Group label="Basic">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="secondary">Open</Button>} />
        <DropdownMenuContent>
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Profile</DropdownMenuItem>
          <DropdownMenuItem>Billing</DropdownMenuItem>
          <DropdownMenuItem disabled>Settings (disabled)</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="danger">Delete account</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Group>
  );
}

function ShortcutsExample(_props: {state: Record<string, ControlValue>}) {
  return (
    <Group label="Shortcuts & inset">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline">Actions</Button>} />
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuItem>
              New project
              <DropdownMenuShortcut>⌘N</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Save
              <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              Publish
              <DropdownMenuShortcut>⌘⇧P</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem inset>Move to…</DropdownMenuItem>
            <DropdownMenuItem inset>Duplicate</DropdownMenuItem>
            <DropdownMenuItem inset variant="danger">
              Archive
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </Group>
  );
}

function CheckboxItemsExample(_props: {state: Record<string, ControlValue>}) {
  return (
    <Group label="Checkbox items">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline">Bars</Button>} />
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem>Show grid lines</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem defaultChecked>Show x-axis labels</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem defaultChecked>Show legend</DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Group>
  );
}

function RadioGroupExample(_props: {state: Record<string, ControlValue>}) {
  return (
    <Group label="Radio group">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline">Sort</Button>} />
        <DropdownMenuContent>
          <DropdownMenuRadioGroup defaultValue="recent">
            <DropdownMenuRadioItem value="recent">Most recent</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="name">Name (A–Z)</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="size">Largest first</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </Group>
  );
}

function SubmenuExample(_props: {state: Record<string, ControlValue>}) {
  return (
    <Group label="Submenu">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline">More</Button>} />
        <DropdownMenuContent>
          <DropdownMenuItem>Export</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Share</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Copy invite link</DropdownMenuItem>
              <DropdownMenuItem>Invite by email</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="danger">Revoke access</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Group>
  );
}

export const examples: Example[] = [
  {id: "basic", title: "Basic", render: BasicExample},
  {id: "shortcuts", title: "Shortcuts & inset", render: ShortcutsExample},
  {id: "checkbox", title: "Checkbox items", render: CheckboxItemsExample},
  {
    id: "radio",
    title: "Radio group",
    description:
      "Tab to Sort and press Arrow Down to open the menu. Press Arrow Down again to outline Name while the dot stays on Most recent. Press Escape to keep Most recent selected.",
    render: RadioGroupExample,
  },
  {id: "submenu", title: "Submenu", render: SubmenuExample},
];
