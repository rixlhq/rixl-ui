import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {RouterProvider} from "@tanstack/react-router";
import {expect, it} from "vite-plus/test";
import {page} from "vite-plus/test/browser";
import {loadDocsRouter} from "../../__tests__/render-docs";
import "../../styles.css";

it("captures Pagination and Locale", {timeout: 30000}, async () => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  window.history.replaceState(null, "", "/");
  const router = await loadDocsRouter();
  flushSync(() => root.render(<RouterProvider router={router} />));
  await expect.element(page.getByRole("heading", {name: "Components", level: 1})).toBeVisible();
  await document.fonts.ready;
  for (const path of ["index", "pagination", "locale", "patterns"]) {
    if (path === "patterns") await router.navigate({to: "/patterns"});
    else if (path !== "index") await router.navigate({to: "/$path", params: {path}});
    await expect.poll(() => document.querySelectorAll('[data-slot="pagination"]').length).toBeGreaterThan(0);
    for (const [width, theme, dir] of [
      [320, "light", "ltr"],
      [1280, "light", "ltr"],
      [1280, "dark", "ltr"],
      [320, "dark", "rtl"],
    ] as const) {
      await page.viewport(width, 880);
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(theme);
      document.documentElement.dir = dir;
      const pagers = [...document.querySelectorAll('[data-slot="pagination"]')];
      for (const [i, pager] of pagers.entries()) {
        const frame = pager.closest(".docs-demo-cell,.docs-example-frame") ?? pager;
        const key = path === "index" ? frame.querySelector(".docs-demo-caption")?.textContent?.toLowerCase() : i;
        await page.screenshot({
          element: frame,
          path: "../../../../../reviews/snapshots/astra-" + path + "-" + width + "-" + theme + "-" + key + ".png",
        });
      }
    }
  }
  root.unmount();
  container.remove();
});
