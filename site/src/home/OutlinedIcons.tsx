// Every icon drawn by name inside, in outline. It reads which names the page shows, loads only the parts of the outlined
// table that hold them, and gives them to the components through the provider.
import * as React from 'react';
import { SerupaProvider } from '../../../src/internal/provider';
import { partOf } from '../../../src/material/parts';
import type { IconData } from '../../../src/material/types';

const PARTS = Object.entries(import.meta.glob<Record<string, IconData>>('../../../src/material/outlined/*.ts'))
  .sort(([a], [b]) => a.localeCompare(b)).map(([, load]) => load);
const plain = (name: string) => name.replace(/:outlined$/, '');
const FOUND = new Map<string, IconData>();
/** Loads the outlined drawings of these icons. One that can't load (offline) stays filled. */
async function find(names: string[]) {
  const parts = new Set(names.filter((n) => !FOUND.has(n)).map(partOf));
  await Promise.all([...parts].map((i) => PARTS[i]?.().then((icons) => {
    for (const { name, d } of Object.values(icons)) FOUND.set(plain(name), { name: plain(name), d });
  }, () => { /* it stays filled */ })));
}
const NONE: IconData[] = [];

export function OutlinedIcons({ on, children }: { on: boolean; children: React.ReactNode }) {
  const [icons, setIcons] = React.useState(NONE);
  React.useEffect(() => {
    if (!on) return;
    let live = true, shown = '';
    const look = async () => {
      const names = [...new Set([...document.querySelectorAll('[data-icon]')].map((e) => plain(e.getAttribute('data-icon')!)))].sort();
      await find(names);
      if (!live || names.join() === shown) return;
      shown = names.join();
      setIcons((before) => [...new Set([...before, ...names.flatMap((n) => FOUND.get(n) ?? [])])]);
    };
    void look();
    const watch = new MutationObserver(() => void look());
    watch.observe(document.body, { childList: true, subtree: true });
    return () => { live = false; watch.disconnect(); };
  }, [on]);
  return <SerupaProvider icons={on ? icons : NONE}>{children}</SerupaProvider>;
}

/** In a frame: outlined while the page around it says so on this document (data-icons="outline"). */
export function FramedIcons({ children }: { children: React.ReactNode }) {
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    const root = document.documentElement, read = () => setOn(root.dataset.icons === 'outline');
    read();
    const watch = new MutationObserver(read);
    watch.observe(root, { attributes: true, attributeFilter: ['data-icons'] });
    return () => watch.disconnect();
  }, []);
  return <OutlinedIcons on={on}>{children}</OutlinedIcons>;
}
