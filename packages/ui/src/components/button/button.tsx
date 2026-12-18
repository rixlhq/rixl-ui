import {Children, createElement, forwardRef, isValidElement, type ComponentType, type ReactElement, type ReactNode} from "react";
import {Button as ButtonPrimitive} from "@base-ui/react/button";
import {cva, type VariantProps} from "class-variance-authority";
import {LoaderCircle} from "lucide-react";
import {cn} from "../../lib/cn";
import {focusRing, invalidRing, pressable, withTouchPress} from "../../lib/classes";
import {glassClass, type GlassProps} from "../../lib/glass";
import {Tooltip} from "../tooltip";

/**
 * Rixl Button — the primary action primitive.
 *
 * Base UI's polymorphism (`render`, `nativeButton`) is preserved: pass
 * `render={<Link/>}` to render a styled anchor while keeping keyboard
 * semantics correct.
 */

/** Shadow collapses as the surface depresses, so it reads as pushed in rather than merely smaller. */
const pressShadow = "shadow-xs active:shadow-none";

const outlineBorder = "border border-rixl-border hover:border-rixl-border-strong";

const primaryGlass = cn(
  "text-rixl-primary-fg shadow-sm [--rixl-glass-stops:var(--rixl-primary-stops)]",
  "[--rixl-glass-solid:var(--rixl-primary)] [--rixl-glass-ink:var(--rixl-primary-fg)]",
  "[--rixl-glass-hover:var(--rixl-primary-hover)] [--rixl-glass-active:var(--rixl-primary-active)]"
);

const destructiveGlass = cn(
  "rixl-danger-glass text-rixl-danger-fg [--rixl-glass-ink:var(--rixl-danger-fg)]",
  "[--rixl-glass-solid:var(--rixl-danger)] [--rixl-glass-hover:var(--rixl-danger-hover)] [--rixl-glass-active:var(--rixl-danger-active)]",
  "[--rixl-glass-stops:var(--rixl-danger),color-mix(in_srgb,var(--rixl-danger-active)_88%,transparent)_76%,var(--rixl-danger)]"
);

const secondaryDestructiveGlass = cn(
  "text-(color:--rixl-danger-label)",
  "[--rixl-glass-solid:var(--rixl-surface)] [--rixl-glass-hover:var(--rixl-bg)] [--rixl-glass-active:var(--rixl-surface)]",
  "[--rixl-glass-stops:var(--rixl-surface),color-mix(in_srgb,var(--rixl-bg)_94%,transparent)_76%,var(--rixl-surface)]"
);

const variantClasses = {
  primary: cn("bg-rixl-primary text-rixl-primary-fg hover:bg-rixl-primary-hover active:bg-rixl-primary-active", pressShadow),
  destructive: cn(
    "bg-rixl-danger text-rixl-danger-fg hover:bg-rixl-danger-hover active:bg-rixl-danger-active focus-visible:ring-rixl-danger/20",
    pressShadow
  ),
  outline: cn(outlineBorder, "bg-rixl-bg hover:bg-rixl-surface-muted hover:text-rixl-fg active:bg-rixl-secondary-active", pressShadow),
  secondary: cn("bg-rixl-secondary text-rixl-secondary-fg hover:bg-rixl-secondary-hover active:bg-rixl-secondary-active", pressShadow),
  "secondary-destructive": cn(
    "bg-rixl-secondary text-rixl-danger-on-secondary hover:bg-rixl-secondary-hover active:bg-rixl-secondary-active focus-visible:ring-rixl-danger/20",
    pressShadow
  ),
  ghost: "hover:bg-rixl-surface-muted hover:text-rixl-fg active:bg-rixl-secondary-active",
} as const;

const buttonVariants = cva(
  cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold select-none touch-manipulation",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0",
    "outline-none",
    focusRing,
    invalidRing,
    pressable,
    // Positioners measure the trigger during activation. Keep the anchor still while its colour and shadow change.
    "data-[slot=popover-trigger]:active:scale-100 data-[slot=dropdown-menu-trigger]:active:scale-100"
  ),
  {
    variants: {
      variant: variantClasses,
      size: {
        // Reserve the same leading slot for a plain SVG, a size-4 icon and its loading spinner.
        xs: "h-7 gap-1 px-2.5 text-xs has-[>svg]:px-2 [&>svg:first-child]:basis-3.5 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 gap-1.5 px-3 has-[>svg]:px-2.5",
        base: "h-9 px-4 py-2 has-[>svg]:px-3",
        // Wider surface, shallower press: same ratio reads as more travel.
        lg: "h-10 px-6 has-[>svg]:px-4 active:scale-[var(--rixl-press-scale-lg)]",
      },
      shape: {
        base: "",
        square: "rounded-md p-0 has-[>svg]:p-0",
        circle: "p-0 has-[>svg]:p-0",
      },
    },
    compoundVariants: [
      {shape: ["square", "circle"], size: "xs", className: "size-7"},
      {shape: ["square", "circle"], size: "sm", className: "size-8"},
      {shape: ["square", "circle"], size: "base", className: "size-9"},
      {shape: ["square", "circle"], size: "lg", className: "size-10"},
    ],
    defaultVariants: {
      size: "base",
      shape: "base",
    },
  }
);

