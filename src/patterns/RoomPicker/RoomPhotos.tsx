'use client';
import * as React from 'react';
import { Lightbox } from '../../components/Lightbox/Lightbox';
import type { RoomPhoto } from './roomRates';

/* A room's photos: one on its card, and all of them full size. */

/** A size worked out here, set through the element too: a strict Content Security Policy blocks it in server HTML. */
const sized = (style: React.CSSProperties) => ({ style, ref: (el: HTMLElement | null) => { if (el) Object.assign(el.style, style); } });

/** A photo that opens full size. */
export function PhotoButton({ photo, onOpen, shape, className = '' }: { photo: RoomPhoto; onOpen: () => void; shape: string; className?: string }) {
  return (
    <button type="button" aria-haspopup="dialog" onClick={onOpen} className={`block w-full cursor-pointer overflow-hidden border-0 bg-fill p-0 ${className}`} {...sized({ aspectRatio: shape })}>
      <img src={photo.src} alt={photo.alt} className="block h-full w-full object-cover" />
    </button>
  );
}

/** The photos full size, from the one that was pressed. */
export function PhotoViewer({ photos, index, onIndex }: { photos: readonly RoomPhoto[]; index: number | null; onIndex: (index: number | null) => void }) {
  return <Lightbox items={photos.map((p) => ({ src: p.src, alt: p.alt, caption: p.credit ? `Photo: ${p.credit}` : undefined }))} open={index !== null} index={index ?? 0} onIndexChange={onIndex} onOpenChange={(open) => { if (!open) onIndex(null); }} />;
}
