import type {CSSProperties} from "react";
import type {ToasterProps, ToastT} from "sonner";
import {Toaster as SonnerToaster, toast, type ExternalToast} from "sonner";

import {cn} from "../../lib/cn";
import {statusColors, statusGlass} from "../../lib/classes";

// The opaque fallback and close button use the same tint as a flat badge.
const FEEDBACK_BACKGROUND_SHARE = "10%";
const FEEDBACK_BORDER_SHARE = "30%";

/**
 * Background, border and text for one feedback colour, all derived from tokens so they follow the `.dark` / `.light` theme classes.
 * Mix the fill and border in sRGB to match Badge. Use Oklab to preserve hue when adjusting text contrast.
 */
function feedbackColors(name: "success" | "error" | "warning", token: string, label: string) {
  return {
    [`--${name}-bg`]: `color-mix(in srgb, var(${token}) ${FEEDBACK_BACKGROUND_SHARE}, var(--rixl-surface))`,
    [`--${name}-border`]: `color-mix(in srgb, var(${token}) ${FEEDBACK_BORDER_SHARE}, var(--rixl-surface))`,
    [`--${name}-text`]: `light-dark(color-mix(in oklab, var(${label}) 94%, var(--rixl-fg)), color-mix(in oklab, var(${token}) 68%, var(--rixl-fg)))`,
  };
}

/**
 * Sonner reads its palette from CSS variables set on the toaster element for its
 * own light and dark themes. Inline values beat those rules, so pointing the
 * variables at tokens re-themes toasts with the rixl theme, without React state.
 */
const toasterVariables = {
  "--normal-bg": "var(--rixl-surface)",
  "--normal-bg-hover": "var(--rixl-surface-muted)",
  "--normal-text": "var(--rixl-fg)",
  "--normal-border": "var(--rixl-border)",
  "--normal-border-hover": "var(--rixl-border-strong)",
  // There is no info token, so info toasts stay neutral.
  "--info-bg": "var(--rixl-surface)",
  "--info-border": "var(--rixl-border)",
  "--info-text": "var(--rixl-fg)",
  ...feedbackColors("success", "--rixl-success", "--rixl-success-label"),
  ...feedbackColors("error", "--rixl-danger", "--rixl-danger-on-secondary"),
  ...feedbackColors("warning", "--rixl-warning", "--rixl-warning-label"),
  // Sonner's close-button hover and loading spinner read its grey scale.
  "--gray2": "var(--rixl-surface-muted)",
  "--gray5": "var(--rixl-border-strong)",
  "--gray11": "var(--rixl-fg-muted)",
  "--border-radius": "var(--rixl-radius-lg)",
} as const;

/*
 * Sonner injects its stylesheet unlayered, which beats Tailwind's layered
 * utilities whatever their specificity, so only an `!important` utility can
 * override what a variable does not reach.
 */
const focusRing = "focus-visible:ring-[3px]! focus-visible:ring-rixl-ring/50!";
const buttonShape = "h-8! rounded-full! px-3! text-sm! font-semibold!";

// Sonner uses its background variables for both the toast and close button.
// Paint only styled cards, leaving custom toasts and Sonner's stack pseudo-elements alone.
const toastGlass = cn(
  "[--rixl-toast-base:color-mix(in_srgb,var(--rixl-surface)_88%,transparent)]",
  "[--rixl-toast-image:linear-gradient(var(--rixl-toast-stops,var(--rixl-popup-stops)))]",
  "[@media_not_(prefers-reduced-transparency:reduce)]:[&:where([data-styled=true]:not([data-opaque],[data-opaque]_*,[style*=background]))]:[background:var(--rixl-toast-image)_var(--rixl-toast-base)]!",
  "[@media_not_(prefers-reduced-transparency:reduce)]:[&:where([data-styled=true]:not([data-opaque],[data-opaque]_*,[style*=background]))]:backdrop-blur-lg",
  "forced-colors:data-[styled=true]:bg-none! forced-colors:data-[styled=true]:backdrop-blur-none!"
);

const richGlass = cn(
  statusGlass,
  "[--rixl-glaze:var(--rixl-status)]",
  "data-[rich-colors=true]:[--rixl-toast-stops:var(--rixl-glass-stops)]"
);

const defaultClassNames = {
  toast: cn(toastGlass, "shadow-lg!", focusRing),
  success: cn(richGlass, statusColors.success),
  warning: cn(richGlass, statusColors.warning),
  error: cn(richGlass, statusColors.destructive),
  description: "text-[color:color-mix(in_oklab,var(--rixl-fg-muted)_80%,var(--rixl-fg))]!",
  actionButton: cn(buttonShape, "bg-rixl-primary! text-rixl-primary-fg! hover:bg-rixl-primary-hover!", focusRing),
  cancelButton: cn(buttonShape, "bg-rixl-secondary! text-rixl-secondary-fg! hover:bg-rixl-secondary-hover!", focusRing),
  closeButton: focusRing,
};

type ToastClassNames = NonNullable<NonNullable<ToasterProps["toastOptions"]>["classNames"]>;

/** Per part, so a consumer's class for one part keeps the defaults of the others. */
function mergeClassNames(consumer: ToastClassNames = {}): ToastClassNames {
  const merged: ToastClassNames = {...consumer};
  for (const part of Object.keys(defaultClassNames) as (keyof typeof defaultClassNames)[]) {
    merged[part] = cn(defaultClassNames[part], consumer[part]);
  }
  return merged;
}

/**
 * Rixl Toaster — sonner wrapper wired to `--rixl-*` design tokens.
 * Re-exports sonner's Toaster and toast; consumers use
 * `<Toaster />` once at app root and call `toast()` anywhere.
 *
 * Colours come from tokens, so toasts follow the `.dark` class without a
 * `theme` prop. Rich colours are on; pass `richColors={false}` for neutral
 * success, error and warning toasts. Sonner's own enter, exit and stack motion
 * is left as it ships.
 *
 * The region and close-button names are sonner's own props,
 * `containerAriaLabel` and `toastOptions.closeButtonAriaLabel`; sonner's English
 * defaults apply until the app sets them.
 */
function Toaster({className, style, toastOptions, richColors = true, ...props}: ToasterProps) {
  return (
    <SonnerToaster
      className={cn("toaster group", className)}
      richColors={richColors}
      style={{...toasterVariables, ...style} as CSSProperties}
      toastOptions={{
        ...toastOptions,
        classNames: mergeClassNames(toastOptions?.classNames),
      }}
      {...props}
    />
  );
}

export {Toaster, toast};
export type {ToasterProps, ToastT, ExternalToast};