type ButtonVariant = keyof typeof variantClasses;
type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>;
type ButtonShape = NonNullable<VariantProps<typeof buttonVariants>["shape"]>;

// `title` is a tooltip here, never the native attribute, so the native string type is replaced.
export type ButtonProps = Omit<ButtonPrimitive.Props, "title"> &
  GlassProps & {
    variant?: ButtonVariant | null;
    size?: ButtonSize | null;
    /** `square` and `circle` are fixed-size boxes for icon-only buttons; give them an accessible name. */
    shape?: ButtonShape | null;
    /** An icon component or a node, rendered before the children. The spinner takes its place while `loading`. */
    icon?: ComponentType<{className?: string}> | ReactNode;
    loading?: boolean;
    /** Shown as a tooltip. A string or number also names a button that has no children, `aria-label` or `aria-labelledby`. */
    title?: ReactNode;
  };

type ButtonIcon = ButtonProps["icon"];

// A component is a function, or an object such as forwardRef and memo return; an element is also an object, so callers rule it out first.
function isComponentType(icon: ButtonIcon): icon is ComponentType<{className?: string}> {
  return typeof icon === "function" || (typeof icon === "object" && icon !== null && "$$typeof" in icon);
}

function renderIcon(icon: ButtonIcon): ReactNode {
  if (isValidElement(icon) || !isComponentType(icon)) return icon;
  return createElement(icon);
}

function ButtonSpinner() {
  return <LoaderCircle data-slot="button-spinner" strokeWidth={2.5} className="animate-spin motion-reduce:animate-none" />;
}

/** A disabled button takes no pointer events, so its tooltip hangs off a wrapper that does. */
function ButtonTooltip({title, inert, children}: {title: ReactNode; inert: boolean; children: ReactElement}) {
  return (
    <Tooltip content={title} render={inert ? <span className="inline-flex" /> : children}>
      {inert ? children : undefined}
    </Tooltip>
  );
}

function titleAsName(title: ReactNode, children: ReactNode, labelledBy: string | undefined) {
  const isText = typeof title === "string" || typeof title === "number";
  return isText && !labelledBy && Children.toArray(children).length === 0 ? String(title) : undefined;
}

// Preserve direct flex children and icon-dependent padding. Text fill can disappear
// independently of currentColor, which still paints the spinner stroke.
const loadingOverlay = "relative [-webkit-text-fill-color:transparent] [&>:not([data-slot=button-overlay])]:opacity-0";

function buttonContent(icon: ButtonIcon, children: ReactNode, loading?: boolean) {
  if (loading && !icon) {
    return (
      <>
        {children}
        <span data-slot="button-overlay" className="absolute inset-0 grid place-items-center">
          <ButtonSpinner />
        </span>
      </>
    );
  }
  return (
    <>
      {loading ? <ButtonSpinner /> : renderIcon(icon)}
      {children}
    </>
  );
}

function nativeElement(render: ButtonProps["render"]) {
  return !isValidElement(render) || render.type === "button";
}

const glassVariants: Partial<Record<ButtonVariant, string>> = {
  primary: primaryGlass,
  destructive: destructiveGlass,
  "secondary-destructive": secondaryDestructiveGlass,
  outline: "border border-rixl-field [--rixl-control-border:var(--rixl-border)] hover:border-rixl-border-strong",
};

function buttonAppearance(variant: ButtonVariant, glass: GlassProps["glass"]) {
  const filled = variant !== "outline" && variant !== "ghost";
  const surface = glass ?? filled;
  // Flat variants would paint opaque backgrounds under the gradient on hover and press.
  const paintVariant = surface ? null : variant;
  return {surface, filled, paintVariant, glassVariant: surface && glassVariants[variant]};
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({className, variant, size, shape, icon, loading, title, disabled, nativeButton, render, children, glass, rim, ...props}, ref) => {
    // When rendered as a non-<button> element (e.g. render={<Link/>}), tell Base UI so it drops native button semantics.
    const isNativeButton = nativeButton ?? nativeElement(render);
    // Falling back to `primary` keeps a bare <Button> styled.
    const resolved: ButtonVariant = variant ?? "primary";
    const {surface, filled, paintVariant, glassVariant} = buttonAppearance(resolved, glass);
    const busy = loading || undefined;
    const inert = disabled || loading;
    const button = (
      <ButtonPrimitive
        ref={ref}
        data-slot="button"
        data-button-filled={filled ? "" : undefined}
        data-loading={busy}
        aria-busy={busy}
        disabled={inert}
        nativeButton={isNativeButton}
        render={render}
        className={cn(
          buttonVariants({variant: paintVariant, size, shape}),
          glassClass(surface, rim),
          glassVariant,
          loading && !icon && loadingOverlay,
          className
        )}
        aria-label={titleAsName(title, children, props["aria-labelledby"])}
        {...withTouchPress(props)}
      >
        {buttonContent(icon, children, loading)}
      </ButtonPrimitive>
    );
    if (!title) return button;
    return (
      <ButtonTooltip title={title} inert={Boolean(inert)}>
        {button}
      </ButtonTooltip>
    );
  }
);
Button.displayName = "Button";

export {Button, buttonVariants};
