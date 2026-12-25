'use client';
import * as React from 'react';
import { cn, oneOf, omit } from '../../internal/cn';
import { config } from '../../internal/config';
import { Icon, type IconSource } from '../Icon/Icon';
import { asIcon } from '../Icon/asIcon';
import { named } from '../../internal/component';
import { flattenChildren } from '../../internal/children';
import { useSettings } from '../../internal/provider';
import { warnOnce } from '../../internal/warn';
import { Menu, MenuItem, type MenuItemProps } from '../Menu/Menu';
import * as icons from '../../material/builtin';
import { en as words } from './labels';

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  /** BreadcrumbItems, from the top level down to the current page (the last one). */
  children?: React.ReactNode | undefined;
  /** 'chevron' (default) or 'slash' between items. */
  separator?: 'chevron' | 'slash' | undefined;
  /** Shows at most this many items: the first, a "…" button that shows the rest, and the last ones. Default: no limit. */
  maxItems?: number | undefined;
  /** What the "…" button does. 'inline' (default): shows the hidden items in the trail. 'menu': opens a Menu of
      them, so a long trail stays on one line on a phone. */
  collapse?: 'inline' | 'menu' | undefined;
  /** The nav's accessible name. Default: "Breadcrumb". */
  'aria-label'?: string | undefined;
  /** The "…" button's accessible name. Default: "Show all pages", or "More pages" with collapse="menu". */
  expandLabel?: string | undefined;
}

/** BreadcrumbItem's own props, beside those of the element it renders. */
export interface BreadcrumbItemOwnProps {
  /** Where it goes. The last item is the current page: it's text, not a link, whatever href says. */
  href?: string | undefined;
  /** An icon before the label: a Material Symbols or custom name, or an element. */
  icon?: IconSource | undefined;
  /** Set by Breadcrumb on the last item. */
  current?: boolean | undefined;
}

/** BreadcrumbItem's props: its own, `as`, and the props of the element `as` names (an <a>'s by default), so
 *  <BreadcrumbItem as={RouterLink} to="/projects"> takes RouterLink's `to`. */
export type BreadcrumbItemProps<C extends React.ElementType = 'a'> = BreadcrumbItemOwnProps & {
  /** What renders the link: your router's link component. Default: the link set with configure({ link }), else 'a'. */
  as?: C | undefined;
} & Omit<React.ComponentPropsWithoutRef<C>, keyof BreadcrumbItemOwnProps | 'as'>;

function BreadcrumbItemBaseRender({ ref, ...props }: BreadcrumbItemProps & React.RefAttributes<HTMLAnchorElement>) {
  const rest = omit(props, { icon: 1, as: 1, current: 1, className: 1, children: 1 });
  // An icon with no text and no aria-label is a link (or page) a screen reader can only call "link".
  const named = (props.children != null && props.children !== false && props.children !== '') || !!props['aria-label'] || !!props['aria-labelledby'] || !!props.title;
  React.useEffect(function () {
    if (process.env.NODE_ENV !== 'production' && !named) warnOnce('no-name', 'BreadcrumbItem has no accessible name, so a screen reader announces only its role. Give it text, or an aria-label.', 'name:BreadcrumbItem');
  }, [named]);
  const content = <>{props.icon ? <span className="srp-breadcrumb__icon">{asIcon(props.icon)}</span> : null}{props.children}</>;
  if (props.current) {
    delete rest.href;
    return <span {...rest} ref={ref} aria-current="page" data-current="" className={cn('srp-breadcrumb__item srp-breadcrumb__item--current', props.className)}>{content}</span>;
  }
  const Tag = props.as || config.link;
  return <Tag {...rest} ref={ref} className={cn('srp-breadcrumb__item srp-breadcrumb__link', props.className)}>{content}</Tag>;
}

/* BreadcrumbItem: one page in the trail, a link (or, as the current page, text with aria-current="page"). */
/** One page in a Breadcrumb: a link, or the current page when it's the last. */
const BreadcrumbItemBase = /* @__PURE__ */ named('BreadcrumbItem', BreadcrumbItemBaseRender);

/** One page in a Breadcrumb: a link, or the current page when it's the last. `as` renders your router's link, typed with its props. */
export const BreadcrumbItem = BreadcrumbItemBase as {
  <C extends React.ElementType = 'a'>(props: BreadcrumbItemProps<C> & React.RefAttributes<React.ComponentRef<C>>): React.ReactElement | null;
  displayName?: string | undefined;
};

