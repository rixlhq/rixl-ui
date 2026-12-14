import {forwardRef} from "react";
import {withActionCursor} from "../../lib/classes";
import {Dialog as DialogPrimitive} from "@base-ui/react/dialog";

export type DialogTriggerProps = DialogPrimitive.Trigger.Props;
export const DialogTrigger = forwardRef<HTMLButtonElement, DialogTriggerProps>(({...props}, ref) => (
  <DialogPrimitive.Trigger ref={ref} data-slot="dialog-trigger" {...props} className={withActionCursor(props.className)} />
));
DialogTrigger.displayName = "DialogTrigger";
