'use client';
import * as React from 'react';
import { Person, ShoppingBag } from '../../material/outlined';
import { Avatar } from '../../components/Avatar/Avatar';
import { Button } from '../../components/Button/Button';
import type { ContainerSize } from '../../components/Container/Container';
import { IconButton } from '../../components/IconButton/IconButton';
import { Navbar, NavbarLink } from '../../components/Navbar/Navbar';
import { ANA } from './siteHeaderPictures';
import { Brand } from '../AppHeader/AppHeader';

/* Site header: the bar at the top of a shop or a public site: the product, its main pages, and what people reach for
   from anywhere: search, their account and their bag. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1: a banner, with the pages in one navigation landmark and the current one marked (aria-current).
   - 4.1.2: an icon alone has its words: "Search", "Account", and the bag says how many it holds ("Bag, 2 items").
   - 1.4.1: the bag's count is a number, not only a dot.
   - 1.4.10: on a phone the pages fold into a menu, and search, account and bag stay in the bar.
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
  /** How many things are in the bag; left out, there is no bag. */
  bag?: number | undefined;
  /** Who is signed in, for the way to their account: a name, and a photo. null is nobody yet: a plain account icon. Default: a demo person. */
  person?: { name: string; src?: string | undefined } | null | undefined;
  /** After those: a button to sign in or to start. */
  children?: React.ReactNode;
  /** The widest the bar's content gets, to match the page's. Default: "lg". */
  size?: ContainerSize | undefined;
}

const PERSON = { name: 'Ana Lima', src: ANA };
const SHOP: SiteLink[] = [{ label: 'New in', href: '#new' }, { label: 'Clothes', href: '#clothes' }, { label: 'Home', href: '#homeware' }, { label: 'Gift cards', href: '#gift-cards' }];

/** The bar at the top of a shop or a public site: the product, its pages, and search, account and bag. */
export function SiteHeader({ product = 'Acme', mark, links = SHOP, current, search = true, bag, person = PERSON, children, size = 'lg' }: SiteHeaderProps) {
  const many = bag === 0 ? 'Bag, empty' : `Bag, ${bag} ${bag === 1 ? 'item' : 'items'}`;
  const account = person ? `Your account, ${person.name}` : '';
  return (
    <Navbar size={size}
      brand={<a href="#top" className="flex min-w-0 text-base font-semibold text-fg no-underline"><Brand product={product} mark={mark} /></a>}
      actions={(
        <>
          {search ? <IconButton icon="search" label="Search" variant="ghost" /> : null}
          {person ? (
            <a href="#account" className="flex items-center rounded-full p-1"><Avatar size="sm" name={person.name} src={person.src} alt={account} /></a>
          ) : <IconButton href="#account" icon={Person} label="Account" variant="ghost" />}
          {bag == null ? null : bag === 0 ? <IconButton href="#bag" icon={ShoppingBag} label={many} variant="ghost" />
            : <Button href="#bag" variant="ghost" startIcon={ShoppingBag} aria-label={many}>{bag}</Button>}
          {children}
        </>
      )}>
      {links.map((l) => <NavbarLink key={l.label} href={l.href} current={l.label === current}>{l.label}</NavbarLink>)}
    </Navbar>
  );
}
