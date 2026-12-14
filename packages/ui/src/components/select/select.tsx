import {Children, isValidElement, useMemo, type ReactNode} from "react";
import {Select as SelectPrimitive} from "@base-ui/react/select";
import {SearchSelect, type SearchSelectProps} from "./search";

import {InputField} from "../input/input-field";
import type {LabelLabels} from "../label/label-labels";
import {normalizeInputError, type InputErrorProp} from "../input/input-field-error";

import {
  SelectContent,
  SelectScrollDownButton,
  SelectScrollUpButton,
  type SelectContentProps,
  type SelectScrollDownButtonProps,
  type SelectScrollUpButtonProps,
} from "./content";
import {
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  type SelectGroupProps,
  type SelectItemProps,
  type SelectLabelProps,
  type SelectSeparatorProps,
} from "./item";
import {SelectTrigger, SelectValue, selectTriggerVariants, type SelectTriggerProps, type SelectValueProps} from "./trigger";

/**
 * Rixl Select — an accessible, portalled select composition.
 *
 * Ported from dashboard's shadcn Select (Base UI Select). Class names swapped to
 * `--rixl-*` tokens; `dark:*` variants dropped.
 *
 * Composition:
 * - `<Select>` — the root; auto-derives an `items` map from `<SelectItem>` children so preset values render with their label when the popup is unmounted. `label`, `labelTooltip`, `description` and `error` wrap the trigger in the same field `Input` has.
 * - `<SelectTrigger>` — the trigger button; `size="xs" | "sm" | "base" | "lg"` as `Input`. It has role="combobox", which takes no name from its text, so give the root a `label` or the trigger an `aria-label`.
 * - `<SelectValue>` — placeholder + selected label.
 * - `<SelectContent>` — the popup, portalled; positioning props (side/align/offset) are pass-through.
 * - `<SelectItem value="…">` — an option row with a checkmark indicator.
 * - `<SelectGroup>` + `<SelectLabel>` — grouping and section headings.
 * - `<SelectSeparator>` — divider between groups.
 */

function collectSelectItems(children: ReactNode, map: Record<string, ReactNode>) {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const childProps = child.props as {value?: string; children?: ReactNode};
    if (child.type === SelectItem && childProps.value != null) {
      map[childProps.value] = childProps.children;
    } else if (childProps.children) {
      collectSelectItems(childProps.children, map);
    }
  });
}

export type SelectProps<Value = string> = Omit<SelectPrimitive.Root.Props<Value>, "onValueChange"> & {
  // Our selects are not clearable, so the emitted value is never null.
  onValueChange?: (value: Value) => void;
  /** Label content (enables the built-in field); a string or any React node. */
  label?: ReactNode;
  /** Tooltip content shown next to the label via an info icon. */
  labelTooltip?: ReactNode;
  /** Help text below the trigger (hidden while `error` is present). */
  description?: ReactNode;
  /** Error message, or `{message, match}` shown while the native validity matches. */
  error?: InputErrorProp;
  /** Names the `labelTooltip` trigger, which is an icon-only button. The app supplies it; setting `labelTooltip` without it warns in development. */
  labelTooltipAriaLabel?: string;
  /** Overrides the field chrome copy (`optional`); each key falls back to `RixlLocaleProvider`, then English. */
  labels?: Partial<LabelLabels>;
};

export function Select(props: SearchSelectProps): React.JSX.Element;
export function Select<Value = string>(props: SelectProps<Value>): React.JSX.Element;
export function Select<Value = string>(props: SelectProps<Value> | SearchSelectProps) {
  if ("searchable" in props || props.multiple) return <SearchSelect {...props} />;
  return <ComposedSelect {...props} />;
}

function ComposedSelect<Value = string>({
  onValueChange,
  items,
  children,
  label,
  labelTooltip,
  description,
  error,
  labelTooltipAriaLabel,
  labels,
  ...props
}: SelectProps<Value>) {
  // Base UI resolves the trigger label from `items` when the popup is unmounted,
  // so derive it from the SelectItem children to keep preset values showing their label.
  const resolvedItems = useMemo(() => {
    if (items) return items;
    const map: Record<string, ReactNode> = {};
    collectSelectItems(children, map);
    return map;
  }, [items, children]);

  return (
    <InputField
      component="Select"
      label={label}
      labelTooltip={labelTooltip}
      description={description}
      error={normalizeInputError(error)}
      required={props.required}
      disabled={props.disabled}
      labelTooltipAriaLabel={labelTooltipAriaLabel}
      labels={labels}
    >
      <SelectPrimitive.Root
        items={resolvedItems}
        onValueChange={onValueChange as SelectPrimitive.Root.Props<Value>["onValueChange"]}
        {...props}
      >
        {children}
      </SelectPrimitive.Root>
    </InputField>
  );
}

export {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  selectTriggerVariants,
  type SelectContentProps,
  type SelectGroupProps,
  type SelectItemProps,
  type SelectLabelProps,
  type SelectScrollDownButtonProps,
  type SelectScrollUpButtonProps,
  type SelectSeparatorProps,
  type SelectTriggerProps,
  type SelectValueProps,
};
