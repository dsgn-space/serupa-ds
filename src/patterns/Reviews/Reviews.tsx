'use client';
import * as React from 'react';
import { ThumbUp, Verified } from '../../material/icons';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Button } from '../../components/Button/Button';
import { Meter } from '../../components/Meter/Meter';
import { Rating } from '../../components/Rating/Rating';
import { Select } from '../../components/Select/Select';
import { ToggleButton } from '../../components/ToggleButton/ToggleButton';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { Card } from '../../components/Card/Card';
import { FormattedDate } from '../../components/FormattedDate/FormattedDate';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { Container } from '../../components/Container/Container';
import { ANA, CHEN, KOFI, LENA, SARA } from './reviewsPictures';
import { Avatar } from '../../components/Avatar/Avatar';
import { Icon } from '../../components/Icon/Icon';
import { Stack } from '../../components/Stack/Stack';

/* Reviews: the average and how the stars split, then the reviews themselves, filtered by stars and sorted, a few at a
   time, each one marked helpful or not. For an app to copy. What it carries (WCAG 2.2):
   - 1.1.1, 1.3.1: the average is stars named in words ("4.3 out of 5") with the count beside it; the split is a list of
     meters, each named by its stars, its value in words ("62 reviews, 55%").
   - 1.3.1, 2.4.6: each review is an article named by its title, with its stars, who wrote it, when, and "Verified purchase"
     as a word.
   - 4.1.3: changing the filter or the order says how many reviews it shows.
   - 4.1.2: Helpful is a toggle button named by its count and the review it's for, pressed or not.
   - 2.4.3: Show more reviews moves focus to the first one it adds.
   Loading and counting are the app's job: pass the reviews; onHelpful hears each press. */

export interface Review { id: string; stars: number; title: string; body: string; author: string; photo?: string | undefined; date: string; bought: boolean; helpful: number }

