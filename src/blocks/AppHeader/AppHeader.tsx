import * as React from 'react';
import { Container, type ContainerSize } from '../../components/Container/Container';
import { Stack } from '../../components/Stack/Stack';

/* App header: the bar at the top of a page, with the product's mark and name, and what belongs beside them, built
   for an app to copy. What it carries (WCAG 2.2):
   - 1.3.1: it's a header at the top of the page, so a screen reader lists it as the page's banner.
   - 1.1.1: the mark is a picture of the name beside it, so it's hidden from screen readers: "Acme", not "A Acme".
   - 1.4.3, 1.4.11: the mark is drawn in the theme's accent and the color made to sit on it, so it holds in every theme.
   - 1.4.10: a long name or a link wraps at 320px; nothing is cut off. */

export interface AppHeaderProps {
  /** The product's name. Default: "Acme". */
  product?: string | undefined;
  /** Its mark, in a small accent tile: your own SVG in currentColor. null shows the name alone. Default: Acme's. */
  mark?: React.ReactNode;
  /** The page's own Container size, so the mark starts at the same edge as the page under it. Default: "lg". */
  size?: ContainerSize | undefined;
  /** What sits at the other end: a link back, a button, the person's avatar. */
  children?: React.ReactNode;
}

// The made-up brand's mark, as on the sign-in card: swap in your own.
const ACME = <svg viewBox="7 6 18 18" width="100%" height="100%" fill="currentColor" focusable="false"><path d="M9 23 16 8l7 15h-4l-3-7-3 7z" /></svg>;

/** The mark and name on their own, for a Navbar's brand. */
export function Brand({ product = 'Acme', mark = ACME }: Pick<AppHeaderProps, 'product' | 'mark'>) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      {mark ? <span aria-hidden="true" className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-accent p-1 text-fg-on-accent">{mark}</span> : null}
      <span className="min-w-0 wrap-anywhere">{product}</span>
    </span>
  );
}

/** The bar at the top of a page: the product's mark and name, and what belongs beside them. */
export function AppHeader({ product, mark, size = 'lg', children }: AppHeaderProps) {
  return (
    <header className="border-b border-separator bg-bg-raised">
      <Container size={size}>
        <Stack direction="row" wrap align="center" justify="between" gap={3} className="min-h-14 py-2">
          <p className="m-0 flex min-w-0 text-base font-semibold"><Brand product={product} mark={mark} /></p>
          {children}
        </Stack>
      </Container>
    </header>
  );
}
