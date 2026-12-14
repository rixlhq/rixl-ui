import {forwardRef, type ComponentProps} from "react";
import type {LucideIcon} from "lucide-react";
import {cn} from "../../lib/cn";
import {rtlFlip} from "../../lib/classes";
import {Button} from "../button";

export type PaginationNavButtonProps = Omit<ComponentProps<typeof Button>, "children"> & {
  target: number;
  setPage: (page: number) => void;
  Icon: LucideIcon;
};

export const PaginationNavButton = forwardRef<HTMLButtonElement, PaginationNavButtonProps>(function PaginationNavButton(
  {target, setPage, Icon, className, ...props},
  ref
) {
  return (
    <Button
      ref={ref}
      data-slot="pagination-nav-button"
      variant="ghost"
      shape="circle"
      className={cn("min-h-11 min-w-11 border-0 shadow-none hover:bg-rixl-surface-raised focus-visible:ring-rixl-focus-ring", className)}
      onBlur={({currentTarget}) => {
        if (currentTarget.disabled) currentTarget.parentElement?.querySelector<HTMLElement>("input,button:enabled")?.focus();
      }}
      onClick={() => setPage(target)}
      {...props}
    >
      <Icon className={rtlFlip} />
    </Button>
  );
});
PaginationNavButton.displayName = "PaginationNavButton";
