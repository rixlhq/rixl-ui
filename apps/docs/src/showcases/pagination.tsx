import {useState} from "react";
import {Pagination, PaginationControls, PaginationInfo, PaginationPageSize} from "@rixl/ui/pagination";
import type {Example} from "./registry";

export const path = "pagination";
export const title = "Pagination";
export const description = "Move through results, jump to a page or change how many items appear at once.";
export const notes =
  "Pages start at 1. Pass totalCount and perPage for a known range, or hasNextPage for sequential navigation. Add setPerPage for a size picker with 25, 50, 100 and 250 rows by default. Compose PaginationInfo, PaginationPageSize, PaginationSeparator and PaginationControls to change the layout or handle size changes yourself. Use labels or RixlLocaleProvider to translate the controls and the page count announced to screen readers.";

export function Showcase() {
  const [page, setPage] = useState(2);
  return <Pagination page={page} setPage={setPage} perPage={10} totalCount={80} />;
}

function FullExample() {
  const [page, setPage] = useState(1);
  return <Pagination page={page} setPage={setPage} perPage={10} totalCount={100} />;
}

function SimpleExample() {
  const [page, setPage] = useState(1);
  return <Pagination page={page} setPage={setPage} perPage={10} totalCount={100} controls="simple" />;
}

function UnknownTotalExample() {
  const [page, setPage] = useState(1);
  return <Pagination page={page} setPage={setPage} hasNextPage={page < 3} />;
}

function EmptyExample() {
  const [page, setPage] = useState(1);
  return <Pagination page={page} setPage={setPage} perPage={10} totalCount={0} />;
}

function PageSizeExample() {
  const [page, setPage] = useState(3);
  const [perPage, setPerPage] = useState(25);
  return (
    <Pagination
      page={page}
      setPage={setPage}
      totalCount={500}
      perPage={perPage}
      setPerPage={setPerPage}
      pageSizeOptions={[10, 25, 50, 100]}
      labels={{pageSize: "Per page"}}
    />
  );
}

function DropdownExample() {
  const [page, setPage] = useState(3);
  const [perPage, setPerPage] = useState(25);
  return (
    <Pagination page={page} setPage={setPage} perPage={perPage} totalCount={200}>
      <PaginationInfo>{({page, totalPages}) => `Page ${page} of ${totalPages}`}</PaginationInfo>
      <PaginationControls pageSelector="dropdown" />
      <PaginationPageSize
        value={perPage}
        onChange={(size) => {
          setPerPage(size);
          setPage(1);
        }}
      />
    </Pagination>
  );
}

function LabelsExample() {
  const [page, setPage] = useState(2);
  return (
    <Pagination
      page={page}
      setPage={setPage}
      perPage={10}
      totalCount={100}
      labels={{
        navigation: "Pagination",
        firstPage: "Première page",
        previousPage: "Page précédente",
        nextPage: "Page suivante",
        lastPage: "Dernière page",
        pageNumber: "Numéro de page",
        pageCount: (count) => `${count} pages au total`,
      }}
      text={({pageShowingRange, totalCount}) => `Affichage de ${pageShowingRange} sur ${totalCount}`}
    />
  );
}

export const examples: Example[] = [
  {
    id: "full",
    title: "Full controls",
    description: "Type a page number and press Enter or leave the field to jump. Escape cancels the edit.",
    render: FullExample,
    code: `const [page, setPage] = useState(1);

<Pagination page={page} setPage={setPage} perPage={10} totalCount={100} />`,
  },
  {
    id: "page-size",
    title: "Page-size selector",
    description: "Changing the number of results per page takes you back to the first page.",
    render: PageSizeExample,
    code: `const [page, setPage] = useState(3);
const [perPage, setPerPage] = useState(25);

<Pagination
  page={page}
  setPage={setPage}
  totalCount={500}
  perPage={perPage}
  setPerPage={setPerPage}
  pageSizeOptions={[10, 25, 50, 100]}
  labels={{pageSize: "Per page"}}
/>`,
  },
  {
    id: "dropdown",
    title: "Page dropdown",
    description: 'Use pageSelector="dropdown" for short lists. Here a custom layout puts the page size after navigation.',
    render: DropdownExample,
  },
  {id: "simple", title: "Simple controls", render: SimpleExample},
  {
    id: "unknown-total",
    title: "Unknown total",
    description: "Use hasNextPage when the server only tells you whether more results are available.",
    render: UnknownTotalExample,
  },
  {id: "empty", title: "Empty results", description: "One empty page with every button disabled.", render: EmptyExample},
  {
    id: "labels",
    title: "Labels and text",
    description: "Translate control names with labels and format the range with text.",
    render: LabelsExample,
  },
];
