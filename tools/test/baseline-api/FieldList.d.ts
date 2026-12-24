// exports: FieldList, type FieldListProps, type FieldListRow, type FieldListRowErrors
interface FieldListLabels {
    fieldListLimit: (max: string) => string;
}
interface FieldListRow<T> {
    index: number;
    label: string;
    name: (field?: string) => string | undefined;
    update: (next: ((row: T) => T) | T) => void;
    error: React.ReactNode;
    errorFor: (field: string) => React.ReactNode;
}
type FieldListRowErrors = Readonly<Record<string, React.ReactNode>>;
interface FieldListProps<T> extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "children" | "defaultValue" | "onChange"> {
    label: React.ReactNode;
    hint?: React.ReactNode | undefined;
    itemLabel: (index: number) => string;
    value?: readonly T[] | undefined;
    defaultValue?: readonly T[] | undefined;
    onValueChange?: ((rows: T[]) => void) | undefined;
    newItem: () => T;
    children: (row: T, state: FieldListRow<T>) => React.ReactNode;
    addLabel: string;
    min?: number | undefined;
    max?: number | undefined;
    name?: string | undefined;
    error?: React.ReactNode | undefined;
    errors?: readonly (FieldListRowErrors | React.ReactNode)[] | undefined;
    reorderable?: boolean | undefined;
    disabled?: boolean | undefined;
}
declare const FieldList: <T>(props: FieldListProps<T> & {
    ref?: React.Ref<HTMLFieldSetElement> | undefined;
}) => React.ReactElement;
