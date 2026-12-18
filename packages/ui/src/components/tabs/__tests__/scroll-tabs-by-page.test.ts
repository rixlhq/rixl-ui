import {describe, expect, it} from "vitest";
import {scrollTabsByPage} from "../scroll-tabs-by-page";

describe("scrollTabsByPage", () => {
  it("ignores a missing tab list", () => {
    expect(() => scrollTabsByPage(null, "end")).not.toThrow();
  });
});
