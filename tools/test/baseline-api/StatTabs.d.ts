// exports: StatTabs, type StatTabsItem, type StatTabsProps
interface StatTabsItem {
    value: string;
    label: string;
    stat: React.ReactNode;
    change?: StatTileChange | undefined;
    disabled?: boolean | undefined;
}
interface StatTabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "defaultValue" | "onChange"> {
    items: ReadonlyArray<StatTabsItem>;
    value?: string | undefined;
    defaultValue?: string | undefined;
    onValueChange?: ((value: string) => void) | undefined;
    children?: ((value: string) => React.ReactNode) | React.ReactNode;
}
declare const StatTabs: React.FC<StatTabsProps & React.RefAttributes<HTMLDivElement>>;
