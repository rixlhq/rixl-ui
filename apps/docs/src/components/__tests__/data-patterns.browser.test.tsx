import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {afterEach, expect, it} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import axe from "axe-core";
import {ProjectTable, RequestStates} from "../../patterns/data";
import "../../styles.css";

const layouts = [
  {viewport: 320, width: 254, direction: "ltr", theme: "light"},
  {viewport: 1280, width: 440, direction: "rtl", theme: "dark"},
];

let unmount: () => void;
async function mount({viewport, width, direction, theme}: (typeof layouts)[number]) {
  await page.viewport(viewport, 900);
  const host = document.createElement("main");
  host.dir = direction;
  host.style.width = `${width}px`;
  host.className = `${theme} mx-auto grid gap-4 bg-rixl-bg text-rixl-fg`;
  document.body.append(host);
  const root = createRoot(host);
  flushSync(() =>
    root.render(
      <>
        <section aria-label="Filtered projects">
          <ProjectTable />
        </section>
        <section aria-label="Request states">
          <RequestStates />
        </section>
      </>
    )
  );
  unmount = () => {
    flushSync(() => root.unmount());
    host.remove();
  };
  return host;
}

afterEach(() => unmount?.());

function checkActions(region: Element) {
  const bounds = region.getBoundingClientRect();
  for (const button of region.querySelectorAll("button")) {
    const {height, left, right} = button.getBoundingClientRect();
    expect(height).toBeGreaterThanOrEqual(44);
    expect(left).toBeGreaterThanOrEqual(bounds.left);
    expect(right).toBeLessThanOrEqual(bounds.right);
  }
}

it("sorts before paging and keeps selection scoped to the visible projects", async () => {
  await mount(layouts[1]);
  const table = page.getByRole("table", {name: "Workspace projects"});
  await table.getByRole("button", {name: "Project"}).click();
  await expect.element(table.getByText("Help center")).toBeVisible();
  await table.getByRole("checkbox", {name: "Select Help center"}).click();
  const all = table.getByRole("checkbox", {name: "Select this page"});
  await expect.element(all).toHaveAttribute("aria-checked", "mixed");
  await all.click();
  await expect.element(all).toBeChecked();
  await page.getByRole("button", {name: "Next page"}).click();
  await expect.element(all).not.toBeChecked();
  await page.getByRole("button", {name: "Previous page"}).click();
  await expect.element(all).toBeChecked();
});

it.each(layouts)("filters and pages through results at $viewport px ($direction, $theme)", async (layout) => {
  await mount(layout);
  const region = page.getByRole("region", {name: "Filtered projects"});
  const table = region.getByRole("table", {name: "Workspace projects"});
  const next = region.getByRole("button", {name: "Next page"});
  const previous = region.getByRole("button", {name: "Previous page"});
  const filter = region.getByRole("textbox", {name: "Filter projects"});

  await expect.element(table.getByText("Website refresh")).toBeVisible();
  await expect.element(previous).toBeDisabled();
  checkActions(region.element());
  next.element().focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(table.getByText("Partner portal")).toBeVisible();
  await expect.element(table.getByText("Website refresh")).not.toBeInTheDocument();
  await userEvent.keyboard("{Enter}");
  await expect.element(next).toBeDisabled();
  const summary = region.element().querySelector('[data-slot="pagination-info"]')!;
  expect(summary).toHaveFocus();
  await userEvent.tab();
  await expect.element(previous).toHaveFocus();
  await previous.click();
  await expect.element(table.getByText("Partner portal")).toBeVisible();

  await userEvent.keyboard("{Enter}");
  await expect.element(previous).toBeDisabled();
  expect(summary).toHaveFocus();
  await next.click();
  await filter.fill("  WEBSITE  ");
  await expect.element(table.getByText("Website refresh")).toBeVisible();
  await expect.element(previous).toBeDisabled();
  await expect.element(next).toBeDisabled();
  await filter.fill("No matches");
  await expect.element(table.getByText("No matching projects.")).toBeVisible();
  await filter.fill("");
  await expect.element(table.getByText("Website refresh")).toBeVisible();
  await expect.element(next).toBeEnabled();
});

it.each(layouts)("exercises loading, empty, error and retry at $viewport px ($direction, $theme)", async (layout) => {
  const host = await mount(layout);
  const region = page.getByRole("region", {name: "Request states"});
  const status = region.getByRole("status");
  const complete = region.getByRole("button", {name: "Complete request"});
  const retry = region.getByRole("button", {name: "Retry"});

  await region.getByRole("button", {name: "Loading"}).click();
  await expect.element(status.getByText("Loading projects", {exact: true})).toBeVisible();
  checkActions(region.element());
  await complete.click();
  await expect.element(status.getByText("Projects loaded", {exact: true})).toBeVisible();
  await expect.element(status).toHaveFocus();

  await region.getByRole("button", {name: "Empty"}).click();
  await expect.element(status.getByText("No projects yet", {exact: true})).toBeVisible();
  await region.getByRole("button", {name: "Error"}).click();
  await expect.element(status.getByText("Couldn't load projects", {exact: true})).toBeVisible();
  checkActions(region.element());
  const {violations} = await axe.run(host, {
    runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]},
  });
  expect(violations.map((violation) => violation.id)).toEqual([]);

  retry.element().focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(status.getByText("Projects loaded", {exact: true})).toBeVisible();
  await expect.element(status).toHaveFocus();
  await expect.element(region.getByText("Website refresh")).toBeVisible();
});
