import {forwardRef} from "react";
import {withActionCursor} from "../../lib/classes";
import {Dialog as DialogPrimitive} from "@base-ui/react/dialog";

export type DialogCloseProps = DialogPrimitive.Close.Props;
export const DialogClose = forwardRef<HTMLButtonElement, DialogCloseProps>(({...props}, ref) => (
  <DialogPrimitive.Close ref={ref} data-slot="dialog-close" {...props} className={withActionCursor(props.className)} />
));
DialogClose.displayName = "DialogClose";
