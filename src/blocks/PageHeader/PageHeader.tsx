'use client';
import * as React from 'react';
import { Breadcrumb, BreadcrumbItem } from '../../components/Breadcrumb/Breadcrumb';
import { Heading } from '../../components/Heading/Heading';
import { Button } from '../../components/Button/Button';
import { IconButton } from '../../components/IconButton/IconButton';
import { Menu, MenuItem } from '../../components/Menu/Menu';
import { TabNav, TabNavLink } from '../../components/TabNav/TabNav';

/* Page header (BL1): the top of a page inside an app, built from the components only, for an app to copy.
   What it carries (WCAG 2.2):
   - 2.4.8 and 2.4.4: a Breadcrumb says where the page sits; its last item is the page itself (aria-current="page").
   - 1.3.1 and 2.4.6: the title is the page's one h1; the description is plain text under it, not a heading.
   - 2.4.3: actions come after the title in the reading and Tab order, the primary one first.
   - 1.4.10 reflow: on a phone the secondary actions move into a "More actions" Menu, so nothing is cut off or
     scrolls sideways at 320px; the primary action stays a button you can see.
   - 2.4.1 and 4.1.2: the section links are a TabNav, a nav landmark with its own name, and the current one says so
     (aria-current="page"), not by color alone: it has the tab line under it. */

export interface PageHeaderAction {
  /** What the button says. */
  label: string;
  /** What it does. */
  onSelect?: () => void;
  /** Or where it goes. */
  href?: string;
  /** An icon before the label: an icon name or any element. */
  icon?: React.ComponentProps<typeof Button>['startIcon'];
  /** As the primary action: 'secondary' when the page's own main button is further down, so the two don't compete. Default: 'primary'. */
  variant?: 'primary' | 'secondary';
  /** Can't be used now (nothing to do): the button, or the menu item on a phone, says so. */
  disabled?: boolean;
  /** Why it's off, with disabled: the button stays reachable by keyboard and says this (a menu item on a phone stays off). */
  disabledReason?: string;
}
export interface PageHeaderSection {
  label: string;
  href: string;
  /** The section this page is. */
  current?: boolean;
}
export interface PageHeaderProps {
  /** The way here, from the top: each with an href, except the page itself last. */
  breadcrumb?: { label: string; href?: string }[];
  /** The page's name: its h1. */
  title: string;
  /** A sentence on what the page is for. */
  description?: React.ReactNode;
  /** The one main action, always shown. */
  primary?: PageHeaderAction;
  /** Other actions: buttons beside the primary one, or a "More actions" menu on a phone. */
  secondary?: PageHeaderAction[];
  /** Links to the page's sections (Overview, Activity, Settings), as a named nav under the title. */
  sections?: PageHeaderSection[];
  /** The sections nav's name, for a screen reader's landmark list. Default: "Sections". */
  sectionsLabel?: string;
  /** The phone menu's name, in the page's language. Default: "More actions". */
  moreLabel?: string | undefined;
  /** A ref to the h1. With it, the h1 can take focus from a script (tabIndex -1), for a page that moves focus to its
      title after an action takes away the button that had it. */
  headingRef?: React.Ref<HTMLHeadingElement> | undefined;
}

// A link with onSelect calls it too, as its menu item does on a phone. Keys by place: two actions can share a label.
const button = (a: PageHeaderAction, variant: 'primary' | 'secondary', i = 0) =>
  a.href && !a.disabled ? <Button key={i} href={a.href} variant={variant} startIcon={a.icon} onClick={a.onSelect}>{a.label}</Button>
    : <Button key={i} variant={variant} startIcon={a.icon} disabled={a.disabled} disabledReason={a.disabled ? a.disabledReason : undefined} onClick={a.onSelect}>{a.label}</Button>;

/** The top of a page: where it is, what it's called, what it's for, and what you can do there. */
export function PageHeader({ breadcrumb, title, description, primary, secondary = [], sections, sectionsLabel = 'Sections', moreLabel = 'More actions', headingRef }: PageHeaderProps) {
  return (
    // With sections, the tab row's own line is the header's bottom edge, so the two don't draw one line twice.
    <div className={sections?.length ? 'flex flex-col gap-4' : 'flex flex-col gap-4 border-b border-separator pb-4'}>
      {breadcrumb?.length ? (
        <Breadcrumb>
          {breadcrumb.map((b, i) => <BreadcrumbItem key={i} href={i < breadcrumb.length - 1 ? b.href : undefined}>{b.label}</BreadcrumbItem>)}
        </Breadcrumb>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          {headingRef ? <Heading level={1} ref={headingRef} tabIndex={-1} className="outline-none">{title}</Heading> : <Heading level={1}>{title}</Heading>}
          {description != null ? <p className="m-0 max-w-prose text-fg-secondary">{description}</p> : null}
        </div>
        {primary || secondary.length ? (
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
            {primary ? button(primary, primary.variant ?? 'primary') : null}
            {secondary.length ? (
              <>
                <div className="hidden min-w-0 max-w-full flex-wrap gap-2 sm:flex">{secondary.map((a, i) => button(a, 'secondary', i))}</div>
                <div className="sm:hidden">
                  <Menu placement="bottom-end" trigger={<IconButton variant="secondary" icon="more_horiz" label={moreLabel} hideTitle />}>
                    {secondary.map((a, i) => <MenuItem key={i} href={a.disabled ? undefined : a.href} icon={a.icon} disabled={a.disabled} onSelect={a.onSelect}>{a.label}</MenuItem>)}
                  </Menu>
                </div>
              </>
            ) : null}
          </div>
        ) : null}
      </div>
      {sections?.length ? (
        <TabNav aria-label={sectionsLabel}>
          {sections.map((s) => <TabNavLink key={s.href} href={s.href} current={s.current}>{s.label}</TabNavLink>)}
        </TabNav>
      ) : null}
    </div>
  );
}
