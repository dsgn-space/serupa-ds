// Throwaway: every icon drawn by name inside, in outline. It reads which names the page shows, loads only the parts of
// the outlined table that hold them, and gives them to the components through the provider.
import * as React from 'react';
import { SerupaProvider } from '../../../src/internal/provider';
import { partOf } from '../../../src/material/parts';
import type { IconData } from '../../../src/material/types';

const PARTS = Object.entries(import.meta.glob<Record<string, IconData>>('../../../src/material/outlined/*.ts')).sort(([a], [b]) => a.localeCompare(b)).map(([, load]) => load);
const FOUND = new Map<string, IconData>();

export function OutlinedIcons({ on, children }: { on: boolean; children: React.ReactNode }) {
  const [icons, setIcons] = React.useState<IconData[]>([]);
  React.useEffect(() => {
    if (!on) return;
    let live = true, shown = '';
    const look = async () => {
      const names = [...new Set([...document.querySelectorAll('[data-icon]')].map((e) => e.getAttribute('data-icon')!.replace(/:outlined$/, '')))].sort();
      await Promise.all([...new Set(names.filter((n) => !FOUND.has(n)).map(partOf))].map((i) => PARTS[i]?.().then((m) => { for (const v of Object.values(m)) { const name = v.name.replace(/:outlined$/, ''); FOUND.set(name, { name, d: v.d }); } }, () => {})));
      const key = names.join(); if (!live || key === shown) return; shown = key;
      setIcons((old) => [...new Set([...old, ...names.flatMap((n) => FOUND.get(n) ?? [])])]);
    };
    void look();
    const watch = new MutationObserver(() => void look()); watch.observe(document.body, { childList: true, subtree: true });
    return () => { live = false; watch.disconnect(); };
  }, [on]);
  return <SerupaProvider icons={on ? icons : []}>{children}</SerupaProvider>;
}

/** In a frame: outlined while the page around it says so on this document (data-icons="outline"). */
export function FramedIcons({ children }: { children: React.ReactNode }) {
  const [on, setOn] = React.useState(false);
  React.useEffect(() => { const el = document.documentElement, read = () => setOn(el.dataset.icons === 'outline'); read(); const watch = new MutationObserver(read); watch.observe(el, { attributes: true, attributeFilter: ['data-icons'] }); return () => watch.disconnect(); }, []);
  return <OutlinedIcons on={on}>{children}</OutlinedIcons>;
}
