import {describe, expect, it, vi} from "vitest";
import {getTableSelection} from "../selection";

function allState(visible: readonly string[], selected: readonly string[]) {
  const selection = getTableSelection(visible, selected, vi.fn());
  return {
    checked: selection.all.checked,
    indeterminate: selection.all.indeterminate,
    disabled: selection.all.disabled,
  };
}

describe("getTableSelection", () => {
  it.each([
    {state: "empty-page", visible: [], selected: [], expected: {checked: false, indeterminate: false, disabled: true}},
    {state: "unselected", visible: ["a", "b"], selected: [], expected: {checked: false, indeterminate: false, disabled: false}},
    {state: "partial", visible: ["a", "b"], selected: ["a"], expected: {checked: false, indeterminate: true, disabled: false}},
    {state: "all-visible", visible: ["a", "b"], selected: ["a", "b"], expected: {checked: true, indeterminate: false, disabled: false}},
    {
      state: "all-visible-with-off-page",
      visible: ["a"],
      selected: ["a", "c"],
      expected: {checked: true, indeterminate: false, disabled: false},
    },
  ] as const)("exposes the $state select-all state", ({visible, selected, expected}) => {
    expect(allState(visible, selected)).toEqual(expected);
  });

  it("selecting all visible rows preserves selections outside the page", () => {
    const change = vi.fn();
    const selection = getTableSelection(["a", "b"], ["a", "c"], change);

    selection.all.onCheckedChange(true);

    expect(change).toHaveBeenCalledWith(["a", "c", "b"]);
  });

  it("clearing all visible rows preserves selections outside the page", () => {
    const change = vi.fn();
    const selection = getTableSelection(["a", "b"], ["a", "c"], change);

    selection.all.onCheckedChange(false);

    expect(change).toHaveBeenCalledWith(["c"]);
  });

  it("adds a row without dropping other selections", () => {
    const change = vi.fn();

    getTableSelection(["a", "b"], ["a", "c"], change).row("b").onCheckedChange(true);

    expect(change).toHaveBeenCalledWith(["a", "c", "b"]);
  });

  it("removes a row without dropping other selections", () => {
    const change = vi.fn();

    getTableSelection(["a", "b"], ["a", "c"], change).row("a").onCheckedChange(false);

    expect(change).toHaveBeenCalledWith(["c"]);
  });
});
