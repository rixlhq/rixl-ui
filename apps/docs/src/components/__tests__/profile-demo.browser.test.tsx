import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {afterEach, expect, it, vi} from "vite-plus/test";
import {page, userEvent} from "vite-plus/test/browser";
import axe from "axe-core";
import {RouterProvider} from "@tanstack/react-router";
import {loadDocsRouter} from "../../__tests__/render-docs";
import "../../styles.css";

let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

async function mount(path: string) {
  window.history.replaceState(null, "", path);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  const router = await loadDocsRouter();
  flushSync(() => root.render(<RouterProvider router={router} />));
}

afterEach(() => {
  flushSync(() => root.unmount());
  container.remove();
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});

const previews = [
  {preview: "overview", path: "/", name: "Name"},
  {preview: "basic", path: "/dialog", name: "Display name"},
];
const saveConfirmation = "Profile saved for this demo.";

it.each(previews)(
  "save confirms, restores focus and persists locally while cancel and Escape discard edits ($preview)",
  async ({path, name}) => {
    await mount(path);
    await page.viewport(1200, 900);
    const trigger = page.getByRole("button", {name: "Edit profile", exact: true});
    const dialog = page.getByRole("dialog", {name: "Edit profile", exact: true});
    const field = dialog.getByRole("textbox", {name, exact: true});
    const saveStatus = page.getByRole("status").filter({hasText: saveConfirmation});

    await trigger.click();
    await expect.element(field).toHaveValue("Alex Morgan");
    const popup = dialog.element();
    await Promise.all(popup.getAnimations({subtree: true}).map((animation) => animation.finished));
    const {violations} = await axe.run(popup, {
      runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]},
    });
    expect(violations.map((violation) => violation.id)).toEqual([]);

    await field.fill("Taylor Reed");
    await dialog.getByRole("button", {name: "Save changes", exact: true}).click();
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
    await expect.element(saveStatus).toBeVisible();

    await trigger.click();
    await expect.element(field).toHaveValue("Taylor Reed");
    await field.fill("Cancelled draft");
    await dialog.getByRole("button", {name: "Cancel", exact: true}).click();
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
    await expect.element(saveStatus).not.toBeInTheDocument();

    await trigger.click();
    await expect.element(field).toHaveValue("Taylor Reed");
    await field.fill("Escaped draft");
    await userEvent.keyboard("{Escape}");
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
    await expect.element(saveStatus).not.toBeInTheDocument();

    await trigger.click();
    await expect.element(field).toHaveValue("Taylor Reed");
  }
);

it("discards a draft on outside press and saves both basic profile fields with Enter", async () => {
  await mount("/dialog");
  await page.viewport(1200, 900);
  const trigger = page.getByRole("button", {name: "Edit profile", exact: true});
  const dialog = page.getByRole("dialog", {name: "Edit profile", exact: true});
  const displayName = dialog.getByRole("textbox", {name: "Display name", exact: true});
  const username = dialog.getByRole("textbox", {name: "Username", exact: true});

  await trigger.click();
  await displayName.fill("Outside press draft");
  const backdrop = page.elementLocator(document.querySelector('[data-slot="dialog-overlay"]')!);
  await userEvent.click(backdrop, {position: {x: 4, y: 4}});
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await expect.element(page.getByText(saveConfirmation)).not.toBeInTheDocument();

  await trigger.click();
  await expect.element(displayName).toHaveValue("Alex Morgan");
  await displayName.fill("Taylor Reed");
  await username.fill("@taylor");
  await userEvent.keyboard("{Enter}");
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(page.getByRole("status").filter({hasText: saveConfirmation})).toBeVisible();

  await trigger.click();
  await expect.element(displayName).toHaveValue("Taylor Reed");
  await expect.element(username).toHaveValue("@taylor");
});

it("shows and copies the local save composition in the basic profile example", async () => {
  await mount("/dialog");
  const copy = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
  const basic = page.getByRole("region", {name: "Basic", exact: true});
  await basic.getByRole("tab", {name: "Code", exact: true}).click();
  const code = basic.element().querySelector("pre:not([hidden]) code")!.textContent!;
  expect(code).toContain("onSubmit={saveProfile}");
  expect(code).toContain("<DialogClose");
  expect(code).toContain(saveConfirmation);
  await basic.getByRole("button", {name: "Copy code", exact: true}).click();
  expect(copy).toHaveBeenLastCalledWith(code);
});
