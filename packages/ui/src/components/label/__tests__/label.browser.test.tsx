import {afterEach, describe, expect, it, vi} from "vitest";
import {cleanup, render, screen} from "@testing-library/react";
import {Label} from "../label";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Label Browser Mode", () => {
  it("invents no name for the tooltip trigger when tooltipAriaLabel is missing", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <>
        <Label htmlFor="email" tooltip="Help">
          Email
        </Label>
        <input id="email" />
      </>
    );
    expect(screen.getByRole("button")).not.toHaveAccessibleName();
  });
});