function BreadcrumbRender({ ref, ...props }: BreadcrumbProps & React.RefAttributes<HTMLElement>) {
  const sds = useSettings(words);
  const rest = omit(props, { separator: 1, maxItems: 1, collapse: 1, expandLabel: 1, className: 1, children: 1 });
  const asMenu = props.collapse === 'menu';
  const separator = oneOf(['chevron', 'slash'] as const, props.separator, 'chevron');
  const [expanded, setExpanded] = React.useState(false);
  const firstHidden = React.useRef<HTMLLIElement>(null);
  const focusAfter = React.useRef(false);
  const items = flattenChildren(props.children).filter(React.isValidElement) as React.ReactElement<BreadcrumbItemProps>[];
  const max = typeof props.maxItems === 'number' && props.maxItems >= 2 ? Math.floor(props.maxItems) : 0;
  // Another page's trail (a router keeps the layout, and Breadcrumb, mounted) starts collapsed again: the "…" shown
  // on one page didn't stay open for every page after it (L8E102).
  const trail = items.map((el) => String(el.key) + el.props.href).join(' ');
  const [was, setWas] = React.useState(trail);
  if (was !== trail) { setWas(trail); setExpanded(false); }
  const collapse = !expanded && max > 0 && items.length > max;
  // collapsed: the first item, "…", then the last max - 1
  const shown = items.map((el, i) => ({ el, i })).filter(({ i }) => !collapse || i === 0 || i >= items.length - (max - 1));
  React.useEffect(() => {
    if (expanded && focusAfter.current && firstHidden.current) {
      focusAfter.current = false;
      const a = firstHidden.current.querySelector<HTMLElement>('a, [tabindex], button');
      if (a) a.focus();
    }
  }, [expanded]);
  const sep = <span className="srp-breadcrumb__separator" aria-hidden="true">{separator === 'slash' ? '/' : <Icon icon={icons.ChevronRight} />}</span>;
  const out: React.ReactNode[] = [];
  shown.forEach(({ el, i }, n) => {
    if (collapse && n === 1) {
      const label = props.expandLabel || (asMenu ? sds.labels.morePages : sds.labels.showHiddenPages);
      const more = <button type="button" className="srp-breadcrumb__item srp-breadcrumb__more" aria-label={label}
        onClick={asMenu ? undefined : () => { focusAfter.current = true; setExpanded(true); }}>…</button>;
      out.push(<li key="more" className="srp-breadcrumb__li">{sep}
        {asMenu ? <Menu trigger={more} aria-label={label}>
          {items.slice(1, items.length - (max - 1)).map((h, k) => {
            // A hidden page keeps its own props in the menu: a router link's to, target, data-*, onClick (L8E64). Its
            // trail styling (className, style) and current stay behind.
            const { current: _c, className: _n, style: _s, children, ...own } = h.props as BreadcrumbItemProps & { style?: React.CSSProperties; children?: React.ReactNode };
            return <MenuItem key={h.key != null ? h.key : k} {...(own as MenuItemProps)}>{children}</MenuItem>;
          })}
        </Menu> : more}
      </li>);
    }
    const last = i === items.length - 1;
    out.push(<li key={el.key != null ? el.key : i} className="srp-breadcrumb__li" ref={expanded && max > 0 && i === 1 ? firstHidden : undefined}>
      {n > 0 ? sep : null}{React.cloneElement(el, { current: last || el.props.current })}
    </li>);
  });
  if (!items.length) return null;   // no pages: no empty nav landmark
  return (
    <nav aria-label={sds.labels.breadcrumb} {...rest} ref={ref} data-component="breadcrumb" className={cn('srp-breadcrumb', props.className)}>
      <ol role="list" className="srp-breadcrumb__list">{out}</ol>
    </nav>
  );
}

/* Breadcrumb: a nav with an ordered list of pages from the top level to the current one, a chevron (or slash)
   between them. Each separator sits inside the item after it, hidden from screen readers, so the list has one
   <li> per page and is read as "list, 4 items". maxItems collapses the middle into a "…" button that shows them
   again, or with collapse="menu" opens a Menu of them. className and every other prop go to the <nav>. */
/** Where the current page sits: links to the pages above it, separated by chevrons. maxItems collapses the middle. */
export const Breadcrumb = /* @__PURE__ */ named('Breadcrumb', BreadcrumbRender);
