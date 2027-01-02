'use client';
import * as React from 'react';
import { Person, ShoppingCart } from '../../material/icons';
import { Avatar } from '../../components/Avatar/Avatar';
import { Badge } from '../../components/Badge/Badge';
import type { ContainerSize } from '../../components/Container/Container';
import { IconButton } from '../../components/IconButton/IconButton';
import { Navbar, NavbarLink } from '../../components/Navbar/Navbar';
import { ANA } from './siteHeaderPictures';
import { SearchInput } from '../../components/SearchInput/SearchInput';
import { Brand } from '../AppHeader/AppHeader';

/* Site header: the bar at the top of a shop or a public site: the product, its main pages, and what people reach for
   from anywhere: search, their account and their cart. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1: a banner, with the pages in one navigation landmark and the current one marked (aria-current).
   - 4.1.2: an icon alone has its words: "Search", "Account", and the cart says how many it holds ("Cart, 2 items").
   - 1.4.1: the cart's count is a number, not only a dot.
   - 1.4.10: on a phone the pages fold into a menu, and search, account and cart stay in the bar; search is a field where there's room and a button on a phone.
   - 3.2.3: the same pages in the same order, whatever page people are on. */

export interface SiteLink { label: string; href: string }

export interface SiteHeaderProps {
  /** The product's name, the link home. Default: "Acme". */
  product?: string | undefined;
  /** Its mark, as AppHeader's. */
  mark?: React.ReactNode;
  /** The main pages. Default: a demo shop's. */
  links?: readonly SiteLink[] | undefined;
  /** The label of the page people are on, or of the one it sits under. */
  current?: string | undefined;
  /** Shows search. Default: true. */
  search?: boolean | undefined;
  /** The name of the search field and button. Default: "Search". */
  searchLabel?: string | undefined;
  /** How many things are in the cart; left out, there is no cart. */
  cart?: number | undefined;
  /** Who is signed in, for the way to their account: a name, and a photo. null is nobody yet: a plain account icon; false, no account at all. Default: a demo person. */
  person?: { name: string; src?: string | undefined } | null | false | undefined;
  /** After those: a button to sign in or to start. */
  children?: React.ReactNode;
  /** The widest the bar's content gets, to match the page's. Default: "lg". */
  size?: ContainerSize | undefined;
}

const PERSON = { name: 'Ana Lima', src: ANA };
const SHOP: SiteLink[] = [{ label: 'New in', href: '#new' }, { label: 'Clothes', href: '#clothes' }, { label: 'Home', href: '#homeware' }, { label: 'Gift cards', href: '#gift-cards' }];

/** The bar at the top of a shop or a public site: the product, its pages, and search, account and cart. */
export function SiteHeader({ product = 'Acme', mark, links = SHOP, current, search = true, searchLabel = 'Search', cart, person = PERSON, children, size = 'lg' }: SiteHeaderProps) {
  const many = cart === 0 ? 'Cart, empty' : `Cart, ${cart} ${cart === 1 ? 'item' : 'items'}`;
  const account = person ? `Your account, ${person.name}` : '';
  return (
    <Navbar size={size}
      brand={<a href="#top" className="flex min-w-0 text-base font-semibold text-fg no-underline"><Brand product={product} mark={mark} /></a>}
      actions={(
        <>
          {search ? <>
            <SearchInput aria-label={searchLabel} placeholder={searchLabel} className="hidden w-56 lg:flex" />
            <span className="flex lg:hidden"><IconButton icon="search" label={searchLabel} variant="ghost" /></span>
          </> : null}
          {person ? (
            <a href="#account" className="flex items-center rounded-full p-1"><Avatar size="sm" name={person.name} src={person.src} alt={account} /></a>
          ) : person === false ? null : <IconButton href="#account" icon={Person} label="Account" variant="ghost" />}
          {cart == null ? null : (
            <span className="relative flex">
              <IconButton href="#cart" icon={ShoppingCart} label={many} variant="ghost" size="lg" />
              {/* The count sits on the icon's corner; the link's name says it. */}
              <span aria-hidden="true" className="pointer-events-none absolute end-0 top-0 flex"><Badge variant="solid" tone="primary" count={cart} max={9} /></span>
            </span>
          )}
          {children}
        </>
      )}>
      {links.map((l) => <NavbarLink key={l.label} href={l.href} current={l.label === current}>{l.label}</NavbarLink>)}
    </Navbar>
  );
}
