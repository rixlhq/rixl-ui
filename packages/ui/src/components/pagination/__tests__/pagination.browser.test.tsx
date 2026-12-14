import {useState} from "react";
import {describe, expect, it, afterEach} from "vitest";
import {page, userEvent} from "vitest/browser";
import {render, cleanup} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {Pagination, PaginationControls, PaginationInfo, PaginationPageSize, PaginationSeparator} from "../index";

function Demo({
  onPage,
  onSize,
  pageSelector,
}: {
  onPage?: (page: number) => void;
  onSize?: (size: number) => void;
  pageSelector?: "input" | "dropdown";
}) {
  const [current, setCurrent] = useState(2);
  const [perPage, setPerPage] = useState(25);
  return (
    <Pagination
      page={current}
      setPage={(next) => {
        onPage?.(next);
        setCurrent(next);
      }}
      perPage={perPage}
      totalCount={500}
    >
      <PaginationInfo />
      <PaginationSeparator />
      <PaginationPageSize
        value={perPage}
        onChange={(size) => {
          onSize?.(size);
          setPerPage(size);
        }}
      />
      <PaginationControls pageSelector={pageSelector} />
    </Pagination>
  );
}

describe("Pagination Browser Mode", () => {
  afterEach(() => {
    cleanup();
  });

  it("moves pages with the step buttons", async () => {
    const seen: number[] = [];
    render(<Demo onPage={(next) => seen.push(next)} />);

    await userEvent.click(page.getByRole("button", {name: "Go to next page"}));
    expect(seen).toEqual([3]);
    await expect.element(page.getByRole("textbox", {name: "Page number"})).toHaveValue("3");
  });

  it("replaces the selected page in one keystroke and only requests it once on Enter then Tab", async () => {
    const seen: number[] = [];
    render(<Demo onPage={(next) => seen.push(next)} />);
    const input = page.getByRole("textbox", {name: "Page number"});
    await input.click();
    await userEvent.keyboard("5{Enter}{Tab}");
    expect(seen).toEqual([5]);
    await expect.element(page.getByRole("button", {name: "Go to next page"})).toHaveFocus();
  });

  it("commits once while awaiting a page response without submitting the parent form", async () => {
    const requests: number[] = [];
    let submitted = false;
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitted = true;
        }}
      >
        <Pagination page={2} setPage={(next) => requests.push(next)} perPage={10} totalCount={120} />
        <button type="submit">Save</button>
      </form>
    );
    const input = page.getByRole("textbox", {name: "Page number"});
    await input.click();
    await userEvent.keyboard("5{Enter}{Tab}");
    expect(submitted).toBe(false);
    expect(requests).toEqual([5]);
    await expect.element(input).toHaveValue("5");
  });

  it("keeps keyboard focus inside the pager when the activated jump becomes disabled", async () => {
    render(<Demo />);
    const last = page.getByRole("button", {name: "Go to last page"});
    last.element().focus();
    await userEvent.keyboard("{Enter}");
    await expect.element(last).toBeDisabled();
    expect(page.getByRole("navigation").element().contains(document.activeElement)).toBe(true);
  });

  it("returns to the first page and updates the page choices when the default size picker changes", async () => {
    function Pager() {
      const [current, setCurrent] = useState(3);
      const [perPage, setPerPage] = useState(10);
      return (
        <Pagination
          page={current}
          setPage={setCurrent}
          totalCount={80}
          perPage={perPage}
          setPerPage={setPerPage}
          pageSizeOptions={[10, 20]}
          pageSelector="dropdown"
        />
      );
    }
    render(<Pager />);
    const size = page.getByRole("combobox", {name: "Rows per page"});
    expect(getComputedStyle(size.element()).cursor).toBe("pointer");
    await size.click();
    await expect.element(page.getByRole("option", {name: "20"})).toBeVisible();
    expect(page.getByRole("option").all()).toHaveLength(2);
    await page.getByRole("option", {name: "20"}).click();
    await expect.element(size).toHaveFocus();
    await expect.element(page.getByText("Showing 1–20 of 80")).toBeVisible();
    const selector = page.getByRole("combobox", {name: "Page number"});
    expect(getComputedStyle(selector.element()).cursor).toBe("pointer");
    await expect.element(selector).toHaveAccessibleDescription("4 pages");
    await selector.click();
    await expect.element(page.getByRole("option", {name: "4"})).toBeVisible();
    expect(page.getByRole("option").all()).toHaveLength(4);
  });

  it("changes the page size through the Select", async () => {
    const sizes: number[] = [];
    render(<Demo onSize={(size) => sizes.push(size)} />);

    await userEvent.click(page.getByRole("combobox", {name: "Rows per page"}));
    await userEvent.click(page.getByRole("option", {name: "50"}));
    expect(sizes).toEqual([50]);
  });

  it("resets the requested page even when a smaller result set has clamped it to page one", async () => {
    const pages: number[] = [];
    render(<Pagination page={3} setPage={(next) => pages.push(next)} totalCount={40} perPage={50} setPerPage={() => {}} />);
    await expect.element(page.getByRole("textbox")).toHaveValue("1");
    await page.getByRole("combobox", {name: "Rows per page"}).click();
    await page.getByRole("option", {name: "25", exact: true}).click();
    expect(pages).toEqual([1]);
  });

  it("goes to a page picked from the dropdown selector", async () => {
    const seen: number[] = [];
    render(<Demo pageSelector="dropdown" onPage={(next) => seen.push(next)} />);

    expect(document.querySelector('input[inputmode="numeric"]')).toBeNull();
    await userEvent.click(page.getByRole("combobox", {name: "Page number"}));
    await userEvent.click(page.getByRole("option", {name: "4"}));
    expect(seen).toEqual([4]);
  });

  it("has no WCAG 2.2 AA violations with the page-size popup open", async () => {
    render(<Demo />);
    await userEvent.click(page.getByRole("combobox", {name: "Rows per page"}));
    await expect.element(page.getByRole("option", {name: "50"})).toBeVisible();

    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("has no WCAG 2.2 AA violations with the page dropdown open", async () => {
    render(<Demo pageSelector="dropdown" />);
    await userEvent.click(page.getByRole("combobox", {name: "Page number"}));
    await expect.element(page.getByRole("option", {name: "4"})).toBeVisible();

    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("has no WCAG 2.2 AA violations", async () => {
    render(<Demo />);
    await expect.element(page.getByRole("navigation", {name: "Pagination"})).toBeVisible();

    expect(await axeViolations(document.body)).toEqual([]);
  });
});
