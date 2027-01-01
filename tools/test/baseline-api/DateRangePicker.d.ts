// exports: type DateRange, type DateRangeInput, DateRangePicker, type DateRangePickerProps, type DateRangePreset
interface DateRangePickerLabels {
    chooseDates: string;
    startDate: string;
    endDate: string;
    chooseStartDate: string;
    chooseEndDate: string;
    yesterday: string;
    last7Days: string;
    last30Days: string;
    thisMonth: string;
    lastMonth: string;
}
interface DateRange {
    start: Date | null;
    end: Date | null;
}
interface DateRangeInput {
    start: Date | null | string;
    end: Date | null | string;
}
interface DateRangePreset {
    label: string;
    value: (() => DateRangeInput) | DateRangeInput;
}
interface DateRangePickerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "defaultValue" | "onChange"> {
    value?: DateRangeInput | undefined;
    defaultValue?: DateRangeInput | undefined;
    onValueChange?: ((value: DateRange, details: {
        iso: {
            start: null | string;
            end: null | string;
        };
    }) => void) | undefined;
    onInvalidInput?: ((text: string, reason: "unavailable" | "unreadable") => void) | undefined;
    min?: Date | string | undefined;
    max?: Date | string | undefined;
    isDateDisabled?: ((date: Date) => boolean) | undefined;
    locale?: string | undefined;
    calendar?: CalendarSystem | undefined;
    weekStartsOn?: number | undefined;
    weekNumbers?: boolean | undefined;
    size?: "lg" | "md" | "sm" | undefined;
    invalid?: boolean | undefined;
    disabled?: boolean | undefined;
    readOnly?: boolean | undefined;
    required?: boolean | undefined;
    id?: string | undefined;
    startLabel?: string | undefined;
    endLabel?: string | undefined;
    startName?: string | undefined;
    endName?: string | undefined;
    form?: string | undefined;
    clearable?: boolean | undefined;
    buttonLabel?: string | undefined;
    months?: 1 | 2 | undefined;
    presets?: boolean | DateRangePreset[] | undefined;
    open?: boolean | undefined;
    defaultOpen?: boolean | undefined;
    onOpenChange?: ((open: boolean, details: OpenChangeDetails) => void) | undefined;
}
declare const DateRangePicker: React.FC<DateRangePickerProps & React.RefAttributes<HTMLSpanElement>>;
