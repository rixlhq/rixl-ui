import {cva} from "class-variance-authority";
import {cn} from "../../lib/cn";
import {glassField} from "../../lib/glass";

/**
 * Shared field rim, disabled and invalid states.
 * The read-only look is not here: `read-only:` is `:read-only`, which matches buttons and divs too.
 */
export const controlBase = cn(
  glassField,
  "placeholder:text-rixl-fg-muted selection:bg-rixl-primary/20",
  "border-rixl-field flex w-full min-w-0 rounded-md border shadow-(--rixl-control-shadow)",
  "transition-[border-color] duration-(--rixl-motion-fast) ease-out motion-reduce:transition-none",
  "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
  "aria-invalid:border-rixl-danger"
);

/** The field or its embedded editor owns focus. Buttons alongside it keep their own indicator. */
export const controlSurface = cn(
  controlBase,
  "field-focus:outline-1 field-focus:outline-offset-0 field-focus:outline-rixl-focus-ring",
  "contrast-more:field-focus:outline-2 forced-colors:field-focus:outline-2"
);

/** Height, padding and text size of single-line controls; Input and the Select trigger share them. */
export const controlSizes = {
  xs: "h-7 px-2 text-base sm:text-xs",
  sm: "h-8 px-2.5 text-base sm:text-sm",
  base: "h-9 px-3 text-base sm:text-sm",
  lg: "h-10 px-3.5 text-base sm:text-sm",
} as const;

/** Read-only values stay selectable with quieter ink. */
const readOnlyTextField = "read-only:text-rixl-fg-muted read-only:cursor-default";

export const inputVariants = cva(
  cn(
    controlSurface,
    readOnlyTextField,
    "file:text-rixl-fg",
    "file:inline-flex file:h-full file:border-0 file:bg-transparent file:text-[length:inherit] file:font-medium"
  ),
  {
    variants: {size: controlSizes},
    // Half a pixel of optical lift keeps 12px native text aligned when the row starts between pixels.
    compoundVariants: [{size: "xs", className: "sm:[&:not([type=file])]:pb-px"}],
    defaultVariants: {size: "base"},
  }
);

export const inputAreaVariants = cva(cn(controlSurface, readOnlyTextField, "field-sizing-content"), {
  variants: {
    size: {
      xs: "min-h-12 px-2 py-1 text-base sm:text-xs",
      sm: "min-h-14 px-2.5 py-1.5 text-base sm:text-xs",
      base: "min-h-16 px-3 py-2 text-base sm:text-sm",
      lg: "min-h-20 px-3.5 py-2.5 text-base",
    },
  },
  defaultVariants: {size: "base"},
});
