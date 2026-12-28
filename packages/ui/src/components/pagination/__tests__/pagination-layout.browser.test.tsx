import {useState} from "react";
import {afterEach, expect, it} from "vitest";
import {page, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {DirectionProvider} from "../../direction-provider";
import {RixlLocaleProvider} from "../../locale";
import {resetDirection} from "../../../../test/rtl";
import {Pagination, PaginationControls, PaginationInfo, PaginationPageSize, type PaginationLabels} from "../index";

const german: Partial<PaginationLabels> = {
  navigation: "Seitennavigation",
  firstPage: "Erste Seite",
  previousPage: "Vorherige Seite",
  nextPage: "Nächste Seite",
  lastPage: "Letzte Seite",
  pageNumber: "Seitennummer",
  pageCount: (count) => `${count} Seiten`,
  pageSize: "Zeilen pro Seite",
  showing: (range, total) => `Ergebnisse ${range} von ${total}`,
};

const locales = [
  {
    lang: "en",
    navigation: "Pagination",
    buttons: ["Go to first page", "Go to previous page", "Go to next page", "Go to last page"],
    pageNumber: "Page number",
    pageCount: "8 pages",
    pageSize: "Rows per page",
    showing: "Showing 41–50 of 80",
  },
  {
    lang: "de",
    navigation: "Seitennavigation",
    buttons: ["Erste Seite", "Vorherige Seite", "Nächste Seite", "Letzte Seite"],
    pageNumber: "Seitennummer",
    pageCount: "8 Seiten",
    pageSize: "Zeilen pro Seite",
    showing: "Ergebnisse 41–50 von 80",
  },
] as const;

const narrow = 286;
const wide = 900;
const scenarios = (["input", "dropdown"] as const).flatMap((pageSelector) =>
  (["ltr", "rtl"] as const).flatMap((direction) => locales.map((locale) => ({pageSelector, direction, locale})))
);

function Pager({width, pageSelector}: {width: number; pageSelector: "input" | "dropdown"}) {
  const [selected, setPage] = useState(2);
  const [perPage, setPerPage] = useState(10);
  return (
    <div style={{width}}>
      <Pagination page={selected} setPage={setPage} perPage={perPage} totalCount={80}>
        <PaginationInfo />
        <PaginationPageSize value={perPage} onChange={setPerPage} options={[5, 10]} />
        <PaginationControls pageSelector={pageSelector} />
      </Pagination>
    </div>
  );
}

function expectWithinPager(pager: Element, parts: Element[]) {
  const bounds = pager.getBoundingClientRect();
  for (const part of parts) {
    const rect = part.getBoundingClientRect();
    const name = part.getAttribute("aria-label") ?? part.textContent ?? part.tagName;
    expect(rect.left, name).toBeGreaterThanOrEqual(bounds.left);
    expect(rect.right, name).toBeLessThanOrEqual(bounds.right);
  }
  expect(pager.scrollWidth).toBe(pager.clientWidth);
}

afterEach(() => {
  cleanup();
  resetDirection();
});

it("aligns the range and controls at opposite ends and preserves a large page on resize", () => {
  const fixture = (width: number) => (
    <div style={{width}}>
      <Pagination page={4096} perPage={10} totalCount={100000} setPage={() => {}} />
    </div>
  );
  const {getByRole, getByText, rerender} = render(fixture(wide));
  const pager = getByRole("navigation");
  const controls = pager.querySelector('[data-slot="pagination-controls"]')!;
  const field = getByRole("textbox");
  expect(getByText("Showing 40951–40960 of 100000").getBoundingClientRect().left).toBe(pager.getBoundingClientRect().left);
  expect(controls.getBoundingClientRect().right).toBe(pager.getBoundingClientRect().right);
  expect(getComputedStyle(controls).backgroundImage).toContain("linear-gradient");
  expect(controls).not.toHaveTextContent("/ 10000");
  expect(pager.querySelector('[data-slot="pagination-separator"]')).toBeNull();
  field.focus();
  rerender(fixture(254));
  expect(field).toHaveFocus();
  expect(field).toHaveAccessibleDescription("10000 pages");
  expect(field.scrollWidth).toBeLessThanOrEqual(field.clientWidth);
});

it.for(["ltr", "rtl"] as const)("groups the range and size picker before navigation in %s", (dir) => {
  const fixture = (width: number) => (
    <div dir={dir} style={{width}}>
      <Pagination perPage={25} totalCount={500} setPage={() => {}} setPerPage={() => {}} />
    </div>
  );
  const {getByRole, getByText, rerender} = render(fixture(wide));
  const pager = getByRole("navigation");
  const range = getByText("Showing 1–25 of 500");
  const divider = getByRole("separator");
  const size = pager.querySelector('[data-slot="pagination-page-size"]')!;
  const controls = pager.querySelector('[data-slot="pagination-controls"]')!;
  const start = dir === "ltr" ? "left" : "right";
  const end = dir === "ltr" ? "right" : "left";
  const gap = (before: Element, after: Element) => Math.abs(after.getBoundingClientRect()[start] - before.getBoundingClientRect()[end]);
  expect(divider).toHaveAttribute("aria-orientation", "vertical");
  expect(divider).toBeVisible();
  expect(range.getBoundingClientRect()[start]).toBe(pager.getBoundingClientRect()[start]);
  expect(gap(range, divider)).toBe(gap(divider, size));
  expect(gap(divider, size)).toBeLessThan(gap(size, controls));
  expect(controls.getBoundingClientRect()[end]).toBe(pager.getBoundingClientRect()[end]);

  rerender(fixture(254));
  expect(divider).not.toBeVisible();
  expect(size.getBoundingClientRect().top).toBeGreaterThanOrEqual(range.getBoundingClientRect().bottom);
  expectWithinPager(pager, [range, size, controls]);
});

it.for(["ltr", "rtl"] as const)("fits the page size and chevron together with equal padding in %s", (dir) => {
  document.documentElement.dir = dir;
  const sizes = [5, 25, 250, 1000];
  const fixture = (perPage: number) => (
    <Pagination perPage={perPage} pageSizeOptions={sizes} setPerPage={() => {}} totalCount={5000} setPage={() => {}} />
  );
  const {getByRole, rerender} = render(fixture(5));
  let previousWidth = 0;
  for (const perPage of sizes) {
    rerender(fixture(perPage));
    const trigger = getByRole("combobox", {name: "Rows per page"});
    const box = trigger.getBoundingClientRect();
    const icon = trigger.querySelector("svg")!.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(trigger.querySelector('[data-slot="select-value"]')!);
    const digits = range.getBoundingClientRect();
    expect(digits.width).toBeGreaterThan(0);
    const [left, right] = dir === "ltr" ? [digits, icon] : [icon, digits];
    expect(left.left - box.left).toBeCloseTo(box.right - right.right, 0);
    expect(right.left - left.right).toBeCloseTo(6, 0);
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThan(previousWidth);
    previousWidth = box.width;
  }
});

it.for(scenarios)(
  "$pageSelector pagers keep all actions and selected page across 286px and wide hosts ($locale.lang, $direction)",
  async ({pageSelector, direction, locale}) => {
    await page.viewport(1280, 720);
    document.documentElement.dir = direction;
    const fixture = (width: number) => (
      <DirectionProvider direction={direction}>
        <RixlLocaleProvider translations={{pagination: locale.lang === "de" ? german : {}}}>
          <Pager width={width} pageSelector={pageSelector} />
        </RixlLocaleProvider>
      </DirectionProvider>
    );
    const {rerender} = render(fixture(narrow));
    const pager = page.getByRole("navigation", {name: locale.navigation});
    const buttons = locale.buttons.map((name) => pager.getByRole("button", {name}));
    const [first, previous, next, last] = buttons;
    const pageSize = pager.getByRole("combobox", {name: locale.pageSize});
    const selector = pager.getByRole(pageSelector === "input" ? "textbox" : "combobox", {name: locale.pageNumber});
    const info = pager.getByText(locale.showing);
    const controls = pager.element().querySelector('[data-slot="pagination-controls"]')!;
    const selectedPage = () => {
      const control = selector.element();
      return control instanceof HTMLInputElement ? control.value : control.querySelector('[data-slot="select-value"]')?.textContent;
    };

    await first.click();
    await expect.element(previous).toBeDisabled();
    await last.click();
    await expect.element(next).toBeDisabled();
    await previous.click();
    await expect.element(next).toBeEnabled();
    await next.click();
    await expect.element(last).toBeDisabled();

    if (pageSelector === "input") {
      await selector.fill("5");
      await userEvent.keyboard("{Enter}");
    } else {
      await selector.click();
      await page.getByRole("option", {name: "5", exact: true}).click();
    }

    await expect.element(info).toBeVisible();
    const visible = [
      pageSize.element(),
      pager.getByText(locale.pageSize).element(),
      info.element(),
      selector.element(),
      ...buttons.map((button) => button.element()),
    ];
    expectWithinPager(pager.element(), visible);
    for (const button of buttons) {
      const {width, height} = button.element().getBoundingClientRect();
      expect(width).toBeGreaterThanOrEqual(44);
      expect(height).toBeGreaterThanOrEqual(44);
      expect(width).toBe(height);
      expect(parseFloat(getComputedStyle(button.element()).borderRadius)).toBeGreaterThanOrEqual(width / 2);
      expect(button.element().className).toContain("shadow-none");
      expect(button.element().className).toContain("border-0");
    }
    const iconWidth = (button: typeof first) => button.element().querySelector("svg")!.getBoundingClientRect().width;
    expect(iconWidth(previous)).toBeGreaterThan(iconWidth(first));
    expect(iconWidth(next)).toBeGreaterThan(iconWidth(last));
    expect(getComputedStyle(controls).overflow).not.toBe("hidden");
    if (pageSelector === "input") {
      expect(selector.element().className).toContain("tabular-nums");
      expect(selector.element().className).toContain("text-center");
    }

    await expect.element(selector).toHaveFocus();
    rerender(fixture(254));
    expectWithinPager(pager.element(), visible);
    await expect.element(selector).toHaveAccessibleDescription(locale.pageCount);
    expect(selector.element().getBoundingClientRect().width).toBeGreaterThanOrEqual(44);
    rerender(fixture(wide));
    await expect.element(info).toBeVisible();
    await expect.element(selector).toHaveFocus();
    expect(selectedPage()).toBe("5");
    expectWithinPager(pager.element(), visible);
    const centers = visible.map((element) => {
      const {top, height} = element.getBoundingClientRect();
      return top + height / 2;
    });
    expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(1);

    rerender(fixture(narrow));
    await expect.element(selector).toHaveFocus();
    await expect.element(next).toBeEnabled();
    await userEvent.keyboard("{Tab}");
    await expect.element(next).toHaveFocus();
    expect(getComputedStyle(next.element()).boxShadow).not.toBe("none");
    await userEvent.keyboard("{Enter}");
    await expect.poll(selectedPage).toBe("6");

    await pageSize.click();
    await page.getByRole("option", {name: "5", exact: true}).click();
    await expect.element(pageSize).toHaveTextContent("5");
    await expect.element(pageSize).toHaveFocus();
  }
);
