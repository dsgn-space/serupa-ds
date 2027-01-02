import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { color } from '../../tools/test/vitest/helpers';
import { AddressBook } from '../patterns/AddressBook/AddressBook';
import { Agenda } from '../patterns/Agenda/Agenda';
import { Approvals } from '../patterns/Approvals/Approvals';
import { OrderHistory } from '../patterns/OrderHistory/OrderHistory';
import { SavedItems } from '../patterns/SavedItems/SavedItems';
import { StatusPage } from '../patterns/StatusPage/StatusPage';
import { StoreLocator } from '../patterns/StoreLocator/StoreLocator';

// Build a page says which background a page takes: bg-bg-sunken behind content built from Cards or panels,
// bg-bg for a page you read or fill in. Its muted-pages comment lists the patterns on the muted page; every other
// pattern's page is plain. Before, 25 of 74 were muted with no rule (SignIn and Checkout muted, StatusPage plain).
const guide = Object.values(import.meta.glob<string>('../../docs/BuildAPage.mdx', { eager: true, query: '?raw', import: 'default' }))[0] ?? '';
const sources = import.meta.glob<string>('../patterns/*/*.tsx', { eager: true, query: '?raw', import: 'default' });
const listed = (mdx: string) => (/\{\/\*\s*muted-pages:\s*([\s\S]*?)\s*\*\/\}/.exec(mdx)?.[1] ?? '').split(/,\s*/).map((w) => w.trim()).filter(Boolean).sort();
const pages = (files: Record<string, string>) => {
  const out: Record<string, string> = {};
  for (const [file, src] of Object.entries(files)) {
    if (/\.(test|stories)\.tsx$/.test(file)) continue;
    const m = /className="min-h-screen (bg-bg(?:-sunken)?)\b/.exec(src);
    // A page on AppShell or the Workspace block takes its background prop: muted with background="muted", plain
    // without. One on the Auth layout block is plain.
    const shell = /<(?:AppShell|Workspace|AuthLayout)\b([^>]*?)>/.exec(src);
    if (m) out[file.split('/')[2]!] = m[1]!;
    else if (shell) out[file.split('/')[2]!] = /background="muted"/.test(shell[1]!) ? 'bg-bg-sunken' : 'bg-bg';
  }
  return out;
};

describe('Page background', () => {
  test('the patterns on bg-bg-sunken are exactly the ones Build a page lists, and the rest are bg-bg', () => {
    const bg = pages(sources);
    expect(Object.keys(bg).length).toBeGreaterThan(60);
    expect(Object.entries(bg).filter(([, v]) => v === 'bg-bg-sunken').map(([k]) => k).sort()).toEqual(listed(guide));
  });

  test('the check reads the list and finds a page on the wrong side', () => {
    expect(listed('{/* muted-pages: Billing, Dashboard */}')).toEqual(['Billing', 'Dashboard']);
    const bg = pages({ '../patterns/SignIn/SignIn.tsx': '<div className="min-h-screen bg-bg-sunken text-fg">', '../patterns/SignIn/SignIn.test.tsx': 'min-h-screen bg-bg',
      '../patterns/Inbox/Inbox.tsx': '<AppShell background="muted" header={x}>', '../patterns/Form/Form.tsx': '<AppShell>', '../patterns/Team/Team.tsx': '<Workspace current="Team" background="muted">' });
    expect(bg).toEqual({ SignIn: 'bg-bg-sunken', Inbox: 'bg-bg-sunken', Form: 'bg-bg', Team: 'bg-bg-sunken' });
  });
  test('the pages built from Cards draw it: the muted page under a raised header, so each Card stands off the page', async () => {
    const pages: [string, React.ReactElement][] = [['AddressBook', <AddressBook />], ['Agenda', <Agenda />], ['Approvals', <Approvals />],
      ['OrderHistory', <OrderHistory />], ['SavedItems', <SavedItems />], ['StatusPage', <StatusPage />], ['StoreLocator', <StoreLocator />]];
    const seen: string[] = [];
    for (const [name, el] of pages) {
      const screen = await render(el);
      const header = document.querySelector('header')!;
      // What the Cards stand on: main, or the page's root behind a main that draws nothing.
      const main = document.querySelector('main')!;
      const root = getComputedStyle(main).backgroundColor === 'rgba(0, 0, 0, 0)' ? header.parentElement! : main;
      seen.push(`${name} ${getComputedStyle(root).backgroundColor === color('var(--bg-sunken)')} ${getComputedStyle(header).backgroundColor === color('var(--bg-raised)')}`);
      await screen.unmount();
    }
    expect(seen).toEqual(pages.map(([name]) => `${name} true true`));
  });
});
