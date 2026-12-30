import {assert, property, string} from "fast-check";
import {describe, expect, it} from "vitest";
import {avatarFolds} from "../avatar-folds";

function hue(stop: string) {
  return Number(stop.split(" ").at(-1)?.slice(0, -1));
}

describe("avatarFolds", () => {
  it.each([
    ["Max", 10, 35],
    ["Maksim", 10, 35],
    ["Yusuf", 135, 165],
    ["Toheeb", 235, 270],
    ["Elizabeth", 320, 355],
  ] as const)("keeps the chosen color family for %s", (name, min, max) => {
    const {gradients} = avatarFolds(name);
    const midtone = hue(gradients[0][2]);
    expect(midtone).toBeGreaterThanOrEqual(min);
    expect(midtone).toBeLessThanOrEqual(max);
  });

  it("keeps the seeded artwork stable", () => {
    const glint = "oklch(0.926 0.081 32.99)";
    const lit = "oklch(0.776 0.172 32.99)";
    const base = "oklch(0.616 0.269 24.02)";
    const shade = "oklch(0.396 0.216 6.62)";
    const deep = "oklch(0.256 0.129 3.98)";

    expect(avatarFolds("Max")).toEqual({
      angle: -13,
      flip: false,
      shadow: deep,
      gradients: [
        [glint, lit, base],
        [lit, base, shade, deep],
        [glint, lit, base, shade],
        [lit, base, shade, deep],
      ],
      vectors: [
        {x1: 0.15, y1: 0.1, x2: 0.65, y2: 0.62},
        {x1: 0.22, y1: 0.04, x2: 0.7, y2: 0.54},
        {x1: 0.2, y1: 0, x2: 0.44, y2: 0.48},
        {x1: 0.28, y1: 0, x2: 0.62, y2: 0.68},
      ],
      paths: ["M-20 66 C29 33 35 6 83 -15H130V130H-20Z", "M-20 38 C30 64 66 27 120 26V130H-20Z", "M-20 66 C34 56 63 79 120 69V130H-20Z"],
    });
  });

  it.each([
    {
      name: "Yusuf",
      angle: 24,
      flip: false,
      shadow: "oklch(0.249 0.095 172.78)",
      paths: ["M-20 58 C29 30 54 12 75 -15H130V130H-20Z", "M-20 43 C27 60 82 19 120 42V130H-20Z", "M-20 67 C35 49 66 80 120 69V130H-20Z"],
    },
    {
      name: "Elizabeth",
      angle: -14,
      flip: true,
      shadow: "oklch(0.239 0.126 320.88)",
      paths: ["M-20 59 C14 28 38 7 54 -15H130V130H-20Z", "M-20 42 C33 20 77 61 120 31V130H-20Z", "M-20 75 C38 75 69 54 120 71V130H-20Z"],
    },
  ])("keeps the lighting decisions stable for $name", ({name, angle, flip, shadow, paths}) => {
    const artwork = avatarFolds(name);

    expect({
      angle: artwork.angle,
      flip: artwork.flip,
      shadow: artwork.shadow,
      paths: artwork.paths,
    }).toEqual({angle, flip, shadow, paths});
  });

  it("derives distinct colors and curves with nearby hues and bounded diagonal tilts", () => {
    const avatars = Array.from({length: 512}, (_, index) => avatarFolds(`Guest ${index}`));
    expect(new Set(avatars.map((art) => art.gradients.flat().join())).size).toBe(avatars.length);
    expect(new Set(avatars.map((art) => art.paths.join())).size).toBe(avatars.length);
    expect(new Set(avatars.map((art) => art.angle)).size).toBeGreaterThan(30);
    expect(new Set(avatars.map((art) => art.flip)).size).toBe(2);
    for (const {angle, gradients} of avatars) {
      expect(Math.abs(angle)).toBeGreaterThanOrEqual(10);
      expect(Math.abs(angle)).toBeLessThanOrEqual(32);
      const midtone = hue(gradients[0][2]);
      const distances = gradients.flat().map((stop) => Math.abs(((hue(stop) - midtone + 540) % 360) - 180));
      expect(Math.max(...distances)).toBeLessThan(30);
    }
  });

  it("[property] generates deterministic, finite artwork invariant to case and normalization", () => {
    assert(
      property(string({minLength: 1}), (name) => {
        const first = avatarFolds(name);
        expect(avatarFolds(name.toUpperCase())).toEqual(first);
        expect(avatarFolds(name.normalize("NFD"))).toEqual(first);
        expect(Math.abs(first.angle)).toBeGreaterThanOrEqual(10);
        expect(Math.abs(first.angle)).toBeLessThanOrEqual(32);
        expect(typeof first.flip).toBe("boolean");
        expect(first.gradients).toHaveLength(4);
        expect(first.paths).toHaveLength(3);
        for (const stop of first.gradients.flat()) {
          expect(stop).toMatch(/^oklch\(\d+\.\d{3} \d+\.\d{3} \d+\.\d{2}\)$/);
        }
      })
    );
  });
});
