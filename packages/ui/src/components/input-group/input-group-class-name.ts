import type {VariantProps} from "class-variance-authority";
import {cn} from "../../lib/cn";
import {controlSizes, controlSurface, type inputVariants} from "../input/input-variants";

export function inputGroupClassName(size: VariantProps<typeof inputVariants>["size"], className: string | undefined) {
  return cn(
    controlSurface,
    size !== null && controlSizes[size ?? "base"],
    // An even 2px inset on every side, so an edge button sits as far from the
    // end as from the top and bottom; children own the inner spacing.
    "items-center gap-0 p-0.5",
    "has-[[data-slot=input-group-input]:focus-visible]:outline-2",
    "has-[[data-slot=input-group-input]:focus-visible]:outline-offset-2",
    "has-[[data-slot=input-group-input]:focus-visible]:outline-rixl-focus-ring",
    "has-[[data-slot=input-group-input][aria-invalid=true]]:border-rixl-danger",
    "has-[[data-slot=input-group-input][aria-invalid=true]]:hover:border-rixl-danger",
    "has-[[data-slot=input-group-input]:disabled]:opacity-50",
    className
  );
}
