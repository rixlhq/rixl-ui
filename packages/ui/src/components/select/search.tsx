import {useMemo, useRef, type ReactNode} from "react";
import {Combobox} from "@base-ui/react/combobox";
import {Check, X} from "lucide-react";
import {actionCursor, popupSurface} from "../../lib/classes";
import {cn} from "../../lib/cn";
import {Field, type FieldProps} from "../field";
import {controlSurface} from "../input/input-variants";
import {selectItemIndicator, selectItemRow} from "./item";

export type SelectOption = {value: string; label: string; disabled?: boolean};

type ChoiceProps<Multiple extends boolean> = Pick<
  Combobox.Root.Props<string, Multiple>,
  "value" | "defaultValue" | "onValueChange" | "name" | "onInputValueChange" | "inputValue"
>;

export type SearchSelectProps = Omit<FieldProps, "children"> & {
  items: readonly SelectOption[];
  placeholder?: string;
  "aria-label"?: string;
  /** Pass the localized status while fetching results. */
  loading?: ReactNode;
  empty?: ReactNode;
} & (
    | (ChoiceProps<false> & {searchable: true; multiple?: false; clearLabel?: string})
    | (ChoiceProps<true> & {multiple: true; searchable?: true; removeLabel: (label: string) => string})
  );

type Options = ReadonlyMap<string, SelectOption>;

function SelectedValues({options, removeLabel}: {options: Options; removeLabel: (label: string) => string}) {
  return (
    <Combobox.Value>
      {(values: string[]) =>
        values.map((value) => {
          const label = options.get(value)?.label ?? value;
          return (
            <Combobox.Chip key={value} className="inline-flex max-w-full items-center rounded-full bg-rixl-surface-muted ps-2.5 text-sm">
              <span className="truncate">{label}</span>
              <Combobox.ChipRemove
                aria-label={removeLabel(label)}
                className={cn(actionCursor, "grid size-7 shrink-0 place-items-center rounded-full hover:bg-rixl-fg/10")}
              >
                <X aria-hidden="true" className="size-3.5" />
              </Combobox.ChipRemove>
            </Combobox.Chip>
          );
        })
      }
    </Combobox.Value>
  );
}

type SearchParts = {anchor: React.RefObject<HTMLDivElement | null>; options: Options};

function SearchPopup({anchor, options, message}: SearchParts & {message: ReactNode}) {
  return (
    <Combobox.Portal>
      <Combobox.Positioner anchor={anchor} sideOffset={4} className="isolate z-50">
        <Combobox.Popup className={cn(popupSurface, "w-(--anchor-width) p-1")}>
          <Combobox.Empty className="text-sm text-rixl-fg-muted not-empty:p-2">{message}</Combobox.Empty>
          <Combobox.List>
            {(value: string) => (
              <Combobox.Item key={value} value={value} disabled={options.get(value)?.disabled} className={selectItemRow}>
                {options.get(value)?.label}
                <Combobox.ItemIndicator className={selectItemIndicator}>
                  <Check aria-hidden="true" className="size-4" />
                </Combobox.ItemIndicator>
              </Combobox.Item>
            )}
          </Combobox.List>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  );
}

function SearchControl({anchor, options, props}: SearchParts & {props: SearchSelectProps}) {
  const {placeholder, "aria-label": ariaLabel} = props;
  const input = (
    <Combobox.Input
      aria-label={ariaLabel}
      placeholder={placeholder}
      className="h-7 min-w-0 flex-[1_0_5rem] bg-transparent outline-none placeholder:text-rixl-fg-muted"
    />
  );
  const surface = cn(
    controlSurface,
    "min-h-9 flex-wrap items-center gap-1 px-3 py-0.5 text-base sm:text-sm has-aria-invalid:border-rixl-danger has-disabled:opacity-50"
  );
  return props.multiple ? (
    <Combobox.Chips ref={anchor} className={surface}>
      <SelectedValues options={options} removeLabel={props.removeLabel} />
      {input}
    </Combobox.Chips>
  ) : (
    <div ref={anchor} className={surface}>
      {input}
      {props.clearLabel?.trim() && (
        <Combobox.Clear
          aria-label={props.clearLabel}
          tabIndex={0}
          className={cn(actionCursor, "grid size-7 shrink-0 place-items-center rounded-full hover:bg-rixl-fg/10")}
        >
          <X aria-hidden="true" className="size-4" />
        </Combobox.Clear>
      )}
    </div>
  );
}

export function SearchSelect(props: SearchSelectProps) {
  const {items, loading, empty, required, disabled} = props;
  const anchor = useRef<HTMLDivElement>(null);
  // Primitive IDs work across the supported Base UI versions, including 1.7.
  const options = useMemo(() => new Map(items.map((item) => [item.value, item])), [items]);
  const values = useMemo(() => [...options.keys()], [options]);
  return (
    <Field
      label={props.label}
      labelTooltip={props.labelTooltip}
      labelTooltipAriaLabel={props.labelTooltipAriaLabel}
      description={props.description}
      error={props.error}
      labels={props.labels}
      required={required}
      disabled={disabled}
    >
      <Combobox.Root<string, boolean>
        items={loading ? [] : values}
        itemToStringLabel={(value) => options.get(value)?.label ?? value}
        name={props.name}
        required={required}
        disabled={disabled}
        multiple={props.multiple}
        value={props.value}
        defaultValue={props.defaultValue}
        onValueChange={(value, details) => {
          // Clearing a search or dismissing it must not commit a selection change.
          if (details.reason === "input-clear" || details.reason === "escape-key") return details.cancel();
          if (props.multiple && Array.isArray(value)) props.onValueChange?.(value, details);
          if (!props.multiple && !Array.isArray(value)) props.onValueChange?.(value, details);
        }}
        inputValue={props.inputValue}
        onInputValueChange={(value, details) => {
          if (details.reason === "escape-key") return details.cancel();
          props.onInputValueChange?.(value, details);
        }}
      >
        <SearchControl anchor={anchor} options={options} props={props} />
        <SearchPopup anchor={anchor} options={options} message={loading || empty} />
      </Combobox.Root>
    </Field>
  );
}
