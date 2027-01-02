// exports: BarList, type BarListItem, type BarListProps
interface BarListItem {
    label: string;
    value: number;
    icon?: IconSource | undefined;
    href?: string | undefined;
    id?: string | undefined;
}
interface BarListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
    items: ReadonlyArray<BarListItem>;
    label: string;
    valueLabel: string;
    formatValue?: ((value: number) => string) | undefined;
    max?: number | undefined;
}
declare const BarList: React.FC<BarListProps & React.RefAttributes<HTMLDivElement>>;
