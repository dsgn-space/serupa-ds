import * as React from 'react';
import { Avatar } from '../../components/Avatar/Avatar';
import { Link } from '../../components/Link/Link';
import { Logo, type LogoProps } from '../../components/Logo/Logo';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { SerupaProvider } from '../../internal/provider';
import { Brand } from '../AppHeader/AppHeader';
import { DEWI, DUSK } from './authLayoutPictures';

/* Auth layout: the page a person signs in, signs up or resets a password on, built for an app to copy. The form is on
   one side under the product's logo; on a wide screen a picture and a few words about the product fill the other.
   What it carries (WCAG 2.2):
   - 2.4.1: a skip link first, into main.
   - 1.3.2, 2.4.3: the form comes first in the page, whichever side it is drawn on.
   - 1.1.1: the picture is decoration, so a screen reader passes it by; the words on it are text, on a solid card.
   - 1.4.10: under 1024px the picture goes, and the form has the whole width; nothing is lost but decoration.
   - 3.2.6: help and privacy are in the same place on every one of these pages. */

export interface AuthQuote { text: string; name: string; detail: string; src?: string | undefined }

export interface AuthLayoutProps {
  /** The product's name, the logo's words. Default: "Acme". */
  product?: string | undefined;
  /** The product's logo, a Logo's sources. Without one, the mark and name AppHeader shows. */
  logo?: Pick<LogoProps, 'src' | 'darkSrc'> | undefined;
  /** The picture beside the form on a wide screen. Default: a drawn view. */
  picture?: string | undefined;
  /** What a customer says, on the picture. null leaves the picture alone. Default: a demo customer's. */
  quote?: AuthQuote | null | undefined;
  /** Under the form on every step: where to get help, and the small print. Default: Help, Privacy and Terms. */
  links?: readonly { label: string; href: string }[] | undefined;
  /** The form: an AuthCard, or your own Card with the page's h1. */
  children?: React.ReactNode;
}

const QUOTE: AuthQuote = { text: 'Every project, owner and deadline is in one place. Our weekly status meeting is now ten minutes.', name: 'Dewi Lestari', detail: 'Head of Product, Kopi Co', src: DEWI };
const SAYS = 'What customers say';
const LINKS = [{ label: 'Help', href: '#help' }, { label: 'Privacy', href: '#privacy' }, { label: 'Terms', href: '#terms' }];

/** The page around a sign-in form: the logo and the form on one side, a picture and a customer's words on the other. */
export function AuthLayout({ product = 'Acme', logo, picture = DUSK, quote = QUOTE, links = LINKS, children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen bg-bg text-fg lg:grid-cols-2">
      <SkipLink />
      <div className="flex min-w-0 flex-col gap-8 px-4 py-6 sm:px-8">
        <header>{logo ? <Logo {...logo} alt={product} /> : <p className="m-0 flex text-lg font-semibold"><Brand product={product} /></p>}</header>
        <main id="main" className="mx-auto my-auto flex w-full max-w-md flex-col gap-6 outline-none"><SerupaProvider size="lg">{children}</SerupaProvider></main>
        {links.length ? (
          <footer className="flex flex-wrap justify-center gap-4 text-sm">
            {links.map((l) => <Link key={l.label} href={l.href} tone="neutral">{l.label}</Link>)}
          </footer>
        ) : null}
      </div>
      <aside aria-label={SAYS} className="relative hidden overflow-hidden lg:block">
        <img src={picture} alt="" className="absolute inset-0 size-full object-cover" />
        {quote ? (
          <figure className="absolute inset-x-8 bottom-8 m-0 flex flex-col gap-4 rounded-lg bg-bg-raised p-6 text-fg shadow-lg">
            <blockquote className="m-0 text-lg font-medium text-balance">{quote.text}</blockquote>
            <figcaption className="flex items-center gap-3 text-sm">
              <Avatar name={quote.name} src={quote.src} alt="" />
              <span className="flex flex-col"><span className="font-medium">{quote.name}</span><span className="text-fg-secondary">{quote.detail}</span></span>
            </figcaption>
          </figure>
        ) : null}
      </aside>
    </div>
  );
}
