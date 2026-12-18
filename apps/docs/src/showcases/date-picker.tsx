import {type ReactNode, useState} from "react";
import {DatePicker, type DateRange} from "@rixl/ui/date-picker";
import {Button} from "@rixl/ui/button";
import {Popover, PopoverContent, PopoverTrigger} from "@rixl/ui/popover";
import type {Example} from "./registry";
import {CaretDownIcon} from "../components/icons";
import {Group} from "../components/showcase-layout";
import {useHydrated} from "../hooks/use-hydrated";

export const path = "date-picker";
export const title = "Date Picker";
export const description = "Choose a date, several dates, or a date range.";
export const notes =
  'Calendar grid with single, multiple and range modes. The grid owns the number of months, disabled matchers, min/max, dropdown captions and footers. One standard month needs 15.75rem for its seven 2.25rem columns. When multiple months cannot fit side by side, they stack. A standalone calendar draws its own glass surface with 0.75rem padding. Inside a `Popover`, `Card` or `Dialog`, the container supplies both. Compose a popover with a trigger button and give its content `className="w-auto p-2 sm:p-3"` to leave room at narrow widths. Use `align="start"` when a range label changes width so the calendar stays in place. With limited height, scroll the popover to reach the remaining days. Previous and next flank the caption, and the month select truncates names to stay inside the grid. Set `mode` and control selection with `selected` and `onChange`. Other props go to react-day-picker. Multi-month views hide outside days unless you set `showOutsideDays`. Set `locale={fr}` with `fr` from `react-day-picker/locale` to localize month and weekday names, navigation and day-button labels. Use `labels` to override individual labels.';

const inlineCalendar = "px-1 sm:px-3";
const calendarPopover = "w-auto p-2 sm:p-3";

export function Showcase() {
  const [value, setValue] = useState<Date | undefined>();
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="secondary" className="w-40 justify-between tabular-nums">
            <span className="truncate">
              {value ? value.toLocaleDateString(undefined, {month: "short", day: "numeric", year: "numeric"}) : "Pick a date"}
            </span>
            <CaretDownIcon />
          </Button>
        }
      />
      <PopoverContent className={calendarPopover}>
        <DatePicker mode="single" selected={value} onChange={setValue} />
      </PopoverContent>
    </Popover>
  );
}

function SingleExample() {
  const [value, setValue] = useState<Date | undefined>();
  return (
    <Group label="Single date">
      <AfterHydration>
        <DatePicker mode="single" className={inlineCalendar} selected={value} onChange={setValue} />
      </AfterHydration>
    </Group>
  );
}

function MultipleExample() {
  const [value, setValue] = useState<Date[] | undefined>();
  return (
    <Group label="Multiple dates (max 5)">
      <AfterHydration>
        <DatePicker mode="multiple" className={inlineCalendar} max={5} selected={value} onChange={setValue} />
      </AfterHydration>
    </Group>
  );
}

function RangeExample() {
  const [value, setValue] = useState<DateRange | undefined>();
  return (
    <Group label="Date range">
      <AfterHydration>
        <DatePicker mode="range" className={inlineCalendar} numberOfMonths={2} selected={value} onChange={setValue} />
      </AfterHydration>
    </Group>
  );
}

function MinMaxExample() {
  const [value, setValue] = useState<DateRange | undefined>();
  return (
    <Group label="Range with min/max (3–7 nights)">
      <AfterHydration>
        <DatePicker
          mode="range"
          className={inlineCalendar}
          min={3}
          max={7}
          selected={value}
          onChange={(next) => setValue(next)}
          footer="Select 3-7 nights"
        />
      </AfterHydration>
    </Group>
  );
}

function DropdownExample() {
  const [value, setValue] = useState<Date | undefined>();
  return (
    <Group label="Month/year dropdowns">
      <AfterHydration>
        <DatePicker
          mode="single"
          className={inlineCalendar}
          captionLayout="dropdown"
          startMonth={new Date(2020, 0)}
          endMonth={new Date(2030, 11)}
          selected={value}
          onChange={(next) => setValue(next)}
        />
      </AfterHydration>
    </Group>
  );
}

/** The calendars mark today and open on its month, so they render after hydration; pages are pre-rendered on another day. */
function AfterHydration({children}: {children: ReactNode}) {
  return useHydrated() ? children : null;
}

/** Page-load "today" for the presets demo. Module scope keeps it stable across re-renders. */
const TODAY = startOfDay(new Date());

/** Unavailable month-days for the disabled-dates demo, derived from the same stable today. */
const UNAVAILABLE = [5, 12, 18, 25].map((day) => new Date(TODAY.getFullYear(), TODAY.getMonth(), day));

