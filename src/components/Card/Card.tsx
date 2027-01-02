'use client';
import * as React from 'react';
import { ariaName } from '../../internal/ariaOn';
import { cn, domId, oneOf, omit } from '../../internal/cn';
import { config } from '../../internal/config';
import { flattenChildren } from '../../internal/children';
import { named } from '../../internal/component';

export type CardVariant = 'outline' | 'elevated' | 'filled';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  /** 'outline' (default): surface, a border and a hairline shadow. 'elevated': a raised shadow, for content that floats over the page. 'filled': surface-muted and flat, for panels inside another surface. */
  variant?: CardVariant | undefined;
  /** Inner padding: 'none' (for full-bleed media; pad the parts yourself), 'sm' 12px, 'md' 20px (default) or 'lg' 24px. */
  padding?: CardPadding | undefined;
  /** The element: 'div' (default), 'section', 'article' or 'li'. */
  as?: 'div' | 'section' | 'article' | 'li' | undefined;
  /** Makes the whole card clickable, with a hover border and a focus ring. The link (the component set with
      configure({ link }), <a> by default) goes around the CardHeader's title and is named by it; its area is
      stretched over the card. Buttons and links inside still work on their own. Without a CardHeader title, the
      link is named by the card's text. */
  href?: string | undefined;
  /** The link's target. "_blank" adds rel="noopener noreferrer". */
  target?: string | undefined;
  /** The link's rel. */
  rel?: string | undefined;
}

/* Card: a surface that groups related content and actions, made of CardHeader, CardBody and CardFooter (or any
   content). variant "outline" (default), "elevated" or "filled"; padding "none", "sm", "md" (default) or "lg".
   With href the whole card is clickable through one link: around a direct CardHeader child's title, or, without
   one, an empty link over the card named by the card's text (the "stretched link" pattern, so buttons inside
   aren't nested in a link). className, ref and every other prop go to the card element; href, target, rel and
   aria-label go to the link. */
const INTERACTIVE = 'a[href], button, input, select, textarea, label, summary, [tabindex]';
const OWN = { variant: 1, padding: 1, as: 1, className: 1, href: 1, target: 1, rel: 1, children: 1 } as const;

type CardLinkProps = { href: string; target?: string; rel?: string; 'aria-label'?: string };
// The link a linked card hands its CardHeader for the title; null outside one.
const CardLinkContext = /* @__PURE__ */ React.createContext<CardLinkProps | null>(null);
const VARIANTS: readonly CardVariant[] = ['outline', 'elevated', 'filled'];
const PADDINGS: readonly CardPadding[] = ['none', 'sm', 'md', 'lg'];

// The clicks a card passes on to its link. Each bubbles back up through the card, and isn't a second click.
// module state: it holds only Event objects, which belong to one page and are let go with them, so requests never share an entry.
const FORWARDED = /* @__PURE__ */ new WeakSet<Event>();

function CardRender({ ref, ...props }: CardProps & React.RefAttributes<HTMLElement>) {
  const rest = omit(props, OWN);
  const variant = oneOf(VARIANTS, props.variant, 'outline');
  const padding = oneOf(PADDINGS, props.padding, 'md');
  const base = domId('srp-card', React.useId());
  const isLink = props.href != null;
  const cls = cn('srp-card', variant !== 'outline' && 'srp-card--' + variant, padding !== 'md' && 'srp-card--padding-' + padding, isLink && 'srp-card--link', props.className);
  const Tag = props.as === 'section' || props.as === 'article' || props.as === 'li' ? props.as : 'div';
  // A plain Card inside a link Card's content ends that card's link: its own CardHeader title stays text (L8E65).
  const inLink = React.useContext(CardLinkContext) != null;
  if (!isLink) return <Tag {...rest} ref={ref as React.Ref<HTMLDivElement & HTMLLIElement>} className={cls} data-component="card" data-variant={variant}>
    {inLink ? <CardLinkContext.Provider value={null}>{props.children}</CardLinkContext.Provider> : props.children}</Tag>;
  const link: CardLinkProps = { href: props.href!, target: props.target, rel: props.target === '_blank' && props.rel == null ? 'noopener noreferrer' : props.rel, 'aria-label': ariaName(rest['aria-label']) };
  delete rest['aria-label'];
  // A direct CardHeader with a title takes the link; otherwise the card gets an empty one, named by its own text.
  const titled = flattenChildren(props.children).some((c) => React.isValidElement(c) && c.type === CardHeader && hasContent((c.props as CardHeaderProps).title));
  const id = rest.id || base;
  const own = rest.onClick;
  const ownAux = rest.onAuxClick;
  // The text (CardBody, the header's description) sits above the link's area so it can be selected and copied. A
  // click on it still follows the link, unless it ended a selection. The card's own link, or null when the click
  // was on something interactive inside, or ended a selection.
  const target = (e: React.MouseEvent<HTMLElement>) => {
    const t = e.target as Element;
    if (e.defaultPrevented || !(t instanceof Element) || t.closest(INTERACTIVE)) return null;
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed && e.currentTarget.contains(sel.anchorNode)) return null;
    return e.currentTarget.querySelector<HTMLAnchorElement>('.srp-card__link');
  };
  // A browser treats a click it didn't make as a plain one, so a Ctrl, Cmd or Shift click, or a middle click, would
  // navigate this tab away instead of opening another: open the other tab here (ER1). Only for a web, mailto or tel
  // link: a javascript: URL (React's blocked one, or a data: URL) would just open a blank tab (GR13).
  const away = (a: HTMLAnchorElement) => { if (/^(https?|mailto|tel):$/.test(a.protocol)) window.open(a.href, '_blank', 'noopener'); };
  const onClick = (e: React.MouseEvent<HTMLElement>) => {
    if (FORWARDED.has(e.nativeEvent)) { e.stopPropagation(); return; }
    if (own) own(e);
    const a = target(e);
    if (!a) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey) away(a);
    else {
      const ev = new MouseEvent('click', { bubbles: true, cancelable: true, altKey: e.altKey });
      FORWARDED.add(ev);
      a.dispatchEvent(ev);
    }
  };
  const onAuxClick = (e: React.MouseEvent<HTMLElement>) => {
    if (ownAux) ownAux(e);
    const a = e.button === 1 ? target(e) : null;
    if (a) away(a);
  };
  return <Tag {...rest} id={id} ref={ref as React.Ref<HTMLDivElement & HTMLLIElement>} className={cls} data-component="card" data-variant={variant} onClick={onClick} onAuxClick={onAuxClick}>
    {titled ? null : React.createElement(config.link, { ...link, className: 'srp-card__link srp-card__link--cover', 'aria-labelledby': link['aria-label'] ? undefined : id, key: 'link' })}
    <CardLinkContext.Provider value={titled ? link : null} key="content">{props.children}</CardLinkContext.Provider></Tag>;
}

