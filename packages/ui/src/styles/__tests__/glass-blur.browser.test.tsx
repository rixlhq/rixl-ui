import {afterEach, describe, expect, it} from "vitest";
import {cleanup, render} from "@testing-library/react";
import {axeViolations} from "../../../test/a11y";
import {paintedBackground} from "../../../test/contrast";
import {Badge} from "../../components/badge";
import {Banner} from "../../components/banner";
import {Button} from "../../components/button";
import {Checkbox} from "../../components/checkbox";
import {Collapsible} from "../../components/collapsible";
import {CopyBlock} from "../../components/copy-block";
import {DatePicker} from "../../components/date-picker";
import {Input} from "../../components/input";
import {Pagination} from "../../components/pagination";
import {Popover, PopoverContent, PopoverTrigger} from "../../components/popover";
import {Progress} from "../../components/progress";
import {Slider} from "../../components/slider";
import {Switch} from "../../components/switch";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "../../components/table";
import {Tabs, TabsList, TabsTrigger} from "../../components/tabs";

afterEach(cleanup);

const isBlurred = (element: Element) => getComputedStyle(element).backdropFilter !== "none";

describe("backdrop blur", () => {
  it.each(["light", "dark"])("leaves %s glass in the layout unblurred", async (theme) => {
    const {container} = render(
      <main className={`${theme} bg-rixl-bg text-rixl-fg grid justify-items-start gap-6`}>
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="destructive">Delete</Button>
        <Badge>New</Badge>
        <Badge variant="secondary">Draft</Badge>
        <Input aria-label="Name" />
        <Checkbox aria-label="Agree" />
        <Switch aria-label="Alerts" />
        <Slider getAriaLabel={() => "Volume"} defaultValue={40} />
        <Progress aria-label="Upload" value={40} />
        <Banner>Saved</Banner>
        <Banner variant="success">Published</Banner>
        <CopyBlock text="vp install" />
        <Collapsible glass>Details</Collapsible>
        <Pagination page={2} perPage={10} totalCount={100} setPage={() => {}} />
        <DatePicker mode="single" />
        <Tabs defaultValue="photos">
          <TabsList aria-label="Media">
            <TabsTrigger value="photos">Photos</TabsTrigger>
            <TabsTrigger value="videos">Videos</TabsTrigger>
          </TabsList>
        </Tabs>
      </main>
    );
    const glass = [...container.querySelectorAll(".rixl-glass")];
    expect(glass.length).toBeGreaterThan(15);
    for (const surface of glass) expect(getComputedStyle(surface).backgroundImage, surface.outerHTML).toContain("linear-gradient");
    expect([...container.querySelectorAll("*")].filter(isBlurred)).toEqual([]);
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("blurs popups, media controls and explicit glass", () => {
    const {getByText} = render(
      <>
        <Popover defaultOpen>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent aria-label="Details">Panel</PopoverContent>
        </Popover>
        <div className="rixl-clear">
          <Button>Play</Button>
          <span className="rixl-glass">00:18</span>
        </div>
        <Button glass>Watch</Button>
        <Badge glass>Live</Badge>
      </>
    );
    const popup = document.querySelector('[data-slot="popover-content"]')!;
    for (const surface of [popup, ...["Play", "00:18", "Watch", "Live"].map((name) => getByText(name))]) {
      expect(getComputedStyle(surface).backdropFilter, surface.textContent).toContain("blur(18px)");
    }
  });

  it.each(["light", "dark"])("hides what passes behind the %s slider thumb and sticky header", (theme) => {
    const {container} = render(
      <div className={theme}>
        <Slider getAriaLabel={() => "Volume"} defaultValue={40} />
        <Table>
          <TableHeader sticky>
            <TableRow>
              <TableHead>Name</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Studio</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <span data-testid="black" style={{backgroundColor: "black"}} />
        <span data-testid="white" style={{backgroundColor: "white"}} />
      </div>
    );
    const [black, white] = ["black", "white"].map((name) => container.querySelector(`[data-testid=${name}]`)!);
    for (const slot of ["slider-thumb", "table-header"]) {
      const surface = container.querySelector(`[data-slot=${slot}]`)!;
      expect(isBlurred(surface), slot).toBe(false);
      expect(paintedBackground(surface, black), slot).toEqual(paintedBackground(surface, white));
    }
  });
});
