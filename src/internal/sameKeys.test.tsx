import * as React from 'react';
import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { StatsRow } from '../blocks/StatsRow/StatsRow';
import { Pricing } from '../blocks/Pricing/Pricing';
import { PageHeader } from '../blocks/PageHeader/PageHeader';
import { TableToolbar } from '../blocks/TableToolbar/TableToolbar';
import { Invoice } from '../patterns/Invoice/Invoice';
import { OrderStatus } from '../patterns/OrderStatus/OrderStatus';
import { AccountSecurity } from '../patterns/AccountSecurity/AccountSecurity';
import { SerupaProvider } from './provider';

/* Words the app gives may repeat: two stats or two breadcrumbs called the same, a feature listed twice, an address
   with the same line twice. Each still shows, and React isn't left with two children of one key. */
test('lists of the app\'s own words show repeats with no duplicate-key error', async () => {
  const err = vi.spyOn(console, 'error');
  try {
    await render(
      <SerupaProvider locale="en-US">
        <StatsRow title="Summary" stats={[{ label: 'Revenue', value: '€100' }, { label: 'Revenue', value: '€200' }]} />
        <Pricing plans={[{ id: 'pro', name: 'Pro', monthly: 10, yearly: 96, features: ['Support', 'Support'] }]} currency="USD" onChoose={() => {}} />
        <PageHeader title="Notifications" breadcrumb={[{ label: 'Settings', href: '/settings' }, { label: 'Settings', href: '/account/settings' }, { label: 'Notifications' }]}
          secondary={[{ label: 'Share', onSelect: () => {} }, { label: 'Share', href: '#share' }]} />
        <TableToolbar noun="orders" query="" onQueryChange={() => {}} filters={[{ label: 'State', value: '', options: [{ value: '', label: 'Any' }], onChange: () => {} }, { label: 'State', value: '', options: [{ value: '', label: 'Any' }], onChange: () => {} }]} results="2 orders" onClearFilters={() => {}}><span /></TableToolbar>
        <Invoice invoice={{ number: 'INV-1', issued: '2025-03-01', due: '2025-03-31', paid: '', from: ['Acme', 'Acme'], to: ['Lima', 'Lima'], lines: [{ id: 'l1', description: 'Work', quantity: 1, price: 10 }], taxRate: 0, pdf: '#a.pdf' }} />
        <OrderStatus order={{ number: '1', stage: 'shipped', arriving: 'Tuesday', carrier: { name: 'JNE', href: '#jne' }, events: [{ id: 'e1', at: '2025-02-28T19:22:00', title: 'Order placed' }], items: [{ id: 'i1', name: 'Shirt', quantity: 1, price: 1 }], delivery: 0, address: ['Ana Lima', 'Ana Lima'] }} />
        <AccountSecurity recoveryCodes={['aaaa-bbbb', 'aaaa-bbbb']} />
      </SerupaProvider>,
    );
    expect(err.mock.calls.map((c) => c.map(String).join(' ')).filter((m) => m.includes('same key'))).toEqual([]);
  } finally { err.mockRestore(); }
});
