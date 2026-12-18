import {afterEach, describe, expect, it} from "vitest";
import {page, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot} from "../input-otp";

const hostWidth = 238;

function Digits({start, count}: {start: number; count: number}) {
  return (
    <InputOTPGroup>
      {Array.from({length: count}, (_, offset) => {
        const index = start + offset;
        return <InputOTPSlot key={index} index={index} />;
      })}
    </InputOTPGroup>
  );
}

describe.each(["ltr", "rtl"] as const)("InputOTP layout in %s", (dir) => {
  afterEach(cleanup);

  it.each([4, 6, 8])("fits %i digits in 238px and preserves code order on typing and pasting", async (length) => {
    const groupSize = length === 4 ? length : length / 2;
    const typed = "12345678".slice(0, length);
    const pasted = "87654321".slice(0, length);
    const {getByTestId} = render(
      <>
        <div className="flex items-start" dir={dir} style={{width: hostWidth}} data-testid="host">
          <InputOTP maxLength={length} aria-label="Verification code">
            <Digits start={0} count={groupSize} />
            {length > groupSize ? (
              <>
                <InputOTPSeparator />
                <Digits start={groupSize} count={groupSize} />
              </>
            ) : null}
          </InputOTP>
        </div>
        <input aria-label="Code to copy" defaultValue={pasted} readOnly />
      </>
    );
    const host = getByTestId("host");
    const input = page.getByRole("textbox", {name: "Verification code", exact: true});
    const slots = [...host.querySelectorAll("[data-slot='input-otp-slot']")];
    const container = host.querySelector("[data-input-otp-container]")!;
    expect(host.querySelectorAll(".rixl-glass")).toHaveLength(1);
    expect(getComputedStyle(container).backgroundClip).toBe("border-area, border-area, border-box");
    for (const slot of slots) {
      expect(getComputedStyle(slot).backgroundImage).toBe("none");
      expect(getComputedStyle(slot).boxShadow).toBe("none");
    }
    const last = slots[length - 1];

    expect(host.scrollWidth).toBeLessThanOrEqual(hostWidth);
    await userEvent.tab();
    await expect.element(input).toHaveFocus();
    await userEvent.keyboard(typed.slice(0, -1));
    await expect.poll(() => last.getAttribute("data-active")).toBe("true");
    expect(getComputedStyle(last).outlineStyle).toBe("solid");
    expect(getComputedStyle(last).outlineWidth).toBe("2px");
    await userEvent.keyboard(typed.slice(-1));
    await expect.element(input).toHaveValue(typed);
    expect(slots.map((slot) => slot.textContent).join("")).toBe(typed);

    await userEvent.tab();
    await expect.element(page.getByRole("textbox", {name: "Code to copy", exact: true})).toHaveFocus();
    await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}{ControlOrMeta>}c{/ControlOrMeta}");
    await userEvent.tab({shift: true});
    await expect.element(input).toHaveFocus();
    await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}{ControlOrMeta>}v{/ControlOrMeta}");
    await expect.element(input).toHaveValue(pasted);
    expect(slots.map((slot) => slot.textContent).join("")).toBe(pasted);
    await expect.poll(() => last.getAttribute("data-active")).toBe("true");

    const limits = host.getBoundingClientRect();
    const bounds = slots.map((slot) => slot.getBoundingClientRect());
    for (const [index, slot] of bounds.entries()) {
      expect(slot.width).toBeGreaterThan(0);
      expect(slot.left).toBeGreaterThanOrEqual(limits.left);
      expect(slot.right).toBeLessThanOrEqual(limits.right);
      expect(slot.top).toBe(bounds[0].top);
      const next = bounds[index + 1];
      if (next) expect(dir === "rtl" ? next.right <= slot.left : slot.right <= next.left).toBe(true);
    }
    const groupWidths = [...host.querySelectorAll("[data-slot='input-otp-group']")].map((group) => group.getBoundingClientRect().width);
    if (groupWidths.length === 2) expect(groupWidths[0]).toBeCloseTo(groupWidths[1]);
  });
});
