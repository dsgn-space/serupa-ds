'use client';
import * as React from 'react';
import { cn, oneOf, omit } from '../../internal/cn';
import { config } from '../../internal/config';
import { named } from '../../internal/component';
import type { IconSource } from '../Icon/Icon';
import { asIcon } from '../Icon/asIcon';
import type { TabsVariant } from '../Tabs/Tabs';
import { useTabRow } from '../Tabs/tabRow';

export interface TabNavProps extends React.HTMLAttributes<HTMLElement> {
  /** 'line' (default): a line under the current page's tab. 'pill': its tab filled in primary. As on Tabs. */
  variant?: TabsVariant | undefined;
  /** 'sm' (32px tabs), 'md' (36px, default) or 'lg' (44px with 16px text, the touch-target size). As on Tabs. */
  size?: 'sm' | 'md' | 'lg' | undefined;
}

// Which link is current, found in the children while rendering, so the row scrolls it into view when it changes:
// its place among the links and where it goes (href, or a router link's to). Links inside a component of your own
// aren't seen: the row still shows the current one as it mounts.
function currentHref(children: React.ReactNode): string | null {
  let n = 0;
  const find = (kids: React.ReactNode): string | null => {
    let found: string | null = null;
    React.Children.forEach(kids, (c) => {
      if (found != null || !React.isValidElement(c)) return;
      const p = c.props as { current?: boolean; href?: unknown; to?: unknown; children?: React.ReactNode };
      if (c.type === TabNavLink) { if (p.current) found = n + ':' + (typeof (p.href ?? p.to) === 'string' ? (p.href ?? p.to) as string : ''); n++; return; }
      found = find(p.children);
    });
    return found;
  };
  return find(children);
}

function TabNavRender({ ref, ...props }: TabNavProps & React.RefAttributes<HTMLElement>) {
  const rest = omit(props, { variant: 1, size: 1, className: 1, children: 1 });
  const variant = oneOf(['line', 'pill'] as const, props.variant, 'line');
  const size = oneOf(['sm', 'md', 'lg'] as const, props.size, 'md');
  const [list, fade] = useTabRow<HTMLUListElement>('.srp-tabs__tab', '.srp-tabs__tab[aria-current="page"]', false, currentHref(props.children));
  return (
    <nav {...rest} ref={ref} className={cn('srp-tabs', 'srp-tabs--' + variant, size !== 'md' && 'srp-tabs--' + size, 'srp-tab-nav', props.className)} data-component="tab-nav" data-variant={variant}>
      <ul role="list" ref={list} className="srp-tabs__list srp-tab-nav__list" data-fade-before={fade.before ? '' : undefined} data-fade-after={fade.after ? '' : undefined}>
        {props.children}
      </ul>
    </nav>
  );
}

/* TabNav: moves between the sub-pages of one thing (Overview, Activity, Settings), each at its own URL. It looks like
   Tabs, from Tabs' classes and tokens, but it's a nav of links: aria-current="page" marks where you are, Tab moves
   between them, and Enter follows one, as on any link. No tablist roles or arrow keys: those promise panels on this
   page. When the links don't fit, the row scrolls with the edge fading, as Tabs' does, and the current one is shown. */
/** Moves between the sub-pages of one thing, each at its own URL: a nav of links that looks like Tabs.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const TabNav = /* @__PURE__ */ named('TabNav', TabNavRender);

/** TabNavLink's own props, beside those of the element it renders. */
export interface TabNavLinkOwnProps {
  /** This link is the page you're on: aria-current="page", drawn as the selected tab. Give it to one link. */
  current?: boolean | undefined;
  /** An icon before the label: an icon name or any element. */
  icon?: IconSource | undefined;
}

/** TabNavLink's props: its own, `as`, and the props of the element `as` names (an <a>'s by default). */
export type TabNavLinkProps<C extends React.ElementType = 'a'> = TabNavLinkOwnProps & {
  /** What renders the link: your router's link component. Default: the link set with configure({ link }), else 'a'. */
  as?: C | undefined;
} & Omit<React.ComponentPropsWithoutRef<C>, keyof TabNavLinkOwnProps | 'as'>;

function TabNavLinkBaseRender({ ref, ...props }: TabNavLinkProps & React.RefAttributes<HTMLAnchorElement>) {
  const rest = omit(props, { current: 1, icon: 1, as: 1, className: 1, children: 1 });
  const attrs = {
    ...rest,
    ref,
    'aria-current': props.current ? 'page' : undefined,
    'data-state': props.current ? 'active' : 'inactive',
    className: cn('srp-tabs__tab', props.className),
  };
  return (
    <li className="srp-tab-nav__item">
      {React.createElement(props.as || config.link, attrs,
        props.icon != null ? <span className="srp-tabs__icon" aria-hidden="true">{asIcon(props.icon)}</span> : null,
        <span className="srp-tabs__label">{props.children}</span>)}
    </li>
  );
}

/* One link in a TabNav, in a list item. className and every other prop go to the link. */
const TabNavLinkBase = /* @__PURE__ */ named('TabNavLink', TabNavLinkBaseRender);

/** One link in a TabNav. current marks the page you're on. `as` renders your router's link, typed with its props. */
export const TabNavLink = TabNavLinkBase as {
  <C extends React.ElementType = 'a'>(props: TabNavLinkProps<C> & React.RefAttributes<React.ComponentRef<C>>): React.ReactElement | null;
  displayName?: string | undefined;
};
