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
