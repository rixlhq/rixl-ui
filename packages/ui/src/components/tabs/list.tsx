import {forwardRef, useContext, useMemo} from "react";
import {Tabs as TabsPrimitive} from "@base-ui/react/tabs";
import {mergeProps} from "@base-ui/react/merge-props";
import {mergeTabsListRefs} from "./merge-tabs-list-refs";
import {TabsIndicator} from "./tabs-indicator";
import {cva} from "class-variance-authority";
import {cn} from "../../lib/cn";

import {TabsStyleContext} from "./context";
import {scrollTabsByPage, TabsOverflowControl, useHorizontalDragScroll, useOverflowDetect} from "./overflow";

const listVariants = cva("relative isolate flex w-fit min-w-0 max-w-full items-stretch", {
  variants: {
    variant: {
      segmented: "bg-rixl-surface-muted rounded-full gap-1 p-1",
      underline: "border-rixl-border gap-4 border-b",
      ghost: "gap-1",
    },
    // Many tabs in a narrow column scroll rather than wrap, so a tab row is
    // always one row and the indicator never has to jump between lines.
    scrollable: {
      true: "overflow-x-auto overflow-y-hidden scroll-px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      false: "",
    },
  },
  defaultVariants: {variant: "segmented", scrollable: true},
});

export type TabsListProps = TabsPrimitive.List.Props & {
  /** Let the row scroll instead of wrapping when the tabs overflow. */
  scrollable?: boolean;
};

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList(
  {className, children, scrollable = true, ...props},
  forwardedRef
) {
  const {variant, size, rim} = useContext(TabsStyleContext);
  const {ref: listRef, isOverflowing, canScrollStart, canScrollEnd} = useOverflowDetect(scrollable);
  const dragHandlers = useHorizontalDragScroll(listRef, isOverflowing);
  const mergedRef = useMemo(() => mergeTabsListRefs(listRef, forwardedRef), [listRef, forwardedRef]);

  return (
    // The wrapper fills the row and the list stays w-fit, so a consumer `w-full` on TabsList can stretch it. The
    // overflow controls show only while the list overflows, and then it already spans the wrapper.
    <div data-slot="tabs-list-wrapper" className="relative flex min-w-0 max-w-full items-center">
      <TabsPrimitive.List
        ref={mergedRef}
        data-slot="tabs-list"
        data-rim={rim}
        data-overflowing={isOverflowing ? "" : undefined}
        data-overflow-start={canScrollStart ? "" : undefined}
        data-overflow-end={canScrollEnd ? "" : undefined}

        className={cn(listVariants({variant, scrollable}), isOverflowing && "cursor-grab active:cursor-grabbing", className)}
        {...mergeProps(dragHandlers, props)}
      >
        {children}
        <TabsIndicator />
      </TabsPrimitive.List>
      {scrollable ? (
        <>
          <TabsOverflowControl
            side="start"
            visible={canScrollStart}
            variant={variant}
            size={size}
            onClick={() => scrollTabsByPage(listRef.current, "start")}
          />
          <TabsOverflowControl
            side="end"
            visible={canScrollEnd}
            variant={variant}
            size={size}
            onClick={() => scrollTabsByPage(listRef.current, "end")}
          />
        </>
      ) : null}
    </div>
  );
});
TabsList.displayName = "TabsList";
