import {forwardRef, type ComponentProps} from "react";
import {cva, type VariantProps} from "class-variance-authority";
import {cn} from "../../lib/cn";
import {inlineSurface, statusGlass, statusText} from "../../lib/classes";
import {glassField} from "../../lib/glass";

const bannerGlass = cn(
  glassField,
  statusGlass,
  "[--rixl-glaze:var(--rixl-status)]",
  "border-rixl-field shadow-xs [&>svg]:text-[color:light-dark(color-mix(in_srgb,var(--rixl-glint)_70%,currentColor),currentColor)]"
);

/**
 * A persistent inline message with an optional leading icon.
 * The root has no `role`: a banner that is on the page at load needs none, and
 * `role="alert"` would make screen readers announce it assertively on mount.
 * Pass `role="alert"` for an urgent message that appears after the page has
 * loaded (a failed save), or `role="status"` for a polite update (a saved draft).
 */
const bannerVariants = cva(
  "relative w-full rounded-lg border px-4 py-3 text-sm grid has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] grid-cols-1 wrap-anywhere has-[>svg]:gap-x-3 gap-y-0.5 items-start [&>svg]:size-4 [&>svg]:translate-y-0.5",
  {
    variants: {
      variant: {
        default: inlineSurface,
        destructive: cn(
          bannerGlass,
          "[--rixl-status:var(--rixl-danger)] [--rixl-glint:var(--rixl-flare-red)] text-rixl-danger-on-secondary"
        ),
        success: cn(bannerGlass, statusText.success),
        warning: cn(bannerGlass, statusText.warning),
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const Banner = forwardRef<HTMLDivElement, BannerProps>(({className, variant, ...props}, ref) => (
  <div ref={ref} data-slot="banner" className={cn(bannerVariants({variant}), className)} {...props} />
));
Banner.displayName = "Banner";

const BannerTitle = forwardRef<HTMLDivElement, BannerTitleProps>(({className, ...props}, ref) => (
  <div
    ref={ref}
    data-slot="banner-title"
    className={cn("-col-start-2 min-h-4 min-w-0 text-sm font-semibold tracking-tight", className)}
    {...props}
  />
));
BannerTitle.displayName = "BannerTitle";

const BannerDescription = forwardRef<HTMLDivElement, BannerDescriptionProps>(({className, ...props}, ref) => (
  <div
    ref={ref}
    data-slot="banner-description"
    className={cn(
      "-col-start-2 grid min-w-0 justify-items-start gap-1 text-xs text-[color:color-mix(in_oklab,var(--rixl-fg-muted)_95%,var(--rixl-fg))] break-words [&_p]:leading-relaxed",
      className
    )}
    {...props}
  />
));
BannerDescription.displayName = "BannerDescription";

export {Banner, BannerTitle, BannerDescription, bannerVariants};
export type BannerProps = ComponentProps<"div"> & VariantProps<typeof bannerVariants>;
export type BannerTitleProps = ComponentProps<"div">;
export type BannerDescriptionProps = ComponentProps<"div">;
