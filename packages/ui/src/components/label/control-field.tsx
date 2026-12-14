import type {AriaAttributes, DOMAttributes, ReactNode} from "react";
import {Field} from "@base-ui/react/field";
import {cn} from "../../lib/cn";
import {useWarnMissingName} from "../../lib/warn-missing-name";
import {actionCursor, fieldLabel, touchPress, withTouchPress} from "../../lib/classes";
import {FieldLabelContent} from "./field-label-content";

type ToggleProps = AriaAttributes &
  DOMAttributes<HTMLElement> & {
    label?: ReactNode;
    labelTooltip?: ReactNode;
    labelTooltipAriaLabel?: string;
    controlFirst?: boolean;
    required?: boolean;
    disabled?: boolean;
  };

/** A labelled toggle shares the label's touch target. Bare toggles handle their own presses. */
export function useControlField<Props extends ToggleProps>(
  component: "Checkbox" | "Switch" | "RadioGroupItem",
  props: Props,
  inGroup?: boolean
) {
  const {label, labelTooltip, labelTooltipAriaLabel, controlFirst = true, ...control} = props;
  useWarnMissingName(!label && !props["aria-label"] && !props["aria-labelledby"], {
    component,
    subject: component,
    fix: `Provide either a label prop: <${component} label='Accept terms' />, an aria-label: <${component} aria-label='Select item' />, or aria-labelledby for a custom label association.`,
  });
  function wrap(children: ReactNode) {
    if (!label) return children;
    // A grouped control gets its own label scope inside the enclosing field.
    const Root = inGroup ? Field.Item : Field.Root;
    const text = (
      <FieldLabelContent
        component={component}
        required={component === "RadioGroupItem" ? undefined : props.required}
        labelTooltip={labelTooltip}
        labelTooltipAriaLabel={labelTooltipAriaLabel}
        className="group-data-disabled:text-rixl-fg-muted"
      >
        {label}
      </FieldLabelContent>
    );
    return (
      <Root data-slot="control-field" disabled={props.disabled} className={cn("inline-flex min-h-6", !controlFirst && !inGroup && "pe-2")}>
        <Field.Label
          {...touchPress}
          className={cn(fieldLabel, actionCursor, "group has-data-readonly:cursor-default has-data-disabled:cursor-not-allowed")}
        >
          {controlFirst ? children : text}
          {controlFirst ? text : children}
        </Field.Label>
      </Root>
    );
  }
  return {wrap, control: label ? control : withTouchPress(control)};
}
