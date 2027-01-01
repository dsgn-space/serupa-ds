// exports: Select, type SelectOption, type SelectOptionGroup, type SelectProps
type SelectOption = {
    value: number | string;
    label?: React.ReactNode;
    disabled?: boolean;
} | number | string;
interface SelectOptionGroup {
    label: string;
    options: SelectOption[];
    disabled?: boolean;
}
interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "multiple" | "size"> {
    size?: "lg" | "md" | "sm" | undefined;
    invalid?: boolean | undefined;
    startIcon?: IconSource | undefined;
    placeholder?: string | undefined;
    clearable?: boolean | undefined;
    options?: Array<SelectOption | SelectOptionGroup> | undefined;
    readOnly?: boolean | undefined;
}
declare const Select: React.FC<SelectProps & React.RefAttributes<HTMLSelectElement>>;
