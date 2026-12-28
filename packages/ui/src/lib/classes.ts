import type {DOMAttributes, PointerEvent} from "react";
import {mergeProps} from "@base-ui/react/merge-props";
import {cn} from "./cn";
import {glassBlur, glassField} from "./glass";

/**
 * Class strings that several components repeat. Compose them with `cn` so a
 * consumer `className` still wins (tailwind-merge, last write wins).
 */

/** Focus ring for a part with a border: the ring is drawn and the border takes the ring colour. */
export const focusRing = "focus-visible:border-rixl-ring focus-visible:ring-rixl-ring/50 focus-visible:ring-[3px]";

/** Focus ring for a part with no border of its own, so there is no border colour to change. */
export const focusRingBorderless = "focus-visible:ring-rixl-ring/50 focus-visible:ring-[3px]";

/**
 * Focus ring of the sidebar parts: 2 px in `--rixl-sidebar-ring`, which a consumer can retune with the
 * rest of the sidebar theme. Narrower and stronger than `focusRingBorderless`, so a sidebar keeps its own look.
 */
export const focusRingSidebar = "ring-rixl-sidebar-ring focus-visible:ring-2";

/** Native buttons, Base UI parts and links expose disabled state differently. */
export const actionCursor =
  "cursor-pointer data-readonly:cursor-default disabled:cursor-not-allowed data-disabled:cursor-not-allowed aria-disabled:cursor-not-allowed";

/** Base UI triggers accept a class string or a function of their current state. */
export function withActionCursor<State>(className: string | ((state: State) => string | undefined) | undefined) {
  if (typeof className === "function") return (state: State) => cn(actionCursor, className(state));
  return cn(actionCursor, className);
}

/**
 * Press feedback for controls that scale through `--rixl-press-scale`. `motion-reduce` drops
 * the transform only, so a colour or shadow change still shows the press. The scale is plain `active:`
 * so a consumer `active:scale-100` merges over it; a native disabled button cannot be pressed, and
 * `toggleControl` cancels it for the span roots Base UI renders.
 */
export const pressFeedback =
  "active:scale-[var(--rixl-press-scale)] motion-reduce:active:scale-100 motion-reduce:data-rixl-touch:opacity-75";

// Touch browsers may defer :active until the synthetic click. Pointer capture
// is implicit on touch, so a scroll cancels the press without blocking the pan.
function trackPress({currentTarget, target, pointerType, isPrimary, type}: PointerEvent<HTMLElement>) {
  if (pointerType !== "touch" || !isPrimary) return;
  const control = currentTarget instanceof HTMLLabelElement ? currentTarget.querySelector<HTMLElement>(":scope > [role]") : currentTarget;
  // The label may also contain a link or an independent tooltip button.
  if (!control || (target instanceof Element && !control.contains(target) && target.closest("a,button"))) return;
  control.toggleAttribute("data-rixl-touch", type === "pointerdown" && !control.matches(":disabled,[data-disabled],[aria-disabled=true]"));
}

export const touchPress = {
  onPointerDownCapture: trackPress,
  onPointerUpCapture: trackPress,
  onPointerCancelCapture: trackPress,
  onLostPointerCaptureCapture: trackPress,
};

export function withTouchPress<Props extends DOMAttributes<HTMLElement>>(props: Props) {
  // mergeProps types only the DOM attributes, but preserves Base UI props such as value and render.
  return mergeProps(props, touchPress) as Props;
}

/** Press feedback for a control whose surface also changes colour or shadow. */
export const pressable = cn(
  actionCursor,
  pressFeedback,
  "transition-[scale,background-color,box-shadow,border-color,color] duration-(--rixl-motion-fast) ease-out"
);

/** The colours of a control marked `aria-invalid`: a danger ring colour and border. Controls add their own ring width and fill. */
export const invalidRing = "aria-invalid:ring-rixl-danger/20 aria-invalid:border-rixl-danger";

/**
 * Base of the small toggle controls (Checkbox, RadioGroupItem, Switch): a bordered, shadowed box with a
 * separate focus outline, press feedback and a disabled look. Base UI renders their roots as a `<span>`, so
 * `:enabled` and `:disabled` never match; the disabled state is read from `data-disabled`. Each control
 * adds its display, size, radius and checked colours; Switch replaces the border colour.
 */
export const toggleControl = cn(
  actionCursor,
  "shrink-0 items-center border border-rixl-control-border shadow-xs touch-manipulation",
  "transition-[scale,border-color,background-color] duration-(--rixl-motion-fast) ease-out motion-reduce:transition-none",
  pressFeedback,
  "data-disabled:opacity-50 data-disabled:active:scale-100",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rixl-focus-ring"
);

/** Keep unselected marks readable on tinted rows and cards. */
export const selectionControl = cn(
  glassField,
  toggleControl,
  invalidRing,
  "size-4 justify-center data-checked:border-rixl-primary data-unchecked:not-data-disabled:hover:border-rixl-fg-muted",
  "aria-invalid:data-checked:border-rixl-danger aria-invalid:not-data-disabled:hover:data-unchecked:border-rixl-danger"
);