export interface ReviewsProps {
  /** The product's name, for the way back to it. */
  product?: string | undefined;
  /** The reviews, each with its stars, words and who wrote it. */
  reviews?: Review[] | undefined;
  /** How many show at first, and how many more each time. Default: 3. */
  pageSize?: number | undefined;
  /** Hears a Helpful press. */
  onHelpful?: ((id: string, pressed: boolean) => void) | undefined;
  /** Still loading: a placeholder shows instead of the reviews. Default: false. */
  loading?: boolean | undefined;
  /** Loading failed: a "Couldn’t load the reviews" message with Try again, which calls onRetry. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, from Try again. Return a promise: the button shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: Review[] = [
  { id: 'r1', stars: 5, title: 'Warm without the bulk', body: 'I wore it on a week of winter hikes. Warm when I stopped, never sweaty when I moved, and it packs into its own pocket.', author: 'Ana L.', photo: ANA, date: '2026-02-20', bought: true, helpful: 14 },
  { id: 'r2', stars: 4, title: 'Great, but runs small', body: 'Lovely jacket. I usually wear a medium and needed a large to fit a jumper underneath.', author: 'Chen W.', photo: CHEN, date: '2026-02-11', bought: true, helpful: 31 },
  { id: 'r3', stars: 2, title: 'Zip broke in a month', body: 'The jacket itself is good, but the zip came off its track after a few weeks. Customer service replaced it quickly.', author: 'Sara H.', photo: SARA, date: '2026-01-30', bought: true, helpful: 9 },
  { id: 'r4', stars: 5, title: 'Light and warm', body: 'Exactly what I wanted for travel.', author: 'Kofi M.', photo: KOFI, date: '2026-01-18', bought: false, helpful: 2 },
  { id: 'r5', stars: 3, title: 'Fine for the price', body: 'Not as warm as my old down jacket, but fine for autumn and spring.', author: 'Lena V.', photo: LENA, date: '2026-01-05', bought: true, helpful: 5 },
];
type Sort = 'recent' | 'helpful' | 'high' | 'low';

/** The average stars to one decimal, and how many reviews give each number of stars, 5 first. */
export function starSplit(reviews: Review[]) {
  const counts = [5, 4, 3, 2, 1].map((s) => ({ stars: s, count: reviews.filter((r) => r.stars === s).length }));
  const average = reviews.length ? Math.round((reviews.reduce((a, r) => a + r.stars, 0) / reviews.length) * 10) / 10 : 0;
  return { average, counts };
}

/** The reviews with `stars` (0 for all), in the chosen order. */
export function pickReviews(reviews: Review[], stars: number, sort: Sort) {
  const by: Record<Sort, (a: Review, b: Review) => number> = {
    recent: (a, b) => b.date.localeCompare(a.date),
    helpful: (a, b) => b.helpful - a.helpful,
    high: (a, b) => b.stars - a.stars || b.date.localeCompare(a.date),
    low: (a, b) => a.stars - b.stars || b.date.localeCompare(a.date),
  };
  return reviews.filter((r) => !stars || r.stars === stars).sort(by[sort]);
}

/** The reviews page: a skip link, a header, then main with the h1, the ratings, the filters and the reviews. */
export function Reviews({ product = 'Featherlight jacket', reviews = demo, pageSize = 3, onHelpful, loading = false, loadFailed = false, onRetry, online }: ReviewsProps) {
  const locale = useLocale();
  const num = (n: number) => formatNumber(n, locale);
  const [stars, setStars] = React.useState('0');
  const [sort, setSort] = React.useState<Sort>('recent');
  // Pages shown, not rows: a new pageSize takes effect at once.
  const [pages, setPages] = React.useState(1);
  const shown = pages * pageSize;
  const [pressed, setPressed] = React.useState<string[]>([]);
  const firstAdded = React.useRef<string | null>(null);
  const { average, counts } = starSplit(reviews);
  const list = pickReviews(reviews, Number(stars), sort);
  const visible = list.slice(0, shown);
  const reviewsWords = (n: number) => `${num(n)} ${n === 1 ? 'review' : 'reviews'}`;
  const starsWords = (n: number) => `${num(n)} ${n === 1 ? 'star' : 'stars'}`;

  const more = () => { firstAdded.current = list[shown]?.id ?? null; setPages((p) => p + 1); };
  React.useEffect(() => {
    if (!firstAdded.current) return;
    document.getElementById(`review-${firstAdded.current}`)?.focus();
    firstAdded.current = null;
  }, [shown]);
  const press = (id: string, on: boolean) => { setPressed((p) => (on ? [...p, id] : p.filter((x) => x !== id))); onHelpful?.(id, on); };

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader current="Clothes" product="Acme Outdoors" cart={2} />
      <Container as="main" size="lg" className="py-8 outline-none" id="main" aria-busy={loading && !loadFailed ? true : undefined}>
        <Stack gap={0}>
          <OfflineBanner online={online} placement="inline" className="mb-6">These are the reviews loaded before you went offline. Marking one helpful needs a connection.</OfflineBanner>
          <PageHeader breadcrumb={[{ label: product, href: '#product' }, { label: 'Reviews' }]} title="Customer reviews" />
          {loadFailed ? <div className="pt-6"><EmptyLoadFailed title="Couldn’t load the reviews" onRetry={onRetry} headingLevel={2} /></div>
            : loading ? <Card className="mt-6"><Skeleton shape="text" lines={6} label="Loading reviews" /></Card> : (<>
          <div className="grid grid-cols-1 gap-x-16 gap-y-8 pt-6 md:grid-cols-3">
            <section aria-label="Ratings" className="flex flex-col gap-5 top-6 md:sticky md:self-start">
              <div className="flex flex-wrap items-center gap-4">
                <span aria-hidden="true" className="text-5xl font-semibold tabular-nums">{formatNumber(average, locale, { minimumFractionDigits: 1 })}</span>
                <div className="flex flex-col gap-1">
                  <Rating readOnly value={average} allowHalf />
                  <p className="m-0 text-sm text-fg-secondary">{reviewsWords(reviews.length)}</p>
                </div>
              </div>
              <ul role="list" className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
                {counts.map((c) => {
                  const share = formatNumber(reviews.length ? c.count / reviews.length : 0, locale, { style: 'percent' });
                  return (
                    <li key={c.stars} className="flex items-center gap-3">
                      <span aria-hidden="true" className="w-12 shrink-0">{starsWords(c.stars)}</span>
                      <Meter className="flex-1" style={{ '--meter-fill': 'var(--rating-fill, var(--yellow))', '--meter-fill-edge': 'var(--rating-fill, var(--yellow))' } as React.CSSProperties} aria-label={starsWords(c.stars)}
                        value={c.count} max={Math.max(1, reviews.length)} formatValue={(v) => `${reviewsWords(v)}, ${share}`} />
                      <span aria-hidden="true" className="w-10 shrink-0 text-end tabular-nums text-fg-secondary">{share}</span>
                    </li>
                  );
                })}
              </ul>
              <Button href="#write" variant="secondary">Write a review</Button>
            </section>
            <section aria-label="Reviews" className="flex flex-col md:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-6">
                <p role="status" id="reviews-count" className="m-0 text-sm text-fg-secondary">{list.length ? `Showing ${num(visible.length)} of ${reviewsWords(list.length)}` : 'No reviews with these stars yet.'}</p>
                <div className="flex flex-wrap gap-3">
                  <Select className="w-36" aria-label="Stars" value={stars} onChange={(e) => { setStars(e.target.value); setPages(1); }}
                    options={[{ value: '0', label: 'All ratings' }, ...[5, 4, 3, 2, 1].map((s) => ({ value: String(s), label: starsWords(s) }))]} />
                  <Select className="w-36" aria-label="Sort by" value={sort} onChange={(e) => { setSort(e.target.value as Sort); setPages(1); }}
                    options={[{ value: 'recent', label: 'Most recent' }, { value: 'helpful', label: 'Most helpful' }, { value: 'high', label: 'Highest rated' }, { value: 'low', label: 'Lowest rated' }]} />
                </div>
              </div>
              {visible.map((r) => {
                const on = pressed.includes(r.id), helpful = r.helpful + (on ? 1 : 0);
                return (
                  <article key={r.id} aria-labelledby={`review-${r.id}`} className="flex flex-col gap-3 border-t border-separator py-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Rating readOnly value={r.stars} size="sm" />
                      <FormattedDate value={r.date} dateStyle="medium" className="text-sm text-fg-secondary" />
                    </div>
                    <h2 id={`review-${r.id}`} tabIndex={-1} className="m-0 text-base font-semibold outline-none">{r.title}</h2>
                    <p className="m-0">{r.body}</p>
                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                      <span className="flex flex-wrap items-center gap-2">
                        <Avatar size="sm" name={r.author} src={r.photo} alt="" /><span className="font-medium">{r.author}</span>
                        {r.bought ? <span className="flex items-center gap-1 text-fg-secondary"><Icon icon={Verified} size="sm" />Verified purchase</span> : null}
                      </span>
                      <ToggleButton size="sm" variant="outline" pressed={on} onPressedChange={(v) => press(r.id, v)} aria-label={`Helpful${helpful ? `, ${num(helpful)}` : ''}: ${r.title}`}><Icon icon={ThumbUp} size="sm" />{helpful ? `Helpful (${num(helpful)})` : 'Helpful'}</ToggleButton>
                    </div>
                  </article>
                );
              })}
              {list.length > shown ? <div className="border-t border-separator pt-6"><Button variant="secondary" onClick={more}>Show more reviews</Button></div> : null}
            </section>
          </div>
          </>)}
        </Stack>
      </Container>
    </div>
  );
}