function DisabledFooterExample() {
  const [value, setValue] = useState<Date[] | undefined>();
  const selectedCount = value?.length ?? 0;
  const maxDays = 5;
  return (
    <Group label="Disabled dates with usage limits">
      <AfterHydration>
        <DatePicker
          mode="multiple"
          className={inlineCalendar}
          max={maxDays}
          disabled={UNAVAILABLE}
          fixedWeeks
          selected={value}
          onChange={(next) => setValue(next)}
          footer={`${selectedCount}/${maxDays} days selected. Grayed dates are unavailable.`}
        />
      </AfterHydration>
    </Group>
  );
}

function formatRangeLabel(range: DateRange | undefined, empty: string): string {
  if (!range?.from) return empty;
  if (!range.to) return range.from.toLocaleDateString();
  return `${range.from.toLocaleDateString()} – ${range.to.toLocaleDateString()}`;
}

function WithPopoverExample() {
  const [date, setDate] = useState<Date | undefined>();
  const [open, setOpen] = useState(false);
  return (
    <Group label="Single in a popover">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline">{date ? date.toLocaleDateString() : "Pick a date"}</Button>} />
        <PopoverContent className={calendarPopover}>
          <DatePicker
            mode="single"
            selected={date}
            onChange={(next) => {
              setDate(next);
              if (next) setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </Group>
  );
}

function RangePopoverExample() {
  const [range, setRange] = useState<DateRange | undefined>();
  return (
    <Group label="Range in a popover (two months)">
      <Popover>
        <PopoverTrigger render={<Button variant="outline">{formatRangeLabel(range, "Select dates")}</Button>} />
        <PopoverContent align="start" className={calendarPopover}>
          <DatePicker mode="range" numberOfMonths={2} selected={range} onChange={setRange} />
        </PopoverContent>
      </Popover>
    </Group>
  );
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function daysBefore(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - days);
}

const PRESETS: {label: string; range: DateRange}[] = [
  {label: "Today", range: {from: TODAY, to: TODAY}},
  {label: "Last 7 days", range: {from: daysBefore(TODAY, 6), to: TODAY}},
  {label: "Last 30 days", range: {from: daysBefore(TODAY, 29), to: TODAY}},
  {label: "This month", range: {from: startOfMonth(TODAY), to: new Date(TODAY.getFullYear(), TODAY.getMonth() + 1, 0)}},
  {
    label: "Last month",
    range: {from: new Date(TODAY.getFullYear(), TODAY.getMonth() - 1, 1), to: new Date(TODAY.getFullYear(), TODAY.getMonth(), 0)},
  },
];

function isSameRange(a: DateRange | undefined, b: DateRange): boolean {
  if (!a?.from || !a.to || !b.from || !b.to) return false;
  return a.from.getTime() === b.from.getTime() && a.to.getTime() === b.to.getTime();
}

function PresetsExample() {
  const [range, setRange] = useState<DateRange | undefined>();
  const [month, setMonth] = useState<Date>(startOfMonth(TODAY));
  return (
    <Group label="Range in a popover with presets">
      <Popover>
        <PopoverTrigger render={<Button variant="outline">{formatRangeLabel(range, "Select dates")}</Button>} />
        {/* align="start": the trigger label changes width with the range, and a centered popover would recenter a few px on every preset click. */}
        <PopoverContent align="start" className="w-auto p-0">
          <div className="flex flex-col sm:flex-row">
            <div className="flex flex-wrap gap-1 border-b border-rixl-border p-2 sm:shrink-0 sm:flex-col sm:border-e sm:border-b-0">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setRange(preset.range);
                    if (preset.range.from) setMonth(startOfMonth(preset.range.from));
                  }}
                  data-active={isSameRange(range, preset.range)}
                  className="rounded-md px-3 py-1.5 text-start text-sm whitespace-nowrap text-rixl-fg-muted hover:bg-rixl-surface-muted data-[active=true]:bg-rixl-primary data-[active=true]:text-rixl-primary-fg"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="min-w-0 p-2 sm:p-3">
              <DatePicker mode="range" numberOfMonths={2} selected={range} onChange={setRange} month={month} onMonthChange={setMonth} />
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </Group>
  );
}

export const examples: Example[] = [
  {id: "single", title: "Single", render: SingleExample},
  {id: "multiple", title: "Multiple", render: MultipleExample},
  {id: "range", title: "Range", render: RangeExample},
  {id: "min-max", title: "Min/Max", render: MinMaxExample},
  {id: "dropdowns", title: "Dropdowns", render: DropdownExample},
  {id: "disabled-footer", title: "Disabled + Footer", render: DisabledFooterExample},
  {id: "with-popover", title: "With Popover", render: WithPopoverExample},
  {id: "range-popover", title: "Range with Popover", render: RangePopoverExample},
  {id: "range-presets", title: "Range with Presets", render: PresetsExample},
];
