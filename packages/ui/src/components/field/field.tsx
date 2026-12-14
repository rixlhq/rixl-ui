import type {ComponentProps} from "react";
import {Field as Primitive} from "@base-ui/react/field";
import {InputField} from "../input/input-field";
import {normalizeInputError, type InputErrorProp} from "../input/input-field-error";

export type FieldProps = Omit<ComponentProps<typeof InputField>, "component" | "error"> & {error?: InputErrorProp};

/** Use FieldControl for native inputs, or pass a field-aware Base UI control. */
export function Field({error, ...props}: FieldProps) {
  return <InputField {...props} component="Field" error={normalizeInputError(error)} />;
}

export const FieldControl = Primitive.Control;
