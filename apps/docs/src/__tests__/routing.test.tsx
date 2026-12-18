import {describe, expect, it} from "vite-plus/test";
import {legacyHashPath} from "../routing";
import {findShowcase, showcaseImport} from "../showcases/registry";

it("lists Banner as the only inline message component", () => {
  const banner = findShowcase("banner");
  expect(banner?.title).toBe("Banner");
  expect(showcaseImport(banner!)).toBe("@rixl/ui/banner");
  expect(findShowcase("alert")).toBeUndefined();
});

describe("legacyHashPath", () => {
  it("turns an old hash link into its path", () => {
    expect(legacyHashPath("#/button")).toBe("/button");
    expect(legacyHashPath("#/")).toBe("/");
  });

  it("keeps the redirect on this site", () => {
    expect(legacyHashPath("#//evil.example/x")).toBeNull();
    expect(legacyHashPath("#/\\evil.example")).toBeNull();
    expect(legacyHashPath("#/button/")).toBe("/button");
  });

  it("ignores in-page anchors", () => {
    expect(legacyHashPath("#docs-main")).toBeNull();
  });
});
