import {cn} from "../../lib/cn";
import {inlineSurface} from "../../lib/classes";

/**
 * The host supplies the outer surface and padding for an embedded grid.
 * Reset both the gradient and the backdrop blur so the host stays sharp.
 */
export const datePickerSurface = cn(
  inlineSurface,
  "p-3",
  "[:is([data-slot=popover-content],[data-slot=card],[data-slot=card-content],[data-slot=dialog-content])_&]:border-0",
  "[:is([data-slot=popover-content],[data-slot=card],[data-slot=card-content],[data-slot=dialog-content])_&]:bg-transparent",
  "[:is([data-slot=popover-content],[data-slot=card],[data-slot=card-content],[data-slot=dialog-content])_&]:bg-none",
  "[:is([data-slot=popover-content],[data-slot=card],[data-slot=card-content],[data-slot=dialog-content])_&]:backdrop-filter-none",
  "[:is([data-slot=popover-content],[data-slot=card],[data-slot=card-content],[data-slot=dialog-content])_&]:shadow-none",
  "[:is([data-slot=popover-content],[data-slot=card],[data-slot=card-content],[data-slot=dialog-content])_&]:rounded-none",
  "[:is([data-slot=popover-content],[data-slot=card],[data-slot=card-content],[data-slot=dialog-content])_&]:p-0"
);