/** A surface that groups related content and actions: CardHeader, CardBody and CardFooter inside. With href, the whole card is a link. */
export const Card = /* @__PURE__ */ named('Card', CardRender);

const hasContent = (n: React.ReactNode) => n != null && n !== false && !(typeof n === 'string' && !n.trim());   // a title of spaces names nothing

export interface CardHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The card's title, as a heading. */
  title?: React.ReactNode | undefined;
  /** A muted line (or a few) under the title. */
  description?: React.ReactNode | undefined;
  /** Something at the end of the header: a Badge, a menu button. */
  action?: React.ReactNode | undefined;
  /** The title's heading level: 2 to 6, default 3. Pick the level that fits the page's outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
}

function CardHeaderRender({ ref, ...props }: CardHeaderProps & React.RefAttributes<HTMLDivElement>) {
  const rest = omit(props, { title: 1, description: 1, action: 1, headingLevel: 1, className: 1, children: 1 });
  const level = [2, 3, 4, 5, 6].indexOf(props.headingLevel as number) < 0 ? 3 : (props.headingLevel as number);
  const has = hasContent;
  const link = React.useContext(CardLinkContext);
  return (
    <div {...rest} ref={ref} className={cn('srp-card__header', props.className)}>
      <div className="srp-card__heading">
        {has(props.title) ? React.createElement('h' + level, { className: 'srp-card__title' }, link ? React.createElement(config.link, { ...link, className: 'srp-card__link' }, props.title) : props.title) : null}
        {has(props.description) ? <p className="srp-card__description">{props.description}</p> : null}
        {props.children}
      </div>
      {has(props.action) ? <div className="srp-card__action">{props.action}</div> : null}
    </div>
  );
}

/** The card's title, an optional description and an optional action at the end. Any children come after the description. */
export const CardHeader = /* @__PURE__ */ named('CardHeader', CardHeaderRender);

export type CardBodyProps = React.HTMLAttributes<HTMLDivElement>;

function CardBodyRender({ ref, ...props }: CardBodyProps & React.RefAttributes<HTMLDivElement>) {
  return <div {...props} ref={ref} className={cn('srp-card__body', props.className)} />;
}

/** The card's main content. */
export const CardBody = /* @__PURE__ */ named('CardBody', CardBodyRender);

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Where the actions sit: 'end' (default), 'start' or 'between' (the first at the start, the rest at the end: give them a wrapper). */
  justify?: 'start' | 'end' | 'between' | undefined;
  /** Sets the footer on its own band across the bottom of the card, a step grayer behind a line: for a settings card's Save. Put a short note first with justify="between". Default: false. */
  band?: boolean | undefined;
}

function CardFooterRender({ ref, ...props }: CardFooterProps & React.RefAttributes<HTMLDivElement>) {
  const rest = omit(props, { justify: 1, band: 1, className: 1 });
  const j = oneOf(['start', 'end', 'between'] as const, props.justify, 'end');
  return <div {...rest} ref={ref} className={cn('srp-card__footer', j !== 'end' && 'srp-card__footer--' + j, props.band && 'srp-card__footer--band', props.className)} />;
}

/** The card's actions, in a wrapping row at the end. */
export const CardFooter = /* @__PURE__ */ named('CardFooter', CardFooterRender);
