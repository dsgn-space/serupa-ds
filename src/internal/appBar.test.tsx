import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { expect, test } from 'vitest';
import { parts } from '../../tools/test/vitest/stories';

// A page's top bar is one surface across the patterns: bg-raised, as Navbar draws it (Navbar.css, foundations.md:
// "Cards, panels and bars on the page"). In light it is white either way; in dark a bar with no fill melts into the
// page while the next pattern's stands a step above it. Found: 48 patterns left the bar unfilled where 22 others and
// Navbar fill it, so moving between Billing and Messages in dark the bar came and went.
for (const [name, list] of parts) {
  test(`${name}: the page's top bar is filled with bg-raised`, () => {
    const found: string[] = [];
    for (const [exportName, ui] of list) {
      const host = document.body.appendChild(document.createElement('div'));
      const root = createRoot(host);
      try { flushSync(() => root.render(ui)); } catch { root.unmount(); host.remove(); continue; }
      // the bar: a header with a bottom border, straight inside the page's full-height root
      for (const bar of host.querySelectorAll<HTMLElement>('.min-h-screen > header.border-b')) {
        if (!bar.classList.contains('bg-bg-raised')) found.push(`${exportName}: ${bar.className}`);
      }
      root.unmount();
      host.remove();
    }
    expect(found).toEqual([]);
  });
}
