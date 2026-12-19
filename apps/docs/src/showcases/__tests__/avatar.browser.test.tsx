import axe from "axe-core";
import {flushSync} from "react-dom";
import {createRoot} from "react-dom/client";
import {afterEach, beforeEach, expect, it, vi} from "vite-plus/test";
import {page} from "vite-plus/test/browser";
import {Showcase, examples} from "../avatar";
import "../../styles.css";

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  expect(examples[0].id).toBe("generated");
  const First = examples[0].render;
  flushSync(() => root.render(<First state={{}} />));
});
afterEach(() => {
  vi.restoreAllMocks();
  flushSync(() => root.unmount());
  host.remove();
  document.documentElement.style.removeProperty("font-size");
});

function artwork(panel: Element) {
  const svg = panel.querySelector("svg")!;
  return {
    orientation: svg.querySelector("g")?.getAttribute("transform"),
    paths: Array.from(svg.querySelectorAll("path"), (path) => path.getAttribute("d")),
    stops: Array.from(svg.querySelectorAll("stop"), (stop) => stop.getAttribute("stop-color")),
  };
}

function gallery() {
  return page.getByRole("list", {name: "Classic folds"}).element();
}

it("renders generated fold artwork in the overview tile", () => {
  flushSync(() => root.render(<Showcase />));
  const avatars = Array.from(host.querySelectorAll('[data-slot="avatar"]'));
  expect(avatars).toHaveLength(3);
  for (const avatar of avatars) {
    expect(avatar.querySelector("svg")).not.toBeNull();
  }
  expect(new Set(avatars.map((avatar) => artwork(avatar).stops.join())).size).toBe(3);
});

it("shows twelve distinct names and keeps their artwork when the docs theme changes", () => {
  const grid = gallery();
  const items = Array.from(grid.querySelectorAll("li"));
  expect(new Set(items.map((item) => item.textContent)).size).toBe(12);
  expect(items.slice(0, 4).map((item) => item.textContent)).toEqual(["Max", "Yusuf", "Toheeb", "Elizabeth"]);
  expect(grid.textContent).not.toContain("Maksim");
  const initial = items.map(artwork);
  for (const art of initial) {
    const match = art.orientation?.match(/rotate\((-?\d+) 50 50\)/);
    expect(match).not.toBeNull();
    const tilt = Math.abs(Number(match![1]));
    expect(tilt).toBeGreaterThanOrEqual(10);
    expect(tilt).toBeLessThanOrEqual(32);
  }

  expect(new Set(initial.map((art) => art.stops.join())).size).toBe(12);
  expect(new Set(initial.map((art) => art.paths.join())).size).toBe(12);
  host.className = "light";
  const color = getComputedStyle(items[0]).color;
  host.className = "dark";
  expect(getComputedStyle(items[0]).color).not.toBe(color);
  expect(items.map(artwork)).toEqual(initial);
});

it("varies the direction of the light with the folds and leaves a visible highlight", () => {
  const avatars = Array.from(gallery().querySelectorAll("svg"));
  const directions = new Set(avatars.map((svg) => svg.querySelector("path")!.getCTM()!.a));
  expect(directions.size).toBeGreaterThan(1);
  for (const svg of avatars) {
    const [, highlight, front] = svg.querySelectorAll("path");
    const points = Array.from({length: 100}, (_, y) => new DOMPoint(50, y));
    const band = points.filter((point) => highlight.isPointInFill(point) && !front.isPointInFill(point));
    expect(band.length, svg.closest("li")?.textContent).toBeGreaterThanOrEqual(8);
  }
});

it("edits the first avatar, avoids duplicate samples and restores Max when cleared", async () => {
  const grid = gallery();
  const input = page.getByRole("textbox", {name: "Name"});
  await expect.element(input).toHaveValue("Max");
  const initial = artwork(grid);
  await input.fill("Maksim");
  expect(artwork(grid).paths).not.toEqual(initial.paths);
  expect(artwork(grid).stops).not.toEqual(initial.stops);
  await input.fill("  Renée  ");
  const custom = artwork(grid);
  await input.fill("RENE\u0301E");
  expect(artwork(grid)).toEqual(custom);
  await input.fill("sora");
  expect(grid.textContent?.toLowerCase().match(/sora/g)).toHaveLength(1);
  expect(grid.children).toHaveLength(12);
  await input.fill("");
  expect(artwork(grid)).toEqual(initial);
  vi.spyOn(Math, "random").mockReturnValue(0.4);
  const names = Array.from(grid.children, (item) => item.textContent);
  await page.getByRole("button", {name: "Shuffle"}).click();
  const shuffled = Array.from(grid.children, (item) => item.textContent);
  expect(new Set(shuffled).size).toBe(12);
  expect(shuffled.slice(1)).not.toEqual(names.slice(1));
  expect(artwork(grid)).not.toEqual(initial);
});

it("labels the gallery and controls", async () => {
  const {violations} = await axe.run(host, {runOnly: {type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]}});
  expect(violations.map(({id}) => id)).toEqual([]);
});

it.each([16, 20])("resizes two rows of six and wraps long names at a %ipx root", async (size) => {
  const grid = gallery();
  document.documentElement.style.fontSize = size + "px";
  host.style.width = "44rem";
  const avatars = Array.from(grid.querySelectorAll('[data-slot="avatar"]'));
  expect(avatars).toHaveLength(12);
  const tops = avatars.map((avatar) => avatar.getBoundingClientRect().top);
  expect(new Set(tops).size).toBe(2);
  expect(tops[5]).toBe(tops[0]);
  expect(tops[6]).toBeGreaterThan(tops[5]);
  const initial = avatars.map(artwork);
  expect(avatars[0].getBoundingClientRect().width).toBeCloseTo((90 * size) / 16);
  for (const width of [32, 24, 90]) {
    const button = page.getByRole("button", {name: width + " px"});
    await button.click();
    await expect.element(button).toHaveAttribute("aria-pressed", "true");
    for (const avatar of avatars) expect(avatar.getBoundingClientRect().width).toBeCloseTo((width * size) / 16);
    expect(avatars.map(artwork)).toEqual(initial);
  }
  host.style.width = "260px";
  host.dir = "rtl";
  const name = "طويل".repeat(12);
  await page.getByRole("textbox", {name: "Name"}).fill(name);
  expect(grid.textContent).toContain(name);
  expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth);
  expect(grid.scrollWidth).toBeLessThanOrEqual(grid.clientWidth);
});

it.each(["ltr", "rtl"])("overlaps the member avatars evenly in %s", async (dir) => {
  host.dir = dir;
  const Stack = examples.find((example) => example.id === "stacked")!.render;
  flushSync(() => root.render(<Stack state={{}} />));
  const members = page.getByRole("list", {name: "Team members"}).element();
  const items = Array.from(members.querySelectorAll("li"));
  expect(items.at(-1)?.textContent).toContain("+3");
  for (const size of [16, 20]) {
    document.documentElement.style.fontSize = size + "px";
    const bounds = items.map((item) => item.getBoundingClientRect());
    for (let i = 1; i < bounds.length; i++) {
      const step = (bounds[i].left - bounds[i - 1].left) * (dir === "ltr" ? 1 : -1);
      expect(step).toBeCloseTo(bounds[i].width - size * 0.5);
    }
  }
});
