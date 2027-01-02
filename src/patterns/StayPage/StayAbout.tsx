'use client';
import * as React from 'react';
import { Avatar } from '../../components/Avatar/Avatar';
import { Heading } from '../../components/Heading/Heading';
import { Icon } from '../../components/Icon/Icon';
import { Meter } from '../../components/Meter/Meter';
import { Rating } from '../../components/Rating/Rating';
import { PhotoButton, PhotoViewer } from './StayGallery';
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

/** The reviews, what's near, and the rules. */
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
        <ul role="list" className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {place.near.map((n) => <li key={n.name} className="flex items-center gap-3"><Icon name={n.icon} className="text-fg-secondary" /><span><span className="block font-medium">{n.name}</span><span className="text-sm text-fg-secondary">{n.away}</span></span></li>)}
        </ul>
      </Part>
      <Part title="Good to know">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {place.rules.map((r) => <div key={r.title} className="flex flex-col gap-2"><Heading level={3} size="base">{r.title}</Heading><ul role="list" className="m-0 flex list-none flex-col gap-1 p-0 text-fg-secondary">{r.lines.map((l) => <li key={l}>{l}</li>)}</ul></div>)}
        </div>
      </Part>
    </>
  );
}
