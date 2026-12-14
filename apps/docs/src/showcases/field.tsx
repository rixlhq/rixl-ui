import {Field, FieldControl} from "@rixl/ui/field";
import {inputVariants} from "@rixl/ui/input";
import type {Example} from "./registry";

export const path = "field";
export const title = "Field";
export const description = "Connect a custom control to its label, hint and validation message.";
export const notes =
  "Wrap a native input with FieldControl or use a Base UI field-aware control directly. An active error replaces the description. Input and Select take the same field props.";
export function Showcase() {
  return (
    <Field label="Project code" description="Use three letters.">
      <FieldControl className={inputVariants()} maxLength={3} placeholder="ABC" />
    </Field>
  );
}
export const examples: Example[] = [
  {
    id: "control",
    title: "Custom control",
    render: Showcase,
    code: `import {Field, FieldControl} from "@rixl/ui/field";
import {inputVariants} from "@rixl/ui/input";

<Field label="Project code" description="Use three letters.">
  <FieldControl className={inputVariants()} maxLength={3} placeholder="ABC" />
</Field>`,
  },
];
