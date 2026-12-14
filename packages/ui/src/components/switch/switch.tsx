import {forwardRef, type ReactNode} from "react";
import {Switch as SwitchPrimitive} from "@base-ui/react/switch";
import {mergeProps} from "@base-ui/react/merge-props";
import {cn} from "../../lib/cn";
import {toggleControl} from "../../lib/classes";
import {glassField} from "../../lib/glass";
import {useControlField} from "../label/control-field";
import {useSwitchDrag} from "./use-switch-drag";

/**
 * Rixl Switch — a two-state toggle.
 *
 * Ported from dashboard's shadcn Switch (Base UI Switch). Class names
 * swapped to `--rixl-*` tokens; `dark:*` variants dropped — rixl
 * re-evaluates every token under `.dark`.
 *
 * With a `label` the control renders inside a Base UI `Field`, whose label
 * encloses it; without one it is the bare control, which the app names with
 * `aria-label` or `aria-labelledby`.
 */
const Switch = forwardRef<HTMLElement, SwitchProps>(function Switch({className, ...props}, ref) {
  const {wrap, control} = useControlField("Switch", props);
  const drag = useSwitchDrag();
  return wrap(
    <SwitchPrimitive.Root
      ref={ref}
      data-slot="switch"
      className={cn(
        toggleControl,
        "rixl-rim peer inline-flex h-5 w-9 p-px rounded-full border-transparent",
        "group/switch touch-pan-y touch-pinch-zoom select-none data-dragging:cursor-grabbing",
        "data-checked:bg-rixl-primary data-unchecked:bg-rixl-switch-off",
        "data-checked:not-data-disabled:hover:bg-rixl-primary-hover data-unchecked:not-data-disabled:hover:bg-rixl-primary/80",
        className
      )}
      {...mergeProps<typeof SwitchPrimitive.Root>(control, drag)}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          glassField,
          // In dark mode the bright track would otherwise wash out the translucent thumb.
          "[--rixl-tint:light-dark(transparent,var(--rixl-bg))]",
          "pointer-events-none block size-4 rounded-full shadow-sm transition-transform duration-(--rixl-motion-fast) ease-out motion-reduce:transition-none",
          "data-checked:translate-x-full rtl:data-checked:-translate-x-full group-data-dragging/switch:transition-none"
        )}
      />
    </SwitchPrimitive.Root>
  );
});
Switch.displayName = "Switch";

export {Switch};
export type SwitchProps = SwitchPrimitive.Root.Props & {
  /** Visible label. Turns on the `Field` wrapper that names the control and makes the text clickable. */
  label?: ReactNode;
  /** Content of a tooltip opened from an info trigger after the label. */
  labelTooltip?: ReactNode;
  /** The accessible name of the tooltip trigger. The library invents none; without it `Switch` warns in development. */
  labelTooltipAriaLabel?: string;
  /** `true` (default) puts the control before the label text, `false` after it. */
  controlFirst?: boolean;
};
