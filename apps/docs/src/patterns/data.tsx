import {useEffect, useRef, useState} from "react";
import {Badge, type BadgeProps} from "@rixl/ui/badge";
import {Button} from "@rixl/ui/button";
import {Checkbox} from "@rixl/ui/checkbox";
import {getTableSelection, type TableSort} from "@rixl/ui/table";
import {Input} from "@rixl/ui/input";
import {Pagination, PaginationControls, PaginationInfo} from "@rixl/ui/pagination";
import {Skeleton} from "@rixl/ui/skeleton";
import {Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow} from "@rixl/ui/table";

type Project = {name: string; team: string; status: "Active" | "Planned" | "Complete"};

const sampleProject: Project = {name: "Website refresh", team: "Design", status: "Active"};
const projects: Project[] = [
  sampleProject,
  {name: "Design tokens", team: "Design", status: "Complete"},
  {name: "Help center", team: "Support", status: "Active"},
  {name: "Partner portal", team: "Engineering", status: "Planned"},
  {name: "Usage reports", team: "Product", status: "Active"},
  {name: "Release notes", team: "Product", status: "Complete"},
  {name: "Team directory", team: "Operations", status: "Planned"},
];
const perPage = 3;
const statusVariants = {Active: "success", Planned: "secondary", Complete: "outline"} satisfies Record<
  Project["status"],
  BadgeProps["variant"]
>;

export function ProjectTable() {
  const [sort, setSort] = useState<TableSort>();
  const [selected, setSelected] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const summary = useRef<HTMLSpanElement>(null);
  const query = filter.trim().toLowerCase();
  const matching = projects.filter(({name}) => name.toLowerCase().includes(query));
  if (sort) matching.sort((a, b) => a.name.localeCompare(b.name) * (sort === "ascending" ? 1 : -1));
  const first = (page - 1) * perPage;
  const visible = matching.slice(first, first + perPage);
  const selection = getTableSelection(
    visible.map((project) => project.name),
    selected,
    setSelected
  );

  return (
    <div className="grid min-w-0 gap-4">
      <Input
        label="Filter projects"
        placeholder="Search by project name"
        value={filter}
        className="min-h-11 min-w-0 text-base sm:text-sm"
        onChange={(event) => {
          setFilter(event.target.value);
          setPage(1);
        }}
      />
      <Table containerClassName="rounded-lg border border-rixl-border">
        <TableCaption className="sr-only">Workspace projects</TableCaption>
        <TableHeader className="bg-rixl-surface-muted/50">
          <TableRow>
            <TableHead sticky="start" scope="col" className="w-9">
              <Checkbox aria-label="Select this page" {...selection.all} />
            </TableHead>
            <TableHead
              scope="col"
              className="px-3"
              sort={sort}
              onSortChange={(direction) => {
                setSort(direction);
                setPage(1);
              }}
            >
              Project
            </TableHead>
            <TableHead scope="col" className="px-3 text-end">
              Status
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map(({name, team, status}) => (
            <TableRow key={name} aria-selected={selection.row(name).checked}>
              <TableCell sticky="start">
                <Checkbox aria-label={"Select " + name} {...selection.row(name)} />
              </TableCell>
              <TableCell className="px-3 py-2.5 whitespace-normal">
                <p className="font-medium">{name}</p>
                <p className="text-xs text-rixl-fg-muted">{team}</p>
              </TableCell>
              <TableCell className="px-3 text-end">
                <Badge variant={statusVariants[status]}>{status}</Badge>
              </TableCell>
            </TableRow>
          ))}
          {matching.length === 0 && (
            <TableRow>
              <TableCell colSpan={3} className="px-3 py-6 whitespace-normal text-rixl-fg-muted">
                No matching projects.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <Pagination
        page={page}
        setPage={(next) => {
          // Keep focus in the pager when the activated button becomes disabled.
          if (next === 1 || next * perPage >= matching.length) summary.current?.focus();
          setPage(next);
        }}
        perPage={perPage}
        totalCount={matching.length}
        className="justify-between gap-x-3"
        labels={{navigation: "Project pages", previousPage: "Previous page", nextPage: "Next page"}}
      >
        <PaginationInfo ref={summary} tabIndex={-1} className="mx-0 text-rixl-fg-muted" />
        <PaginationControls controls="simple" />
      </Pagination>
    </div>
  );
}

type RequestState = "loading" | "empty" | "error" | "ready";

const scenarios = [
  {value: "loading", label: "Loading"},
  {value: "empty", label: "Empty"},
  {value: "error", label: "Error"},
] satisfies {value: RequestState; label: string}[];

const responses: Record<RequestState, {title: string; detail?: string}> = {
  loading: {title: "Loading projects"},
  empty: {title: "No projects yet"},
  error: {title: "Couldn't load projects", detail: "The workspace couldn’t be reached."},
  ready: {title: "Projects loaded", detail: sampleProject.name},
};

export function RequestStates() {
  const [request, setRequest] = useState<RequestState>("empty");
  const result = useRef<HTMLOutputElement>(null);
  const {title, detail} = responses[request];
  const waiting = request === "loading";
  const failed = request === "error";

  // Completing or retrying removes its button, so focus moves to the result.
  useEffect(() => {
    if (request === "ready") result.current?.focus();
  }, [request]);

  return (
    <div className="grid gap-4">
      <fieldset className="flex min-w-0 flex-wrap gap-2">
        <legend className="sr-only">Preview request state</legend>
        {scenarios.map(({value, label}) => (
          <Button
            key={value}
            type="button"
            variant="outline"
            aria-pressed={request === value}
            className="min-h-11 aria-pressed:border-rixl-border-strong aria-pressed:bg-rixl-secondary"
            onClick={() => setRequest(value)}
          >
            {label}
          </Button>
        ))}
      </fieldset>
      <div className="grid min-h-40 content-start gap-4 rounded-lg border border-rixl-border bg-rixl-surface-muted/50 p-3">
        <output
          ref={result}
          tabIndex={-1}
          data-failed={failed || undefined}
          className="grid gap-1 border-s-2 border-rixl-border-strong ps-3 text-sm data-failed:border-rixl-danger"
        >
          <span className="font-medium">{title}</span>
          {detail && <span className="text-rixl-fg-muted">{detail}</span>}
        </output>
        {waiting && (
          <div className="grid gap-2">
            <Skeleton className="h-2 w-4/5 bg-rixl-secondary" />
            <Skeleton className="h-2 w-3/5 bg-rixl-secondary" />
          </div>
        )}
        {(waiting || failed) && (
          <Button type="button" variant="secondary" className="min-h-11 justify-self-start" onClick={() => setRequest("ready")}>
            {waiting ? "Complete request" : "Retry"}
          </Button>
        )}
      </div>
    </div>
  );
}
