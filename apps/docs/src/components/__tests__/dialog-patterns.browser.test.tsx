import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {afterEach, expect, it} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import {axeViolations} from "../../../../../packages/ui/test/a11y";
import {CreateProject, RemoveProject} from "../../patterns/dialogs";
import "../../styles.css";

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

async function mount(theme: "light" | "dark") {
  await page.viewport(320, 640);
  document.documentElement.classList.add(theme);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  flushSync(() =>
    root.render(
      <>
        <CreateProject />
        <RemoveProject />
      </>
    )
  );
}

afterEach(() => {
  flushSync(() => root.unmount());
  container.remove();
  document.documentElement.classList.remove("light", "dark");
});

function expectControlsInViewport(popup: Element) {
  const surface = popup.getBoundingClientRect();
  expect(surface.left).toBeGreaterThanOrEqual(0);
  expect(surface.right).toBeLessThanOrEqual(window.innerWidth);
  for (const control of popup.querySelectorAll("button, input")) {
    const bounds = control.getBoundingClientRect();
    expect(bounds.left).toBeGreaterThanOrEqual(surface.left);
    expect(bounds.right).toBeLessThanOrEqual(surface.right);
  }
}

it.each(["light", "dark"] as const)("creates a project and discards cancelled drafts at 320px in %s", async (theme) => {
  await mount(theme);
  const trigger = page.getByRole("button", {name: "New project", exact: true});
  const dialog = page.getByRole("dialog", {name: "Create project", exact: true});
  const field = dialog.getByRole("textbox", {name: "Project name", exact: true});

  await trigger.click();
  await expect.element(field).toHaveFocus();
  expect(await axeViolations(document.body)).toEqual([]);
  expectControlsInViewport(dialog.element());

  await field.fill("   ");
  await dialog.getByRole("button", {name: "Create project", exact: true}).click();
  await expect.element(field).toHaveAttribute("aria-invalid", "true");
  await expect.element(field).toHaveFocus();
  await field.fill("  Release notes  ");
  await userEvent.keyboard("{Enter}");
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  const created = page.getByRole("status").filter({hasText: "Created Release notes."});
  await expect.element(created).toBeVisible();

  await trigger.click();
  await expect.element(field).toHaveValue("");
  await field.fill("Discarded project");
  await dialog.getByRole("button", {name: "Cancel", exact: true}).click();
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await expect.element(created).toBeVisible();

  await trigger.click();
  await expect.element(field).toHaveValue("");
  await field.fill("Escaped project");
  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await expect.element(created).toBeVisible();
  await expect.element(page.getByText("Brand refresh", {exact: true})).toBeVisible();
});

it.each(["light", "dark"] as const)("removes a project only after confirmation at 320px in %s", async (theme) => {
  await mount(theme);
  const trigger = page.getByRole("button", {name: "Remove project", exact: true});
  const dialog = page.getByRole("alertdialog", {name: "Remove Brand refresh?", exact: true});
  const cancel = dialog.getByRole("button", {name: "Cancel", exact: true});
  const project = page.getByText("Brand refresh", {exact: true});

  await trigger.click();
  await expect.element(cancel).toHaveFocus();
  expect(await axeViolations(document.body)).toEqual([]);
  expectControlsInViewport(dialog.element());
  const backdrop = page.elementLocator(document.querySelector('[data-slot="dialog-overlay"]')!);
  await userEvent.click(backdrop, {position: {x: 4, y: 4}});
  await expect.element(dialog).toBeVisible();
  await cancel.click();
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await expect.element(project).toBeVisible();

  await trigger.click();
  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await expect.element(project).toBeVisible();

  await trigger.click();
  await dialog.getByRole("button", {name: "Remove project", exact: true}).click();
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await expect.element(project).not.toBeInTheDocument();
  await expect.element(page.getByRole("status").filter({hasText: "Removed Brand refresh."})).toBeVisible();
  await expect.element(page.getByText("No projects created yet.")).toBeVisible();

  await userEvent.keyboard("{Enter}");
  await expect.element(dialog).not.toBeInTheDocument();

  await page.getByRole("button", {name: "Restore example project", exact: true}).click();
  await expect.element(project).toBeVisible();
  await expect.element(trigger).toHaveFocus();
});
