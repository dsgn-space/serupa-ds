'use client';
import * as React from 'react';
import { Avatar } from '../../components/Avatar/Avatar';
import { Heading } from '../../components/Heading/Heading';
import { Icon } from '../../components/Icon/Icon';
import { Meter } from '../../components/Meter/Meter';
import { Rating } from '../../components/Rating/Rating';
import { PhotoButton, PhotoViewer, sized } from './StayGallery';
import type { StayPlace } from './stayRates';

/* What people ask before they book: where they'll sleep, what's there, what others thought, where it is, the rules. */

/** A titled part of the page. */
function Part({ title, children, ...rest }: { title: string; id?: string; children: React.ReactNode }) {
  const id = React.useId();
  return <section aria-labelledby={id} className="flex scroll-mt-8 flex-col gap-6" {...rest}><Heading level={2} size="lg" id={id}>{title}</Heading>{children}</section>;
}

/** The reasons to pick it, the bedrooms, and what's there. */
export function StayInside({ place }: { place: StayPlace }) {
  const [open, setOpen] = React.useState<number | null>(null);
  return (
    <>
      <ul role="list" className="m-0 flex list-none flex-col gap-6 p-0">
        {place.highlights.map((h) => <li key={h.title} className="flex items-start gap-4"><Icon name={h.icon} size="lg" className="text-accent" /><div><p className="m-0 font-semibold">{h.title}</p><p className="m-0 text-fg-secondary">{h.text}</p></div></li>)}
      </ul>
      <Part title="Where you’ll sleep">
        <ul role="list" className="-m-1 flex list-none snap-x gap-4 overflow-x-auto p-1 sm:grid sm:grid-cols-3">
          {place.bedrooms.map((b, i) => (
            <li key={b.name} className="flex w-60 shrink-0 snap-start flex-col gap-3 sm:w-auto">
              <PhotoButton photo={b.photo} shape="1" className="rounded-xl" onOpen={() => setOpen(i)} />
              <div><p className="m-0 font-semibold">{b.name}</p><p className="m-0 text-sm text-fg-secondary">{b.beds}</p></div>
            </li>
          ))}
        </ul>
        <PhotoViewer photos={place.bedrooms.map((b) => b.photo)} index={open} onIndex={setOpen} />
      </Part>
      <Part title="What’s here">
        <ul role="list" className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2">
          {place.offers.map((o) => <li key={o.text} className="flex items-center gap-3"><Icon name={o.icon} className="text-fg-secondary" />{o.text}</li>)}
        </ul>
      </Part>
    </>
  );
}

const pin = 'absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-md';
/** The reviews, a drawn map with the same places as a list, and the rules. */
export function StayOutside({ place }: { place: StayPlace }) {
  return (
    <>
      <Part title="What guests say" id="reviews">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-3">
          <div className="flex flex-col gap-1">
            <p className="m-0 text-6xl font-semibold tabular-nums">{place.score}</p>
            <Rating readOnly size="sm" value={place.score} />
            <p className="m-0 text-sm text-fg-secondary">{`${place.count} guests, asked after they left`}</p>
          </div>
          <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 md:col-span-2">
            {place.scores.map((s) => <Meter key={s.label} label={s.label} size="sm" min={0} max={5} value={s.score} showValue formatValue={(n) => n.toFixed(1)} />)}
          </div>
        </div>
        <ul role="list" className="m-0 grid list-none grid-cols-1 gap-x-12 gap-y-8 p-0 md:grid-cols-2">
          {place.reviews.map((r) => (
            <li key={r.name} className="flex flex-col gap-3">
              <div className="flex items-center gap-3"><Avatar name={r.name} /><div><p className="m-0 font-semibold">{r.name}</p><p className="m-0 text-sm text-fg-secondary">{r.when}</p></div></div>
              <Rating readOnly size="sm" value={r.stars} />
              <p className="m-0">{r.text}</p>
            </li>
          ))}
        </ul>
      </Part>
      <Part title="Where you’ll be">
        <p className="m-0 text-fg-secondary">{place.where}</p>
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-5">
          {/* A drawing for the demo: put your map here. The list beside it says the same in words. */}
          <div aria-hidden="true" className="relative overflow-hidden rounded-xl bg-info-subtle md:col-span-3" {...sized({ aspectRatio: '2' })}>
            <svg viewBox="0 0 600 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none">
              <path d="M0 152C60 142 78 106 128 108s62 36 128 30 88-52 150-42 78 52 128 42 46-24 66-28v190H0z" className="fill-bg-sunken stroke-border" strokeWidth="2" />
              <path d="M60 300c40-64 96-76 168-72s104 42 92 72M130 300c20-26 52-34 92-32s52 16 50 32" className="stroke-border" strokeWidth="2" />
              <path d="M0 192c64-8 92-34 140-34s84 24 140 18 92-36 132-30 76 40 124 36 48-16 64-20M528 184c-4 40-30 60-20 116" className="stroke-border-strong" strokeWidth="9" />
              <path d="M0 192c64-8 92-34 140-34s84 24 140 18 92-36 132-30 76 40 124 36 48-16 64-20M528 184c-4 40-30 60-20 116" className="stroke-bg" strokeWidth="6" />
            </svg>
            <span className={`${pin} size-12 bg-accent text-fg-on-accent`} {...sized({ left: '50%', top: '50%' })}><Icon name="home" /></span>
            {place.near.map((n) => <span key={n.name} className={`${pin} size-8 bg-bg text-fg`} {...sized({ left: `${n.x}%`, top: `${n.y}%` })}><Icon name={n.icon} size="sm" /></span>)}
          </div>
          <ul role="list" className="m-0 flex list-none flex-col gap-4 p-0 md:col-span-2">
            {place.near.map((n) => <li key={n.name} className="flex items-center gap-3"><Icon name={n.icon} className="text-fg-secondary" /><span><span className="block font-medium">{n.name}</span><span className="text-sm text-fg-secondary">{n.away}</span></span></li>)}
          </ul>
        </div>
      </Part>
      <Part title="Good to know">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {place.rules.map((r) => <div key={r.title} className="flex flex-col gap-2"><Heading level={3} size="base">{r.title}</Heading><ul role="list" className="m-0 flex list-none flex-col gap-1 p-0 text-fg-secondary">{r.lines.map((l) => <li key={l}>{l}</li>)}</ul></div>)}
        </div>
      </Part>
    </>
  );
}
