import {useRef, useState, type SubmitEvent} from "react";
import {Button} from "@rixl/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@rixl/ui/dialog";
import {Input} from "@rixl/ui/input";

export function CreateProject() {
  const input = useRef<HTMLInputElement>(null);
  const pendingProject = useRef("");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [project, setProject] = useState("");

  function changeOpen(nextOpen: boolean) {
    if (nextOpen) {
      setDraft("");
      setInvalid(false);
    }
    setOpen(nextOpen);
  }

  function createProject(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) {
      setInvalid(true);
      input.current?.focus();
      return;
    }
    pendingProject.current = name;
    setOpen(false);
  }

  function announceCreation(isOpen: boolean) {
    // The status is available to assistive technology once the modal releases the page.
    if (isOpen || !pendingProject.current) return;
    setProject(pendingProject.current);
    pendingProject.current = "";
  }

  return (
    <div className="grid justify-items-start gap-3">
      <output className="text-sm wrap-anywhere text-rixl-fg-muted">{project ? `Created ${project}.` : "No projects created yet."}</output>
      <Dialog open={open} onOpenChange={changeOpen} onOpenChangeComplete={announceCreation}>
        <DialogTrigger render={<Button>New project</Button>} />
        <DialogContent size="sm" initialFocus={input} closeLabel="Close new project">
          <DialogHeader>
            <DialogTitle>Create project</DialogTitle>
            <DialogDescription>Add a project to this workspace.</DialogDescription>
          </DialogHeader>
          <form className="grid gap-4 [--rixl-control-border:var(--rixl-fg-muted)]" onSubmit={createProject}>
            <Input
              ref={input}
              label="Project name"
              value={draft}
              onChange={(event) => {
                setDraft(event.currentTarget.value);
                setInvalid(false);
              }}
              error={invalid ? "Enter a project name." : undefined}
            />
            <DialogFooter>
              <DialogClose render={<Button variant="outline">Cancel</Button>} />
              <Button type="submit">Create project</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const projectToRemove = "Brand refresh";

export function RemoveProject() {
  const trigger = useRef<HTMLButtonElement>(null);
  const confirmed = useRef(false);
  const [removed, setRemoved] = useState(false);

  function applyRemoval(isOpen: boolean) {
    if (isOpen || !confirmed.current) return;
    setRemoved(true);
    confirmed.current = false;
  }

  return (
    <div className="grid gap-3">
      <div className="grid min-h-12 content-center rounded-md border border-rixl-border px-3 py-2">
        {removed ? null : <p className="text-sm font-medium">{projectToRemove}</p>}
        <output className="text-sm text-rixl-fg-muted empty:sr-only">{removed ? `Removed ${projectToRemove}.` : ""}</output>
      </div>
      <div className="flex flex-wrap gap-2">
        <Dialog role="alertdialog" onOpenChangeComplete={applyRemoval}>
          <DialogTrigger
            ref={trigger}
            render={
              <Button variant="secondary-destructive" disabled={removed} focusableWhenDisabled>
                Remove project
              </Button>
            }
          />
          <DialogContent size="sm">
            <DialogHeader>
              <DialogTitle>Remove {projectToRemove}?</DialogTitle>
              <DialogDescription>The project will be removed from this workspace.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline">Cancel</Button>} />
              <DialogClose
                render={<Button variant="destructive">Remove project</Button>}
                onClick={() => {
                  confirmed.current = true;
                }}
              />
            </DialogFooter>
          </DialogContent>
        </Dialog>
        {removed ? (
          <Button
            variant="outline"
            onClick={() => {
              setRemoved(false);
              trigger.current?.focus();
            }}
          >
            Restore example project
          </Button>
        ) : null}
      </div>
    </div>
  );
}
