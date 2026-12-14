import {forwardRef, useContext, type ComponentProps} from "react";
import {OTPInputContext} from "input-otp";
import {cn} from "../../lib/cn";

export type InputOTPSlotProps = ComponentProps<"div"> & {
  index: number;
};

export const InputOTPSlot = forwardRef<HTMLDivElement, InputOTPSlotProps>(function InputOTPSlot({index, className, ...props}, ref) {
  const inputOTPContext = useContext(OTPInputContext);
  const {char, hasFakeCaret, isActive} = inputOTPContext?.slots[index] ?? {};

  return (
    <div
      ref={ref}
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "relative -my-px flex h-9 w-9 min-w-0 items-center justify-center font-mono text-sm tabular-nums",
        "not-first:border-s border-rixl-border-strong/60 first:rounded-s-md last:rounded-e-md",
        // Keep focus inside the shared rim.
        "data-[active=true]:outline-2 data-[active=true]:-outline-offset-4 data-[active=true]:outline-rixl-focus-ring",
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="animate-caret-blink motion-reduce:animate-none bg-rixl-fg h-4 w-px duration-1000" />
        </div>
      )}
    </div>
  );
});
InputOTPSlot.displayName = "InputOTPSlot";
