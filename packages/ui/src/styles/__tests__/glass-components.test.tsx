import {describe, expect, it} from "vitest";
import {render} from "@testing-library/react";
import {Button, GlassLayers} from "../../components/button";
import {Badge} from "../../components/badge";
import {Tabs, TabsList, TabsTrigger} from "../../components/tabs";

describe("component glass", () => {
  it("lets filled buttons opt out of glass", () => {
    const {getByText} = render(
      <>
        <Button variant="secondary">Save</Button>
        <Button variant="secondary" glass={false}>
          Solid
        </Button>
        <Button variant="secondary-destructive" glass={false}>
          Remove
        </Button>
        <Button variant="destructive" glass={false}>
          Delete
        </Button>
        <Button>Send</Button>
        <Button glass={false}>Flat</Button>
      </>
    );
    expect(getByText("Save")).toHaveClass("rixl-glass");
    expect(getByText("Send")).toHaveClass("rixl-glass");
    for (const label of ["Solid", "Remove", "Delete", "Flat"]) expect(getByText(label)).not.toHaveClass("rixl-glass");
  });

  it("keeps legacy rim props static without replacing icons, labels or polymorphic children", () => {
    const {getByRole, getByText} = render(
      <>
        <Button rim="glow" glass title="Watch" shape="square" icon={<svg aria-hidden="true" />} />
        <Badge render={<a href="/live" />} glass rim="glow">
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
    expect(badge).toHaveClass("rixl-glass", "bg-rixl-glass");
    expect(getByRole("tablist")).not.toHaveAttribute("data-rim");
    for (const control of [watch, badge, getByText("Photos"), getByText("Videos")]) {
      expect(control).not.toHaveAttribute("rim");
      expect(control).not.toHaveAttribute("glass");
      expect(control.querySelector(".rixl-cw, .rixl-ccw")).toBeNull();
      expect(control).not.toHaveAttribute("data-rim");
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
    expect(selected).toHaveClass("rixl-rim");
  });

  it("keeps custom glass controls usable with the legacy layer helper", () => {
    const {getByText} = render(
      <Button className="rixl-clear" data-rim="glow">
        Play
        <GlassLayers rim="glow" />
      </Button>
    );
    expect(getByText("Play").children).toHaveLength(0);
  });
});
