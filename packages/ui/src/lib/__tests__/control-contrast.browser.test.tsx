import type {ReactNode} from "react";
import {afterEach, describe, expect, it} from "vitest";
import {userEvent} from "vitest/browser";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../test/a11y";
import {edgeContrast} from "../../../test/contrast";
import {Button} from "../../components/button";
import {Card} from "../../components/card";
import {Checkbox} from "../../components/checkbox";
import {Input, InputArea} from "../../components/input";
import {InputGroup, InputGroupInput} from "../../components/input-group";
import {InputOTP, InputOTPGroup, InputOTPSlot} from "../../components/input-otp";
import {RadioGroup, RadioGroupItem} from "../../components/radio-group";
import {Select, SelectTrigger, SelectValue} from "../../components/select";
import {Separator} from "../../components/separator";
import {Switch} from "../../components/switch";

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
  it.each(["page", "card"])("keeps a single glass rim on hover and a 3:1 opaque boundary on %s", async (surface) => {
    const {getByTestId, getAllByTestId} = render(
      <div className={theme === "light" ? "dark" : "light"}>
        <div className={theme}>
          <Button variant="secondary" data-testid="reference">
            Save
          </Button>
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
    const rim = getComputedStyle(getByTestId("reference"), "::after").backgroundImage;
    expect(rim).toContain("linear-gradient");
    for (const field of getAllByTestId("field")) {
      const style = getComputedStyle(field);
      const paint = style.backgroundImage;
      expect(style.backgroundClip).toBe("border-area, border-box");
      expect(paint.startsWith(rim)).toBe(true);
      expect(paint.match(/linear-gradient/g)).toHaveLength(2);
      expect(paint.slice(paint.lastIndexOf("linear-gradient"))).not.toMatch(/deg|to (left|right)/);
      expect(style.backdropFilter).toContain("blur");
      expect(style.borderTopWidth).toBe("1px");
      expect(style.borderTopColor).toBe("rgba(0, 0, 0, 0)");
      expect(getComputedStyle(field, "::after").backgroundImage).toBe("none");
      // The native code input covers the digit slots and receives their pointer events.
      const target = field.closest("[data-input-otp-container]") ?? field;
      await userEvent.hover(target);
      await Promise.all(field.getAnimations().map((animation) => animation.finished));
      expect(style.borderTopColor).toBe("rgba(0, 0, 0, 0)");
      expect(style.backgroundImage).toBe(paint);
      field.setAttribute("data-opaque", "");
      await Promise.all(field.getAnimations().map((animation) => animation.finished));
      expect(style.backgroundImage).toBe("none");
      expect(edgeContrast(field, host, "borderTopColor"), field.dataset.slot).toBeGreaterThanOrEqual(3);
    }
  });

  it("uses the glass fallback under data-opaque and respects custom fills", () => {
    const {getByLabelText} = render(
      <div className={theme}>
        <Input aria-label="Custom" className="bg-rixl-danger" />
        <div data-opaque>
          <Input aria-label="Opaque" />
        </div>
      </div>
    );
    const opaque = getComputedStyle(getByLabelText("Opaque"));
    const custom = getComputedStyle(getByLabelText("Custom"));
    expect(opaque.backgroundImage).toBe("none");
    expect(opaque.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(opaque.backdropFilter).toBe("none");
    expect(custom.backgroundImage).toBe("none");
    expect(custom.backgroundColor).not.toBe(opaque.backgroundColor);
    expect(custom.backdropFilter).toBe("none");
  });

  it("scopes control overrides without recolouring separators or card borders", async () => {
    const {getByTestId} = render(
      <Card className={theme} data-testid="card" data-opaque>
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

function Toggles() {
  return (
    <div className="grid gap-3">
      <Checkbox label="Newsletter" data-testid="toggle" />
      <RadioGroup legend="Delivery">
        <RadioGroupItem label="Express" value="express" data-testid="toggle" />
      </RadioGroup>
      <Switch label="Alerts" data-testid="toggle" />
    </div>
  );
}

function expectIndicator(toggle: HTMLElement, state: string) {
  if (toggle.dataset.slot === "switch") {
    const thumb = toggle.querySelector('[data-slot="switch-thumb"]')!;
    expect(thumb).toBeVisible();
    expect(getComputedStyle(thumb).backgroundImage).toContain("linear-gradient");
    const offset = thumb.getBoundingClientRect().left - toggle.getBoundingClientRect().left;
    expect(offset > toggle.getBoundingClientRect().width / 4).toBe(state === "true");
    return;
  }
  const fill = getComputedStyle(toggle);
  if (toggle.dataset.slot === "checkbox" && state !== "false") {
    expect(fill.backgroundImage).toBe("none");
    expect(fill.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(fill.backgroundColor).not.toBe(fill.color);
  } else {
    expect(fill.backgroundImage).toContain("linear-gradient");
  }
  const glyphs = [...toggle.querySelectorAll("svg")].filter((icon) => icon.checkVisibility({opacityProperty: true}));
  if (state === "false") {
    expect(glyphs).toHaveLength(0);
    return;
  }
  expect(glyphs).toHaveLength(1);
  expect(glyphs[0]).toBeVisible();
  const icon = toggle.dataset.slot === "checkbox" ? (state === "mixed" ? "minus" : "check") : "circle";
  expect(glyphs[0]).toHaveClass(`lucide-${icon}`);
}

function ToggleStates() {
  return (
    <div className="grid gap-3">
      <Checkbox label="Email" variant="error" data-testid="toggle" />
      <Checkbox label="Updates" variant="error" defaultChecked data-testid="toggle" />
      <Checkbox label="All" variant="error" indeterminate data-testid="toggle" />
      <RadioGroup legend="Speed">
        <RadioGroupItem label="Fast" value="fast" variant="error" data-testid="toggle" />
      </RadioGroup>
      <RadioGroup legend="Plan" defaultValue="pro">
        <RadioGroupItem label="Pro" value="pro" variant="error" data-testid="toggle" />
      </RadioGroup>
      <Switch label="Notifications" data-testid="toggle" />
      <Switch label="Sound" defaultChecked data-testid="toggle" />
      <button type="button" className="text-rixl-danger">
        Next
      </button>
    </div>
  );
}

describe.each(["light", "dark"])("%s toggle contrast", (theme) => {
  it("preserves consumer overrides for the selected border", () => {
    const {getByTestId, getAllByTestId} = render(
      <div className={theme}>
        <span data-testid="custom" className="text-rixl-success" />
        <Checkbox data-testid="item" label="Email" defaultChecked className="data-checked:border-rixl-success" />
        <RadioGroup legend="Plan" defaultValue="free">
          <RadioGroupItem data-testid="item" label="Free" value="free" className="data-checked:border-rixl-success" />
        </RadioGroup>
      </div>
    );
    for (const item of getAllByTestId("item")) {
      expect(getComputedStyle(item).borderTopColor).toBe(getComputedStyle(getByTestId("custom")).color);
    }
  });

  describe.each(["page", "card"])("on %s", (surface) => {
    function renderToggles(children: ReactNode) {
      return render(
        <main className={theme}>
          {surface === "page" ? (
            <div className="bg-rixl-bg text-rixl-fg p-4" data-testid="host">
              {children}
            </div>
          ) : (
            <Card className="px-4" data-testid="host">
              {children}
            </Card>
          )}
        </main>
      );
    }

    it("unchecked and off controls meet 3:1 at rest and hover", async () => {
      const {getByTestId, getAllByTestId} = renderToggles(<Toggles />);
      const host = getByTestId("host");
      for (const toggle of getAllByTestId("toggle")) {
        const edge = toggle.dataset.slot === "switch" ? "backgroundColor" : "borderTopColor";
        const before = getComputedStyle(toggle)[edge];
        expect(edgeContrast(toggle, host, edge), toggle.dataset.slot).toBeGreaterThanOrEqual(3);
        await userEvent.hover(toggle);
        await Promise.all(toggle.getAnimations().map((animation) => animation.finished));
        expect(getComputedStyle(toggle)[edge]).not.toBe(before);
        expect(edgeContrast(toggle, host, edge), toggle.dataset.slot).toBeGreaterThanOrEqual(3);
      }
    });

    it("3:1 keyboard focus preserves checked, unchecked, mixed, on, off and error indicators", async () => {
      const {getByTestId, getAllByTestId, getByText} = renderToggles(<ToggleStates />);
      const host = getByTestId("host");
      const toggles = getAllByTestId("toggle");
      const next = getByText("Next");
      const states = ["false", "true", "mixed", "false", "true", "false", "true"];
      for (const [index, toggle] of toggles.entries()) {
        const style = getComputedStyle(toggle);
        const fill = style.backgroundColor;
        await userEvent.tab();
        expect(toggle).toHaveFocus();
        expect(toggle).toHaveAttribute("aria-checked", states[index]);
        expect(style.outlineStyle).toBe("solid");
        expect(style.outlineWidth).toBe("2px");
        expect(style.outlineOffset).toBe("2px");
        expect(edgeContrast(toggle, host, "outlineColor")).toBeGreaterThanOrEqual(3);
        expect(style.backgroundColor).toBe(fill);
        expectIndicator(toggle, states[index]);
        if (toggle.dataset.slot !== "switch") {
          expect(toggle).toHaveAttribute("aria-invalid", "true");
          const danger = getComputedStyle(next).color;
          expect(style.borderTopColor).toBe(danger);
          await userEvent.hover(toggle);
          await Promise.all(toggle.getAnimations().map((animation) => animation.finished));
          expect(style.borderTopColor).toBe(danger);
        }
      }
      await userEvent.tab();
      expect(next).toHaveFocus();
      for (const toggle of toggles) expect(getComputedStyle(toggle).outlineStyle).toBe("none");
      expect(await axeViolations(document.body)).toEqual([]);
    });
  });
});
