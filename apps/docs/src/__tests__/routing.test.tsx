import {describe, expect, it} from "vite-plus/test";
import {legacyHashPath, resolveRoute} from "../routing";
import {showcases} from "../showcases/registry";

describe("resolveRoute", () => {
  it("maps the root to the overview", () => {
    expect(resolveRoute(showcases, "/")).toEqual({kind: "home"});
  });

  it("maps a component path, with or without a trailing slash, to its showcase", () => {
    expect(resolveRoute(showcases, "/dialog/")).toMatchObject({kind: "showcase", showcase: {path: "dialog"}});
  });

  it("reports an unknown path as not found", () => {
    expect(resolveRoute(showcases, "/nope")).toEqual({kind: "not-found"});
  });
});

describe("legacyHashPath", () => {
  it("turns an old hash link into its path", () => {
    expect(legacyHashPath("#/button")).toBe("/button");
    expect(legacyHashPath("#/")).toBe("/");
  });

  it("ignores in-page anchors", () => {
    expect(legacyHashPath("#docs-main")).toBeNull();
  });
});
