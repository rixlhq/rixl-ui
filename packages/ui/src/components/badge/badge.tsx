import {forwardRef} from "react";
import {mergeProps} from "@base-ui/react/merge-props";
import {useRender} from "@base-ui/react/use-render";
import {cva, type VariantProps} from "class-variance-authority";
import {cn} from "../../lib/cn";
import {glassBlur, glassControl, glassField, primaryGlass, type GlassProps} from "../../lib/glass";
import {focusRing, statusGlass, statusText} from "../../lib/classes";

/**
 * Rixl Badge — a compact status / count label.
 *
 * Ported from dashboard's shadcn Badge. Uses Base UI's `useRender`
 * hook so the badge can be rendered as any element (default `<span>`;
 * pass `render={<a href=".."/>}` for interactive badges).
 *
 * Class names swapped to `--rixl-*` tokens; dark:* variants dropped
 * (rixl handles dark via the `.dark` class). The focus ring is the one
 * every other interactive component draws.
 */
const badgeVariants = cva(
  cn(
    "inline-flex items-center justify-center rounded-full tabular-nums border border-rixl-border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none",
    "outline-none aria-invalid:focus-visible:ring-0",
    focusRing,
    "transition-[color,background-color,border-color,box-shadow] duration-(--rixl-motion-fast) ease-out"
  ),
  {
    variants: {
      variant: {
        default: "border-transparent bg-rixl-primary text-rixl-primary-fg [a&]:hover:bg-rixl-primary-hover",
        secondary: "border-transparent bg-rixl-secondary text-rixl-secondary-fg [a&]:hover:bg-rixl-secondary-hover",
        destructive: "border-transparent bg-rixl-danger text-rixl-danger-fg [a&]:hover:bg-rixl-danger-hover",
        success: cn(statusText.success, "border-rixl-success/30 bg-rixl-success/10 [a&]:hover:border-rixl-success/60"),
        warning: cn(statusText.warning, "border-rixl-warning/30 bg-rixl-warning/10 [a&]:hover:border-rixl-warning/60"),
        outline: "text-rixl-fg [a&]:hover:bg-rixl-surface-muted [a&]:hover:text-rixl-fg",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const badgeGlass = cn(
  statusGlass,
  "rixl-rim [--rixl-glaze:transparent]",
  "bg-[color:light-dark(transparent,color-mix(in_srgb,var(--rixl-status)_10%,transparent))]",
  "border-[color:light-dark(transparent,color-mix(in_srgb,var(--rixl-status)_30%,transparent))]",
  "bg-[image:linear-gradient(var(--rixl-glass-stops))]",
  "[&:is([data-opaque],[data-opaque]_*)]:[background:var(--rixl-glass-solid)]",
  "[@media(prefers-reduced-transparency:reduce)]:[background:var(--rixl-glass-solid)] forced-colors:bg-none"
);

function badgeSurface(variant: BadgeProps["variant"], glass: GlassProps["glass"], rim: GlassProps["rim"]) {
  if (rim && !glass) return "rixl-rim";
  if (glass === false) return;
  if (variant === "destructive") return "rixl-rim";
  if (variant === "success" || variant === "warning") return badgeGlass;
  if (glass) return cn(glassControl, glassBlur);
  if (variant === "default") return cn(glassField, primaryGlass);
  if (variant === "secondary") return cn(glassField, "shadow-sm");
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(({className, variant = "default", render, glass, rim, children, ...props}, ref) =>
  useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({variant}), badgeSurface(variant, glass, rim), className),
        children,
      },
      props
    ),
    ref,
    render,
    state: {slot: "badge", variant},
  })
);
Badge.displayName = "Badge";

export {Badge, badgeVariants};
export type BadgeProps = useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & GlassProps;
