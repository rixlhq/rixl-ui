import {RouterProvider} from "@tanstack/react-router";
import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {afterEach, beforeEach, expect, it} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import {axeViolations} from "../../../../../packages/ui/test/a11y";
import {loadDocsRouter} from "../../__tests__/render-docs";
import "../../styles.css";

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(async () => {
  window.history.replaceState(null, "", "/table");
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  const router = await loadDocsRouter();
  flushSync(() => root.render(<RouterProvider router={router} />));
});

afterEach(() => {
  flushSync(() => root.unmount());
  container.remove();
  document.documentElement.style.removeProperty("font-size");
  window.history.replaceState(null, "", "/");
});

it.for([16, 20])("scrolls to the final invoice with a bounded row window at a %dpx root font", async (fontSize) => {
  document.documentElement.style.fontSize = `${fontSize}px`;
  const example = page.getByRole("region", {name: "Virtualized rows", exact: true});
  const viewport = example.getByRole("region", {name: "Scroll invoices"});
  const table = viewport.getByRole("table", {name: "Invoices"});
  const first = table.getByRole("cell", {name: "INV-00001"});
  const last = table.getByRole("cell", {name: "INV-10000"});
  const header = table.getByRole("columnheader", {name: "Invoice"});

  await expect.element(first).toBeVisible();
  await expect.element(last).not.toBeInTheDocument();
  await expect.element(table).toHaveAttribute("aria-rowcount", "10001");

  const scroller = viewport.element();
  if (!(scroller instanceof HTMLElement)) throw new Error("Expected an HTML scroll container");
  scroller.focus();
  await userEvent.keyboard("{End}");
  await expect.element(last).toBeVisible();
  await expect.element(first).not.toBeInTheDocument();
  expect(table.getByRole("row").all()).toHaveLength(11);
  await expect.element(table.getByRole("row", {name: /INV-10000/})).toHaveAttribute("aria-rowindex", "10001");
  await expect.poll(() => last.element().getBoundingClientRect().bottom).toBeCloseTo(scroller.getBoundingClientRect().bottom, 0);
  expect(header.element().getBoundingClientRect().top).toBeCloseTo(scroller.getBoundingClientRect().top, 0);
  expect(await axeViolations(example.element())).toEqual([]);
});

it("shows the row windowing implementation in the Code tab", async () => {
  const example = page.getByRole("region", {name: "Virtualized rows", exact: true});
  await example.getByRole("tab", {name: "Code", exact: true}).click();
  const code = example.element().querySelector("pre:not([hidden]) code")?.textContent;
  expect(code).toContain("export function VirtualizedTable");
  expect(code).toContain("onScroll={updateWindow}");
  expect(code).toContain("<SpacerRow");
});
