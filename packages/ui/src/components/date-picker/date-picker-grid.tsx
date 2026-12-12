import * as React from "react";
import {useDirection} from "@base-ui/react/direction-provider";
import {DayPicker, getDefaultClassNames} from "react-day-picker";
import {cn} from "../../lib/cn";
import {datePickerSurface} from "./date-picker-surface-class-names";
import {captionClassNames} from "./date-picker-caption-class-names";
import {gridClassNames} from "./date-picker-grid-class-names";
import {animationClassNames} from "./date-picker-animation-class-names";
import {datePickerComponents} from "./date-picker-components";
import {datePickerLabels} from "./date-picker-labels";
import {DatePickerRootContext} from "./date-picker-root-context";

type DatePickerGridProps = React.ComponentProps<typeof DayPicker>;
const DatePickerGrid = React.forwardRef<HTMLDivElement, DatePickerGridProps>(
  (
    {
      className,
      classNames,
      numberOfMonths = 1,
      showOutsideDays = numberOfMonths === 1,
      captionLayout = "label",
      labels,
      components,
      styles,
      ...props
    },
    ref
  ) => {
    const defaultClassNames = getDefaultClassNames();
    const direction = useDirection();
    const monthCount: React.CSSProperties & {"--month-count": number} = {"--month-count": numberOfMonths};

    return (
      <DatePickerRootContext.Provider value={ref}>
        <DayPicker
          numberOfMonths={numberOfMonths}
          showOutsideDays={showOutsideDays}
          animate
          dir={direction === "rtl" ? direction : undefined}
          className={cn(
            "group/calendar [--cell-size:--spacing(9)] [--month-width:calc(var(--cell-size)*7)] data-week-numbers:[--month-width:calc(var(--cell-size)*8)]",
            datePickerSurface,
            className
          )}
          captionLayout={captionLayout}
          labels={{...datePickerLabels, ...labels}}
          styles={{...styles, months: {...monthCount, ...styles?.months}}}
          classNames={{
            ...captionClassNames(defaultClassNames, captionLayout),
            ...gridClassNames(defaultClassNames),
            ...animationClassNames(),
            ...classNames,
          }}
          components={{
            ...datePickerComponents,
            ...components,
          }}
          {...props}
        />
      </DatePickerRootContext.Provider>
    );
  }
);
DatePickerGrid.displayName = "DatePickerGrid";
export {DatePickerGrid};
