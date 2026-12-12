import {describe, expect, it} from "vitest";
import {render} from "@testing-library/react";
import {Button} from "../../components/button";
import {Badge} from "../../components/badge";
import {Tabs, TabsList, TabsTrigger} from "../../components/tabs";

describe("component glass", () => {
  it("defaults only neutral secondary buttons to Pearl and allows opting out", () => {
    const {getByText} = render(
      <>
        <Button variant="secondary">Save</Button>
        <Button variant="secondary" glass={false}>
          Solid
        </Button>
        <Button variant="secondary-destructive" rim="sweep">
          Remove
        </Button>
        <Button variant="destructive">Delete</Button>
        <Button>Send</Button>
      </>
    );
    expect(getByText("Save")).toHaveClass("rixl-glass");
    expect(getByText("Save")).toHaveAttribute("data-surface", "pearl");
    for (const label of ["Solid", "Remove", "Delete", "Send"]) expect(getByText(label)).not.toHaveClass("rixl-glass");
  });

  it("adds a single pair of hidden regions without replacing icons, labels or polymorphic children", () => {
    const {getByRole, getByText} = render(
      <>
        <Button rim="glow" glass="original" title="Watch" shape="square" icon={<svg aria-hidden="true" />} />
        <Badge render={<a href="/live" />} glass="original" rim="glow">
          <b>Live</b>
        </Badge>
        <Tabs defaultValue="photos" rim="glow">
          <TabsList aria-label="Media">
            <TabsTrigger value="photos">Photos</TabsTrigger>
            <TabsTrigger value="videos">Videos</TabsTrigger>
          </TabsList>
        </Tabs>
      </>
    );
    const watch = getByRole("button", {name: "Watch"});
    const badge = getByRole("link", {name: "Live"});
    expect(watch.firstElementChild?.tagName).toBe("svg");
    expect(badge.firstElementChild).toBe(getByText("Live"));
    expect(badge).toHaveAttribute("data-surface", "original");
    expect(getByRole("tablist")).toHaveAttribute("data-rim", "glow");
    for (const control of [watch, badge, getByText("Photos"), getByText("Videos")]) {
      expect(control).not.toHaveAttribute("rim");
      expect(control).not.toHaveAttribute("glass");
      for (const direction of ["cw", "ccw"])
        expect(control.querySelectorAll(":scope > .rixl-" + direction + "[aria-hidden=true]")).toHaveLength(1);
    }
  });

  it("keeps nested content mounted while changing the rim", () => {
    const frame = (rim: "static" | "glow") => (
      <Button variant="ghost" className="rixl-clear" rim={rim}>
        <span>Cover</span>
        <Badge rim={rim}>Selected</Badge>
      </Button>
    );
    const {getByText, rerender} = render(frame("static"));
    const selected = getByText("Selected");
    rerender(frame("glow"));
    expect(getByText("Selected")).toBe(selected);
    expect(selected.querySelector(".rixl-cw")).not.toBeNull();
  });

  it("keeps static, sweep, and hand-authored Glow markup intact", () => {
    const {getByText} = render(
      <>
        <Button glass="pearl" rim="static">
          Save
        </Button>
        <Badge rim="sweep">Beta</Badge>
        <Button className="rixl-glass" data-rim="glow">
          Play
          <span className="rixl-cw" />
          <span className="rixl-ccw" />
        </Button>
      </>
    );
    expect(getByText("Save").children).toHaveLength(0);
    expect(getByText("Beta")).toHaveAttribute("data-rim", "sweep");
    expect(getByText("Beta").children).toHaveLength(0);
    expect(getByText("Play").children).toHaveLength(2);
  });
});
