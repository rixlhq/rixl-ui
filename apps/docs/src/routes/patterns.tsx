import type {ReactNode} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {Card} from "@rixl/ui/card";
import {ProjectTable, RequestStates} from "../patterns/data";
import {CreateProject, RemoveProject} from "../patterns/dialogs";
import {AccountSettings, Notifications} from "../patterns/settings";
import {guidePage, pageHead} from "../seo";

export const Route = createFileRoute("/patterns")({
  head: () => pageHead(guidePage("patterns")),
  component: Patterns,
});

function Pattern({title, children, note}: {title: string; children: ReactNode; note: string}) {
  return (
    <section aria-label={title} className="min-w-0">
      <Card className="h-full gap-5 p-4 sm:p-6">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {children}
        <p className="mt-auto border-t border-rixl-border pt-4 text-sm leading-relaxed text-rixl-fg-muted">{note}</p>
      </Card>
    </section>
  );
}

function Patterns() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="docs-page-heading">
        <h1 tabIndex={-1}>Patterns</h1>
        <p>Try common workspace tasks with local data. Reload the page to reset the examples.</p>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Pattern
          title="Account settings"
          note="The form uses glass fields. In opaque mode, --rixl-control-border gives them a stronger edge than the card and dividers."
        >
          <AccountSettings />
        </Pattern>
        <Pattern
          title="Notification preferences"
          note="Tap anywhere on a 48px row. Each menu target is at least 44px tall. A soft shadow lifts the menu above the card."
        >
          <Notifications />
        </Pattern>
        <Pattern
          title="Create a project"
          note="On wider screens, the dialog floats above the card with a deeper shadow. On phones it fills the screen."
        >
          <CreateProject />
        </Pattern>
        <Pattern title="Confirm removal" note="Cancel gets focus first. You can restore the sample project after removal.">
          <RemoveProject />
        </Pattern>
        <Pattern title="Project directory" note="Filter by name or move between pages. Changing the filter returns you to the first page.">
          <ProjectTable />
        </Pattern>
        <Pattern title="Request states" note="Choose a response to try each state. Complete the request or retry to see the loaded result.">
          <RequestStates />
        </Pattern>
      </div>
    </div>
  );
}
