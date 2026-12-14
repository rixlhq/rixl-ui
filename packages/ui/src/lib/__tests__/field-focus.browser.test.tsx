import {afterEach, describe, expect, it} from "vitest";
import {page, userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../test/a11y";
import {edgeContrast} from "../../../test/contrast";
import {Button} from "../../components/button";
import {Card} from "../../components/card";
import {Input, InputArea} from "../../components/input";
import {InputGroup, InputGroupInput} from "../../components/input-group";
import {InputOTP, InputOTPGroup, InputOTPSlot} from "../../components/input-otp";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "../../components/select";

function expectFocus(field: Element, host: Element) {
  const style = getComputedStyle(field);
  expect(style.outlineStyle).toBe("solid");
  expect(style.outlineWidth).toBe("2px");
  expect(edgeContrast(field, host, "outlineColor")).toBeGreaterThanOrEqual(3);
}

function InvalidFields() {
  return (
    <>
      <Input label="Email" error="Enter an email." data-testid="control" />
      <InputArea label="Message" error="Write a message." data-testid="control" />
      <InputGroup label="Website" error="Enter a URL.">
        <InputGroupInput data-testid="control" />
      </InputGroup>
      <Select label="Fruit" error="Choose a fruit.">
        <SelectTrigger data-testid="control">
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="pear">Pear</SelectItem>
        </SelectContent>
      </Select>
      <Button>Next</Button>
    </>
  );
}

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("light", "dark");
});

describe.each(["light", "dark"])("%s field focus", (theme) => {
  it.each(["page", "card"])(
    "tabbing shows a 3:1 focus cue independent of error borders, normal fill and associated messages on %s",
    async (surface) => {
      const {getByTestId, getAllByTestId} = render(
        <div className={theme}>
          {surface === "card" ? (
            <Card data-testid="host">
              <InvalidFields />
            </Card>
          ) : (
            <div data-testid="host" className="grid gap-4 bg-rixl-bg p-4 text-rixl-fg">
              <InvalidFields />
            </div>
          )}
          <span data-testid="danger" className="text-rixl-danger" />
        </div>
      );
      const host = getByTestId("host");
      const danger = getComputedStyle(getByTestId("danger")).color;
      const controls = getAllByTestId("control");
      const fields = controls.map((input) => ({input, field: input.closest('[data-slot="input-group"]') ?? input}));
      for (const {input, field} of fields) {
        const error = input.closest('[data-slot="input-field"]')?.querySelector('[data-slot="input-error"]');
        expect(error).toBeVisible();
        expect(input.getAttribute("aria-describedby")?.split(" ")).toContain(error?.id);
        const style = getComputedStyle(field);
        expect(style.borderTopColor).toBe(danger);
        expect(style.backgroundImage).toContain("linear-gradient");
        expect(style.backdropFilter).toContain("blur");
        if (input !== field) {
          expect(getComputedStyle(input).backgroundImage).toBe("none");
          expect(getComputedStyle(input).backdropFilter).toBe("none");
        }
        expect(style.outlineStyle).toBe("none");
        const shadow = style.boxShadow;
        await userEvent.tab();
        expect(input).toHaveFocus();
        expectFocus(field, host);
        expect(style.outlineOffset).toBe("0px");
        expect(style.borderTopColor).toBe(danger);
        expect(style.boxShadow).toBe(shadow);
        if (input !== field) expect(getComputedStyle(input).outlineWidth).toBe("0px");
      }
      await userEvent.tab();
      await expect.element(page.getByRole("button", {name: "Next"})).toHaveFocus();
      const messages = ["Enter an email.", "Write a message.", "Enter a URL.", "Choose a fruit."];
      for (const [index, {field, input}] of fields.entries()) {
        expect(getComputedStyle(field).outlineStyle).toBe("none");
        const error = input.closest('[data-slot="input-field"]')!.querySelector('[data-slot="input-error"]')!;
        expect(error).toBeVisible();
        expect(error).toHaveTextContent(messages[index]);
        expect(input.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);
      }
    }
  );

  it("keeps the invalid Select accessible while open and restores focus on dismissal", async () => {
    document.documentElement.classList.add(theme);
    render(
      <div className="grid gap-4 bg-rixl-bg p-4 text-rixl-fg">
        <InvalidFields />
      </div>
    );
    const trigger = page.getByRole("combobox");
    trigger.element().focus();
    await userEvent.keyboard("{Enter}");
    await expect.element(page.getByRole("option", {name: "Pear"})).toBeVisible();
    expect(await axeViolations(document.body)).toEqual([]);
    expect(getComputedStyle(trigger.element()).borderTopColor).toBe(getComputedStyle(page.getByText("Choose a fruit.").element()).color);
    await userEvent.keyboard("{Escape}");
    await expect.element(trigger).toHaveFocus();
  });

  it("focus follows the active invalid digit", async () => {
    const {getByTestId, getAllByTestId} = render(
      <div className={theme}>
        <div className="grid gap-4 bg-rixl-bg p-4 text-rixl-fg" data-testid="host">
          <span data-testid="danger" className="text-rixl-danger" />
          <InputOTP maxLength={2} aria-invalid aria-label="Code">
            <InputOTPGroup>
              <InputOTPSlot data-testid="digit" index={0} aria-invalid />
              <InputOTPSlot data-testid="digit" index={1} aria-invalid />
            </InputOTPGroup>
          </InputOTP>
        </div>
      </div>
    );
    const [first, second] = getAllByTestId("digit");
    const code = first.closest("[data-input-otp-container]")!;
    const danger = getComputedStyle(getByTestId("danger")).color;
    await userEvent.tab();
    await expect.poll(() => getComputedStyle(first).outlineStyle).toBe("solid");
    expectFocus(first, getByTestId("host"));
    expect(getComputedStyle(code).borderTopColor).toBe(danger);
    await userEvent.keyboard("2");
    await expect.poll(() => getComputedStyle(first).outlineStyle).toBe("none");
    expectFocus(second, getByTestId("host"));
    expect(getComputedStyle(code).borderTopColor).toBe(danger);
    expect(parseFloat(getComputedStyle(second).outlineOffset)).toBeLessThan(0);
  });
});
