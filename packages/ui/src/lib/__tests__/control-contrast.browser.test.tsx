import {afterEach, describe, expect, it} from "vitest";
import {userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {edgeContrast} from "../../../test/contrast";
import {Card} from "../../components/card";
import {Input, InputArea} from "../../components/input";
import {InputGroup, InputGroupInput} from "../../components/input-group";
import {InputOTP, InputOTPGroup, InputOTPSlot} from "../../components/input-otp";
import {Select, SelectTrigger, SelectValue} from "../../components/select";
import {Separator} from "../../components/separator";

function Fields() {
  return (
    <>
      <Input aria-label="Name" data-testid="field" />
      <InputArea aria-label="Notes" data-testid="field" />
      <InputGroup data-testid="field">
        <InputGroupInput aria-label="URL" />
      </InputGroup>
      <Select>
        <SelectTrigger data-testid="field" aria-label="Country">
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
      </Select>
      <InputOTP aria-label="Code" maxLength={2}>
        <InputOTPGroup>
          <InputOTPSlot index={0} data-testid="field" />
          <InputOTPSlot index={1} data-testid="field" />
        </InputOTPGroup>
      </InputOTP>
    </>
  );
}

afterEach(cleanup);

describe.each(["light", "dark"])("%s field boundaries", (theme) => {
  it.each(["page", "card"])("fields meet 3:1 at rest and hover on %s", async (surface) => {
    const {getByTestId, getAllByTestId} = render(
      <div className={theme === "light" ? "dark" : "light"}>
        <div className={theme}>
          {surface === "page" ? (
            <div className="bg-rixl-bg p-4" data-testid="host">
              <Fields />
            </div>
          ) : (
            <Card data-testid="host">
              <Fields />
            </Card>
          )}
        </div>
      </div>
    );
    const host = getByTestId("host");
    for (const field of getAllByTestId("field")) {
      expect(getComputedStyle(field).borderTopWidth).toBe("1px");
      expect(edgeContrast(field, host, "borderTopColor"), field.dataset.slot).toBeGreaterThanOrEqual(3);
      // The native code input covers the digit slots and receives their pointer events.
      const target = field.closest("[data-input-otp-container]") ?? field;
      await userEvent.hover(target);
      await Promise.all(field.getAnimations().map((animation) => animation.finished));
      expect(edgeContrast(field, host, "borderTopColor"), field.dataset.slot).toBeGreaterThanOrEqual(3);
    }
  });

  it("scopes control overrides without recolouring separators or card borders", async () => {
    const {getByTestId} = render(
      <Card className={theme} data-testid="card">
        <Separator data-testid="line" />
        <Input aria-label="Name" data-testid="field" className="transition-none" />
        <Input aria-label="Custom" data-testid="custom" className="border-rixl-danger shadow-none" />
      </Card>
    );
    const card = getByTestId("card");
    const line = getComputedStyle(getByTestId("line")).backgroundColor;
    const border = getComputedStyle(card).borderTopColor;
    const field = getByTestId("field");
    const before = getComputedStyle(field).borderTopColor;
    const custom = getComputedStyle(getByTestId("custom")).borderTopColor;
    card.style.setProperty("--rixl-control-border", "var(--rixl-primary)");
    card.style.setProperty("--rixl-focus-ring", "var(--rixl-danger)");
    await userEvent.tab();
    expect(getComputedStyle(field).borderTopColor).not.toBe(before);
    expect(field).toHaveFocus();
    expect(getComputedStyle(field).outlineColor).toBe(custom);
    expect(getComputedStyle(field).boxShadow).toContain("inset");
    expect(getComputedStyle(getByTestId("custom")).boxShadow).not.toContain("inset");
    expect(getComputedStyle(getByTestId("custom")).borderTopColor).toBe(custom);
    expect(getComputedStyle(getByTestId("line")).backgroundColor).toBe(line);
    expect(getComputedStyle(card).borderTopColor).toBe(border);
  });
});
