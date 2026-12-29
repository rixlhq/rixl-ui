import {afterEach, describe, expect, it} from "vitest";
import {userEvent} from "vitest/browser";
import {cleanup, fireEvent, render} from "@testing-library/react";
import {axeViolations} from "../../../test/a11y";
import {contrastRatio, edgeContrast} from "../../../test/contrast";
import {Card} from "../../components/card";
import {Checkbox, CheckboxGroup} from "../../components/checkbox";
import {RadioGroup, RadioGroupItem} from "../../components/radio-group";
import {Slider} from "../../components/slider";
import {Switch} from "../../components/switch";

function DisabledControls() {
  return (
    <div className="grid gap-3">
      <Checkbox label="Email" disabled defaultChecked />
      <CheckboxGroup legend="Channels" disabled>
        <Checkbox label="Messages" value="messages" />
      </CheckboxGroup>
      <RadioGroup legend="Plans" disabled defaultValue="free">
        <RadioGroupItem label="Free" value="free" />
        <RadioGroupItem label="Pro" value="pro" />
      </RadioGroup>
      <RadioGroup legend="Terms" defaultValue="annual">
        <RadioGroupItem label="Annual" value="annual" disabled />
        <RadioGroupItem label="Monthly" value="monthly" disabled />
      </RadioGroup>
      <Switch label="Sound" disabled />
      <Slider label="Volume" disabled defaultValue={35} />
    </div>
  );
}

afterEach(cleanup);

describe.each(["light", "dark"])("%s disabled controls", (theme) => {
  it.each(["page", "card"])(
    "disabled labels meet 4.5:1 while toggles and sliders stay visibly disabled and inert on %s",
    async (surface) => {
      const {getByTestId, getByRole, getByText} = render(
        <main className={theme}>
          {surface === "page" ? (
            <div data-testid="host" className="bg-rixl-bg text-rixl-fg p-4">
              <DisabledControls />
            </div>
          ) : (
            <Card data-testid="host" className="px-4">
              <DisabledControls />
            </Card>
          )}
        </main>
      );
      const host = getByTestId("host");
      for (const name of ["Email", "Messages", "Free", "Pro", "Annual", "Monthly", "Sound", "Volume"]) {
        const label = getByText(name);
        // A computed text colour alone misses opacity applied to the enclosing label or slider.
        for (let node: HTMLElement | null = label; node && node !== host; node = node.parentElement) {
          expect(getComputedStyle(node).opacity, name).toBe("1");
        }
        expect(contrastRatio(label, host, host), name).toBeGreaterThanOrEqual(4.5);
        label.click();
      }
      expect(getByRole("checkbox", {name: "Email"})).toBeChecked();
      expect(getByRole("checkbox", {name: "Messages"})).not.toBeChecked();
      expect(getByRole("switch")).not.toBeChecked();
      for (const toggle of host.querySelectorAll('[role="checkbox"], [role="radio"], [role="switch"]')) {
        expect(toggle).toHaveAttribute("aria-disabled", "true");
        expect(getComputedStyle(toggle).opacity).toBe("0.5");
        fireEvent.click(toggle);
      }
      expect(getByRole("checkbox", {name: "Email"})).toBeChecked();
      expect(getByRole("checkbox", {name: "Messages"})).not.toBeChecked();
      expect(getByRole("radio", {name: "Free"})).toBeChecked();
      expect(getByRole("radio", {name: "Pro"})).not.toBeChecked();
      expect(getByRole("radio", {name: "Annual"})).toBeChecked();
      expect(getByRole("radio", {name: "Monthly"})).not.toBeChecked();
      expect(getByRole("switch")).not.toBeChecked();
      const slider = getByRole("slider");
      expect(slider).toBeDisabled();
      expect(getComputedStyle(host.querySelector('[data-slot="slider-control"]')!).opacity).toBe("0.5");
      expect(getComputedStyle(host.querySelector('[data-slot="slider-thumb"]')!).opacity).toBe("1");
      slider.focus();
      expect(slider).not.toHaveFocus();
      // Base UI skips a fully disabled group, but an enabled group whose items are all disabled
      // keeps one composite tab stop. Here that's the individually disabled Annual radio.
      await userEvent.tab();
      const focused = getByRole("radio", {name: "Annual"});
      expect(focused).toHaveFocus();
      expect(getComputedStyle(focused).opacity).toBe("1");
      expect(getComputedStyle(focused).outlineStyle).toBe("solid");
      expect(edgeContrast(focused, host, "outlineColor")).toBeGreaterThanOrEqual(3);
      expect(getComputedStyle(focused.querySelector("svg")!).opacity).toBe("0.5");
      await userEvent.keyboard("{ArrowRight} ");
      expect(getByRole("radio", {name: "Free"})).toBeChecked();
      expect(getByRole("radio", {name: "Pro"})).not.toBeChecked();
      expect(getByRole("radio", {name: "Annual"})).toBeChecked();
      expect(getByRole("radio", {name: "Monthly"})).not.toBeChecked();
      expect(slider).toHaveAttribute("aria-valuenow", "35");
      expect(await axeViolations(document.body)).toEqual([]);
    }
  );
});

it("retains the disabled selected radio's error border on keyboard focus", async () => {
  const {getByRole, getByTestId} = render(
    <div className="light">
      <RadioGroup legend="Delivery" defaultValue="post">
        <RadioGroupItem label="Post" value="post" variant="error" disabled />
      </RadioGroup>
      <span data-testid="danger" className="text-rixl-danger" />
    </div>
  );
  const item = getByRole("radio");
  await userEvent.tab();
  expect(item).toHaveFocus();
  await Promise.all(item.getAnimations().map((animation) => animation.finished));
  expect(getComputedStyle(item).borderTopColor).toBe(getComputedStyle(getByTestId("danger")).color);
});
