// exports: List, ListItem, type ListItemOwnProps, type ListItemProps, ListLoadingItems, type ListLoadingItemsProps, type ListProps, ListSection, type ListSectionProps, ListSelectAll, type ListSelectAllProps, ListVirtualItems, type ListVirtualItemsProps
interface ListLabels {
    listSelectAll: string;
}
interface ListProps extends React.HTMLAttributes<HTMLUListElement> {
    children?: React.ReactNode | undefined;
    variant?: "card" | "plain" | undefined;
    divided?: "inset" | boolean | undefined;
    as?: "ol" | "ul" | undefined;
    loading?: boolean | undefined;
    selectionMode?: "multiple" | "none" | "single" | undefined;
    selected?: readonly string[] | undefined;
    defaultSelected?: readonly string[] | undefined;
    onSelectedChange?: ((values: string[]) => void) | undefined;
    values?: readonly string[] | undefined;
}
interface ListItemOwnProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "onClick" | "title"> {
    title: React.ReactNode;
    description?: React.ReactNode | undefined;
    leading?: IconSource | undefined;
    trailing?: React.ReactNode | undefined;
    detail?: React.ReactNode | undefined;
    indicator?: "choose" | "external" | "next" | undefined;
    href?: string | undefined;
    onClick?: ((event: React.MouseEvent<HTMLElement>) => void) | undefined;
    selected?: boolean | undefined;
    disabled?: boolean | undefined;
    value?: string | undefined;
}
type ListItemProps<C extends React.ElementType = "a"> = ListItemOwnProps & {
    as?: C | undefined;
    linkProps?: (Partial<React.ComponentPropsWithoutRef<C>> & {
        [data: `data-${string}`]: boolean | number | string | undefined;
    }) | undefined;
};
declare const List: React.FC<ListProps & React.RefAttributes<HTMLUListElement>>;
declare const ListItem: {
    <C extends React.ElementType = "a">(props: ListItemProps<C> & React.RefAttributes<HTMLLIElement>): null | React.ReactElement;
    displayName?: string | undefined;
};
interface ListSectionProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "title" | "value"> {
    title: React.ReactNode;
    detail?: React.ReactNode | undefined;
    headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
    children?: React.ReactNode | undefined;
}
declare const ListSection: React.FC<ListSectionProps & React.RefAttributes<HTMLLIElement>>;
interface ListLoadingItemsProps {
    rows?: number | undefined;
    showDescription?: boolean | undefined;
    leading?: "icon" | "lg" | "md" | "sm" | "xl" | "xs" | undefined;
    label?: string | undefined;
}
interface ListSelectAllProps extends Omit<CheckboxProps, "checked" | "defaultChecked" | "description" | "icon" | "indeterminate" | "invalid" | "labelPlacement" | "name" | "onChange" | "onCheckedChange" | "selectAll" | "value" | "variant"> {
    values: readonly string[];
    selected: readonly string[];
    onSelectedChange: (values: string[]) => void;
    children?: React.ReactNode;
}
declare const ListSelectAll: React.FC<ListSelectAllProps & React.RefAttributes<HTMLInputElement>>;
declare function ListLoadingItems(props: ListLoadingItemsProps): React.ReactElement;
interface ListVirtualItemsProps {
    count: number;
    renderItem: (index: number) => React.ReactElement;
    itemKey?: ((index: number) => React.Key) | undefined;
    estimatedItemHeight?: number | undefined;
    overscan?: number | undefined;
}
declare function ListVirtualItems(props: ListVirtualItemsProps): React.ReactElement;
