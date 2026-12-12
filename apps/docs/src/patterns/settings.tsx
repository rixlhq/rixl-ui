import {useRef, useState} from "react";
import {Button} from "@rixl/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@rixl/ui/dropdown-menu";
import {Input} from "@rixl/ui/input";
import {Switch} from "@rixl/ui/switch";

export function AccountSettings() {
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("Alex Morgan");
  const [name, setName] = useState("Alex Morgan");
  const [status, setStatus] = useState<"idle" | "error" | "saved">("idle");
  return (
    <form
      className="grid gap-5 [--rixl-control-border:var(--rixl-fg-muted)]"
      onSubmit={(event) => {
        event.preventDefault();
        const value = draft.trim();
        if (!value) {
          setStatus("error");
          input.current?.focus();
          return;
        }
        setName(value);
        setDraft(value);
        setStatus("saved");
      }}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-rixl-secondary text-sm font-semibold text-rixl-secondary-fg"
        >
          {name
            .split(/\s+/)
            .slice(0, 2)
            .map((word) => Array.from(word)[0])
            .join("")
            .toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="text-xs text-rixl-fg-muted">Workspace owner</p>
        </div>
      </div>
      <Input
        ref={input}
        label="Display name"
        value={draft}
        error={status === "error" ? "Enter a display name." : undefined}
        onChange={(event) => {
          setDraft(event.currentTarget.value);
          setStatus("idle");
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">Save changes</Button>
        <output className="text-sm wrap-anywhere text-rixl-fg-muted">{status === "saved" ? `Saved as ${name}.` : ""}</output>
      </div>
    </form>
  );
}

export function Notifications() {
  const [schedule, setSchedule] = useState("Every Monday");
  return (
    <div className="grid gap-4">
      <div className="grid divide-y divide-rixl-border [&_label]:min-h-12 [&_label]:w-full [&_label]:justify-between [&_label]:px-2">
        <Switch controlFirst={false} label="Direct mentions" defaultChecked />
        <Switch controlFirst={false} label="Weekly digest" />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="secondary" className="h-auto min-h-11 flex-wrap justify-between whitespace-normal py-2">
              Delivery schedule
              <span className="flex items-center gap-2 text-rixl-fg-muted">
                {schedule}
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </span>
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          <DropdownMenuRadioGroup value={schedule} onValueChange={setSchedule} aria-label="Delivery schedule">
            {["Every Monday", "Every Friday"].map((day) => (
              <DropdownMenuRadioItem key={day} value={day} closeOnClick className="min-h-11">
                {day}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