/** Light glass reflects a brighter accent than the colour used for small text. */
export const statusColors = {
  success: "[--rixl-status:var(--rixl-success)] [--rixl-glint:var(--rixl-flare-green)] [--rixl-label:var(--rixl-success-label)]",
  warning: "[--rixl-status:var(--rixl-warning)] [--rixl-glint:var(--rixl-flare-amber)] [--rixl-label:var(--rixl-warning-label)]",
  destructive: "[--rixl-status:var(--rixl-danger)] [--rixl-glint:var(--rixl-flare-red)] [--rixl-label:var(--rixl-danger-on-secondary)]",
} as const;

const statusInk = "text-[color:light-dark(var(--rixl-label),color-mix(in_oklab,var(--rixl-status)_92%,var(--rixl-fg)))]";
export const statusText = {
  success: cn(statusColors.success, statusInk),
  warning: cn(statusColors.warning, statusInk),
  destructive: cn(statusColors.destructive, "text-rixl-danger-on-secondary"),
} as const;

export const statusGlass = cn(
  "[--rixl-glass-solid:color-mix(in_srgb,var(--rixl-status)_10%,var(--rixl-surface))]",
  "[--rixl-shade:light-dark(color-mix(in_srgb,var(--rixl-glint)_55%,transparent),var(--rixl-dark-shade,transparent))]",
  "[--rixl-top:light-dark(color-mix(in_srgb,var(--rixl-surface)_93%,transparent),color-mix(in_srgb,var(--rixl-glaze)_14%,transparent))]",
  "[--rixl-middle:light-dark(color-mix(in_srgb,var(--rixl-glint)_9%,transparent),color-mix(in_srgb,var(--rixl-glaze)_7%,transparent))]",
  "[--rixl-bottom:light-dark(color-mix(in_srgb,var(--rixl-surface)_88%,transparent),color-mix(in_srgb,var(--rixl-glaze)_13%,transparent))]",
  "[--rixl-glass-stops:var(--rixl-top),var(--rixl-middle)_76%,var(--rixl-bottom)]"
);

/** The text style of a form label (`Label`, and the label a field renders around its control). */
export const fieldLabel = "flex items-center gap-2 text-sm leading-tight font-semibold select-none";

/** Mirrors a directional icon (chevron, arrow) under `dir="rtl"`. Not for icons that point up or down. */
export const rtlFlip = "rtl:-scale-x-100";

/** Popup glass with a quieter shadow for surfaces that sit in the layout. */
export const inlineSurface = cn(glassField, "rixl-popup text-rixl-fg rounded-lg border border-rixl-field shadow-xs");

/**
 * Surface of a floating popup (Popover, DropdownMenu, Select) with its scale-and-fade
 * enter and exit. Each popup adds its own width, padding and positioning.
 */
export const popupSurface = cn(
  glassField,
  glassBlur,
  "rixl-popup text-rixl-fg z-50 max-h-(--available-height) max-w-[calc(100dvw-2rem)] origin-(--transform-origin) overflow-x-hidden overflow-y-auto overscroll-contain wrap-anywhere",
  "rounded-lg border border-rixl-field shadow-md outline-hidden",
  "transition-[scale,opacity] duration-(--rixl-motion-fast) ease-out motion-reduce:transition-none",
  "data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0"
);

/**
 * A row in a menu or listbox. The inset outline follows `data-highlighted` and stays inside the
 * scrollable popup. It moves immediately with keyboard and pointer navigation and is independent
 * of the selection mark. Each row adds its own horizontal padding.
 */
export const menuItem = cn(
  actionCursor,
  "data-highlighted:bg-rixl-surface-muted data-highlighted:text-rixl-fg",
  "data-highlighted:outline-2 data-highlighted:-outline-offset-2 data-highlighted:outline-solid data-highlighted:outline-rixl-focus-ring",
  "data-checked:font-medium data-selected:font-medium",
  "relative flex items-center gap-2 min-h-9 rounded-md py-1.5 text-sm outline-hidden select-none",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
  // Base UI lets the keyboard highlight unavailable options. Dim the text without fading their outline.
  "data-disabled:data-highlighted:opacity-100 data-disabled:data-highlighted:text-rixl-fg-muted",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
);

/**
 * The box that holds the check mark of a selectable menu or listbox row (the DropdownMenu checkbox and
 * radio items, `SelectItem`). It is inert, so a press lands on the row. Each row adds the side it sits on:
 * `start-2` in front of the label, `end-2` after it.
 */
export const menuItemIndicator = "pointer-events-none absolute flex size-3.5 items-center justify-center";

/**
 * Scale-and-fade for an indicator that Base UI mounts and unmounts with the checked state
 * (Checkbox, RadioGroup, the DropdownMenu checked and radio items). Select's item indicator is kept
 * mounted and driven by `data-selected`, so it has its own classes.
 */
export const indicatorPop = cn(
  "transition-[scale,opacity] duration-(--rixl-motion-fast) ease-out motion-reduce:transition-none",
  "data-starting-style:scale-50 data-starting-style:opacity-0 data-ending-style:scale-50 data-ending-style:opacity-0"
);
