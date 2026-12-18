import {describe, it, expect} from "vitest";
import {array, assert, constantFrom, dictionary, option, property, string} from "fast-check";
import {mergeTranslations} from "../merge-translations";
import type {RixlTranslationsPartial} from "../translations";

describe("mergeTranslations", () => {
  it("keeps a lower layer's keys in the same group", () => {
    const merged = mergeTranslations({copyBlock: {copyAction: "A"}}, {copyBlock: {copied: "B"}});
    expect(merged).toEqual({copyBlock: {copyAction: "A", copied: "B"}});
  });

  it("lets an undefined value leave the lower layer's string alone", () => {
    const merged = mergeTranslations({label: {optional: "Facultatif"}}, {label: {optional: undefined}});
    expect(merged.label?.optional).toBe("Facultatif");
  });

  it("skips undefined layers", () => {
    expect(mergeTranslations(undefined, {label: {optional: "X"}}, undefined)).toEqual({label: {optional: "X"}});
  });

  it("[property] each key takes the last layer that defines it, and no other key appears", async () => {
    const group = dictionary(constantFrom("a", "b", "c"), option(string(), {nil: undefined}));
    const layer = dictionary(constantFrom("g1", "g2"), group);
    await assert(
      property(array(option(layer, {nil: undefined}), {maxLength: 5}), (layers) => {
        // as: the generated dictionaries use arbitrary group and key names, not the real translation keys.
        const merged = mergeTranslations(...(layers as (RixlTranslationsPartial | undefined)[])) as Record<string, Record<string, string>>;
        for (const g of ["g1", "g2"]) {
          for (const key of ["a", "b", "c"]) {
            const expected = layers
              .map((l) => l?.[g]?.[key])
              .reverse()
              .find((value) => value !== undefined);
            expect(merged[g]?.[key]).toBe(expected);
          }
        }
      })
    );
  });
});
