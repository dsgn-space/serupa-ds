'use client';
import * as React from 'react';
import { GridView } from '../../material/outlined';
import { Button } from '../../components/Button/Button';
import { Lightbox } from '../../components/Lightbox/Lightbox';
import type { StayPhoto } from './stayRates';

/* The place's photos: five at the top of the page, each opening full size, where the rest are too. */

/** A size worked out here, set through the element too: a strict Content Security Policy blocks it in server HTML. */
const sized = (style: React.CSSProperties) => ({ style, ref: (el: HTMLElement | null) => { if (el) Object.assign(el.style, style); } });

/** A photo that opens full size. */
export function PhotoButton({ photo, onOpen, shape, className = '' }: { photo: StayPhoto; onOpen: () => void; shape: string; className?: string }) {
  return (
    <button type="button" aria-haspopup="dialog" onClick={onOpen} className={`block w-full cursor-pointer overflow-hidden border-0 bg-fill p-0 ${className}`} {...sized({ aspectRatio: shape })}>
      <img src={photo.src} alt={photo.alt} className="block h-full w-full object-cover" />
    </button>
  );
}

/** The photos full size, from the one that was pressed. */
export function PhotoViewer({ photos, index, onIndex }: { photos: readonly StayPhoto[]; index: number | null; onIndex: (index: number | null) => void }) {
  return <Lightbox items={photos.map((p) => ({ src: p.src, alt: p.alt, caption: p.credit ? `Photo: ${p.credit}` : undefined }))} open={index !== null} index={index ?? 0} onIndexChange={onIndex} onOpenChange={(open) => { if (!open) onIndex(null); }} />;
}

/** One photo large and four beside it. A phone shows the first, and the rest open from the button on it. */
export function StayGallery({ photos }: { photos: readonly StayPhoto[] }) {
  const [open, setOpen] = React.useState<number | null>(null);
  const [first, ...rest] = photos;
  if (!first) return null;
  return (
    <div className="relative">
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <PhotoButton photo={first} shape="4 / 3" className="rounded-xl" onOpen={() => setOpen(0)} />
        <div className="hidden grid-cols-2 gap-2 md:grid">
          {rest.slice(0, 4).map((p, i) => <PhotoButton key={p.src} photo={p} shape="4 / 3" className="rounded-xl" onOpen={() => setOpen(i + 1)} />)}
        </div>
      </div>
      <div className="absolute bottom-4 right-4 rounded-md bg-bg shadow-md"><Button variant="secondary" size="sm" startIcon={GridView} aria-haspopup="dialog" onClick={() => setOpen(0)}>{`All ${photos.length} photos`}</Button></div>
      <PhotoViewer photos={photos} index={open} onIndex={setOpen} />
    </div>
  );
}
