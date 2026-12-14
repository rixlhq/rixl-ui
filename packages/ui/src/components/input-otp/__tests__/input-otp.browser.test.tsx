import {afterEach, describe, expect, it} from "vitest";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {InputOTP, InputOTPGroup, InputOTPSlot} from "../input-otp";

function Code({invalid}: {invalid?: boolean}) {
  return (
    <InputOTP maxLength={3} aria-label="Verification code" defaultValue="12">
      <InputOTPGroup>
        <InputOTPSlot index={0} aria-invalid={invalid} />
        <InputOTPSlot index={1} aria-invalid={invalid} />
        <InputOTPSlot index={2} aria-invalid={invalid} />
      </InputOTPGroup>
    </InputOTP>
  );
}

const slots = () => [...document.querySelectorAll<HTMLElement>("[data-slot='input-otp-slot']")].map((slot) => getComputedStyle(slot));

describe("InputOTP Browser Mode", () => {
  afterEach(() => {
    cleanup();
  });

  it("separates adjacent digits with one inline divider", () => {
    render(<Code />);
    const [first, middle, last] = slots();
    expect([first.borderInlineStartWidth, middle.borderInlineStartWidth, last.borderInlineStartWidth]).toEqual(["0px", "1px", "1px"]);
    expect([first.borderStartStartRadius, middle.borderStartStartRadius, last.borderStartStartRadius]).not.toEqual(["0px", "0px", "0px"]);
    expect([middle.borderStartStartRadius, middle.borderStartEndRadius]).toEqual(["0px", "0px"]);
    expect(last.borderStartEndRadius).not.toBe("0px");
  });

  it("marks the whole code when slots are invalid", () => {
    render(<Code invalid />);
    const code = document.querySelector("[data-input-otp-container]")!;
    const danger = document.createElement("span");
    danger.style.color = "var(--rixl-danger)";
    code.append(danger);
    expect(getComputedStyle(code).borderTopColor).toBe(getComputedStyle(danger).color);
  });

  it("has no WCAG 2.2 AA violations", async () => {
    render(<Code />);
    expect(await axeViolations(document.body)).toEqual([]);
  });
});
