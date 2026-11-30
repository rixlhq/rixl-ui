import {afterEach, describe, expect, it, vi} from "vite-plus/test";
import {byTitle} from "../registry";

describe("byTitle", () => {
  afterEach(() => vi.restoreAllMocks());

  it("orders titles the same whatever the browser's locale, so pre-rendered pages hydrate", () => {
    const compare = String.prototype.localeCompare;
    vi.spyOn(String.prototype, "localeCompare").mockImplementation(function (this: string, that, locales, options) {
      return compare.call(this, that, locales ?? "cs", options);
    });
    const titles = [{title: "Hover Card"}, {title: "Checkbox"}].sort(byTitle).map((s) => s.title);
    expect(titles).toEqual(["Checkbox", "Hover Card"]);
  });
});
