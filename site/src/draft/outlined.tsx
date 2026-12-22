// Throwaway: every icon drawn by name inside, in outline, given to the components through the provider.
import * as React from 'react';
import { SerupaProvider } from '../../../src/internal/provider';
import type { IconData } from '../../../src/material/types';

const NONE: IconData[] = [];

export function OutlinedIcons({ on, children }: { on: boolean; children: React.ReactNode }) {
  const [icons, setIcons] = React.useState(NONE);
  React.useEffect(() => { if (on) void import('./outlines').then((m) => setIcons(Object.entries(m.OUTLINES).map(([name, d]) => ({ name, d })))); }, [on]);
  return <SerupaProvider icons={on ? icons : NONE}>{children}</SerupaProvider>;
}

/** In a frame: outlined while the page around it says so on this document (data-icons="outline"). */
export function FramedIcons({ children }: { children: React.ReactNode }) {
  const [on, setOn] = React.useState(false);
  React.useEffect(() => { const el = document.documentElement, read = () => setOn(el.dataset.icons === 'outline'); read(); const watch = new MutationObserver(read); watch.observe(el, { attributes: true, attributeFilter: ['data-icons'] }); return () => watch.disconnect(); }, []);
  return <OutlinedIcons on={on}>{children}</OutlinedIcons>;
}
