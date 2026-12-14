import {forwardRef} from "react";
import {Dialog as DialogPrimitive} from "@base-ui/react/dialog";
import type {VariantProps} from "class-variance-authority";
import {cn} from "../../lib/cn";
import {X} from "lucide-react";
import {Button} from "../button";
import {DialogClose} from "./dialog-close";
import {DialogPortal} from "./dialog-portal";
import {DialogOverlay, type DialogOverlayProps} from "./dialog-overlay";
import {dialogContentVariants} from "./dialog-variants";
import {useDialogRole} from "./use-dialog-role";
export type DialogContentProps = DialogPrimitive.Popup.Props &
  VariantProps<typeof dialogContentVariants> & {
    /** A localized accessible name opts into the built-in close button. */
    closeLabel?: string;
    overlayProps?: DialogOverlayProps;
  };
export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  ({className, children, size, placement, closeLabel, overlayProps, ...props}, ref) => {
    const role = useDialogRole();
    const label = closeLabel?.trim();
    return (
      <DialogPortal>
        <DialogOverlay {...overlayProps} />
        <DialogPrimitive.Popup
          ref={ref}
          data-slot="dialog-content"
          className={cn(
            dialogContentVariants({size, placement: role === "alertdialog" ? "centered" : (placement ?? "responsive")}),
            label && "[&>:first-child]:pe-11",
            className
          )}
          {...props}
        >
          {children}
          {label && (
            <DialogClose
              aria-label={label}
              render={<Button variant="ghost" shape="circle" className="absolute top-3 end-3 size-11 sm:size-9" />}
            >
              <X aria-hidden="true" />
            </DialogClose>
          )}
        </DialogPrimitive.Popup>
      </DialogPortal>
    );
  }
);
DialogContent.displayName = "DialogContent";
