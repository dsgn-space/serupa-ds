import * as React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import { DetailPage } from './DetailPage';
import { SerupaProvider } from '../../internal/provider';
const latin = (t: string | null | undefined) => (t ?? '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));
// A name with its digits in Latin or Arabic-Indic, for a role query that runs in every locale.
const digits = (s: string) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\d/g, (d) => `[${d}${String.fromCharCode(0x660 + Number(d))}]`)}$`);

// A field's own error text, not the copy the polite live region may be saying at the same moment (announce.ts): both
// match getByText, and a locator that finds two fails.
const own = (text: string) => page.getByText(text).elements().filter((e) => !e.closest('[data-srp-announcer], [data-srp-announcer-assertive]'));
const shown = (text: string) => own(text).filter((e) => e.checkVisibility()).length;
const active = () => document.activeElement as HTMLElement;
const h1 = () => document.querySelector('main h1')?.textContent;
// The toast that says text: its Undo has no aria-label (its words name it), its close button is "Dismiss".
const toastOf = (text: string) => [...document.querySelectorAll('li')].filter((e) => latin(e.textContent).includes(latin(text)) && e.querySelector('button[aria-label="Dismiss"]')).at(-1) as HTMLElement;
const crumbs = () => [...document.querySelectorAll('main nav[aria-label] li')].map((li) => li.textContent?.trim());

// Detail page: where it sits, the name as the h1 and editable in place, tabs, removals with Undo that keep focus in
// the list, and a delete behind typing the name that ends on a page saying it's gone.
describe('Patterns/Detail page', () => {
  test('one main and one h1 (the name), a breadcrumb that ends on the page, tabs that name their panels, the skip link first', async () => {
    const screen = await render(<DetailPage />);
    expect([document.querySelectorAll('main').length, document.querySelectorAll('h1').length, h1()]).toEqual([1, 1, 'Website redesign']);
    expect(crumbs()).toEqual(['Projects', 'Website redesign']);
    await expect.element(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '#projects');
    expect(screen.getByRole('link', { name: 'Website redesign' }).elements()).toHaveLength(0);
    await expect.element(screen.getByRole('tabpanel', { name: 'Overview' })).toBeVisible();
    await userEvent.tab();
    expect(active().getAttribute('href')).toBe('#main');
  });

  test('loading: an h1, the way back, and one busy placeholder named "Loading project"; then the project replaces it', async () => {
    const screen = await render(<DetailPage loading />);
    expect([document.querySelectorAll('h1').length, h1()]).toEqual([1, 'Project']);
    await expect.element(screen.getByRole('link', { name: 'Back to projects' })).toHaveAttribute('href', '#projects');
    expect(document.querySelector('main > div')!.getAttribute('aria-busy')).toBe('true');
    await expect.poll(() => screen.getByRole('progressbar').elements().map((e) => e.getAttribute('aria-label'))).toEqual(['Loading project']);
    expect(screen.getByRole('tab').elements()).toHaveLength(0);
    await screen.rerender(<DetailPage />);
    expect(h1()).toBe('Website redesign');
    expect(document.querySelector('main > div')!.hasAttribute('aria-busy')).toBe(false);
  });

  test('a failed load says so in place of the page, and Try again calls onRetry', async () => {
    const onRetry = vi.fn();
    const screen = await render(<DetailPage loading loadFailed onRetry={onRetry} />);
    await expect.element(screen.getByRole('heading', { level: 2, name: 'Couldn’t load this project' })).toBeVisible();
    expect(document.querySelector('main > div')!.hasAttribute('aria-busy')).toBe(false);
    expect(screen.getByRole('tab').elements()).toHaveLength(0);
    await screen.getByRole('button', { name: 'Try again' }).click();
    expect(onRetry).toHaveBeenCalledOnce();
  });

  test('another project passed in shows its own name and description, not the first one\'s; the same one again keeps an edit', async () => {
    const a = { name: 'Website redesign', description: 'New pages.', owner: 'Ana Lima', created: '2026-09-14', tasks: [] };
    const b = { name: 'Mobile app', description: 'The phone app.', owner: 'Budi Santoso', created: '2026-10-01', tasks: [] };
    const screen = await render(<DetailPage project={a} />);
    expect(h1()).toBe('Website redesign');
    await screen.rerender(<DetailPage project={b} />);
    expect(h1()).toBe('Mobile app');
    expect(document.querySelector('main')!.textContent).toContain('The phone app.');
    expect(document.querySelector('main')!.textContent).not.toContain('New pages.');
    expect(crumbs().at(-1)).toBe('Mobile app');
    await screen.rerender(<DetailPage project={{ ...b }} />);   // a new object with the same words: nothing to replace
    expect(h1()).toBe('Mobile app');
  });

  test('a new name saves in place and shows in the h1 and the breadcrumb; an empty one says so and keeps the old', async () => {
    const onRename = vi.fn();
    const screen = await render(<DetailPage onRename={onRename} />);
    await screen.getByRole('button', { name: /Project name/ }).click();
    await userEvent.keyboard('{Control>}a{/Control}Site refresh{Enter}');
    await expect.poll(h1).toBe('Site refresh');
    expect(crumbs().at(-1)).toBe('Site refresh');
    expect(onRename).toHaveBeenCalledWith('name', 'Site refresh');

    await screen.getByRole('button', { name: /Project name/ }).click();
    await userEvent.keyboard('{Control>}a{/Control}{Backspace}{Enter}');
    await expect.poll(() => shown('Enter a name for the project.')).toBe(1);
    await userEvent.keyboard('{Escape}');
    expect(h1()).toBe('Site refresh');
    expect(onRename).toHaveBeenCalledTimes(1);

    // GR180: saved without the spaces around it.
    await screen.getByRole('button', { name: /Project name/ }).click();
    await userEvent.keyboard('{Control>}a{/Control}  Spaced  {Enter}');
    await expect.poll(h1).toBe('Spaced');
    expect(crumbs().at(-1)).toBe('Spaced');
    expect(onRename).toHaveBeenLastCalledWith('name', 'Spaced');
  });

  test('removing a task: gone at once, focus on the next Remove, Undo brings it back; without Undo it goes for good', async () => {
    const onRemoveTask = vi.fn();
    const screen = await render(<DetailPage onRemoveTask={onRemoveTask} />);
    await screen.getByRole('tab', { name: 'Tasks' }).click();
    await screen.getByRole('button', { name: 'Remove Pick the photos' }).click();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Remove Review the pricing page');
    expect(screen.getByRole('button', { name: 'Remove Pick the photos' }).elements()).toHaveLength(0);
    await expect.element(screen.getByRole('heading', { level: 2, name: digits('Tasks (3)') })).toBeInTheDocument();
    await userEvent.click(toastOf('Removed “Pick the photos”').querySelector('button:not([aria-label])') as HTMLElement);
    await expect.element(screen.getByRole('button', { name: 'Remove Pick the photos' })).toBeInTheDocument();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Remove Pick the photos');
    expect(onRemoveTask).not.toHaveBeenCalled();

    // Closed without Undo: removed for good.
    await screen.getByRole('button', { name: 'Remove Draft the home page copy' }).click();
    await expect.poll(() => active().getAttribute('aria-label')).toBe('Remove Pick the photos');
    await expect.poll(() => toastOf('Removed “Draft the home page copy”')).toBeTruthy();
    (toastOf('Removed “Draft the home page copy”').querySelector('button[aria-label="Dismiss"]') as HTMLElement).click();
    await expect.poll(() => onRemoveTask.mock.calls).toEqual([['t1']]);
  });

  test('removing the last task puts focus on the list\'s heading', async () => {
    const screen = await render(<DetailPage project={{ name: 'Solo', description: '', owner: 'Ana', created: '2026-11-01', tasks: [{ id: 'a', title: 'Only one' }] }} />);
    await screen.getByRole('tab', { name: 'Tasks' }).click();
    await screen.getByRole('button', { name: 'Remove Only one' }).click();
    await expect.poll(() => latin(active().textContent)).toBe('Tasks (0)');
    await expect.element(screen.getByText('No tasks left.')).toBeVisible();
  });

  test('delete: a dialog that says what is lost; the button works once the name is typed; then a page that says it\'s gone, its h1 focused', async () => {
    const onDelete = vi.fn(() => Promise.resolve());
    const screen = await render(<DetailPage onDelete={onDelete} />);
    await screen.getByRole('tab', { name: 'Settings' }).click();
    await expect.element(screen.getByRole('region', { name: 'Delete this project' })).toBeVisible();
    await screen.getByRole('button', { name: 'Delete project' }).click();
    const dialog = screen.getByRole('alertdialog', { name: 'Delete Website redesign?' });
    await expect.element(dialog).toBeVisible();
    expect(latin(dialog.element().textContent)).toMatch(/4 tasks and files .*can’t be undone/);
    // Before the name is typed the button is aria-disabled (focusable, but it does nothing).
    (dialog.getByRole('button', { name: 'Delete this project' }).element() as HTMLElement).click();
    expect(onDelete).not.toHaveBeenCalled();
    await dialog.getByRole('textbox').fill('Website redesign');
    await dialog.getByRole('button', { name: 'Delete this project' }).click();
    await expect.poll(h1).toBe('Website redesign was deleted');
    expect(onDelete).toHaveBeenCalledTimes(1);
    await expect.poll(() => active().tagName).toBe('H1');
    await expect.element(screen.getByRole('link', { name: 'Back to projects' })).toBeInTheDocument();
  });

  test('GR177: a delete that fails keeps the dialog open, says so in an alert, keeps focus on the button, and can be tried again', async () => {
    const reasons: unknown[] = [];
    const seen = (e: PromiseRejectionEvent) => reasons.push(e.reason);
    window.addEventListener('unhandledrejection', seen);
    try {
      const onDelete = vi.fn().mockRejectedValueOnce(new Error('server down')).mockResolvedValueOnce(undefined);
      const screen = await render(<DetailPage onDelete={onDelete} />);
      await screen.getByRole('tab', { name: 'Settings' }).click();
      await screen.getByRole('button', { name: 'Delete project' }).click();
      const dialog = screen.getByRole('alertdialog', { name: 'Delete Website redesign?' });
      await dialog.getByRole('textbox').fill('Website redesign');
      await dialog.getByRole('button', { name: 'Delete this project' }).click();
      await expect.element(dialog.getByRole('alert')).toHaveTextContent('Couldn’t delete Website redesign. Try again.');
      await expect.element(dialog).toBeVisible();
      expect(h1()).toBe('Website redesign');
      expect(latin(active().textContent)).toBe('Delete this project');
      await new Promise((r) => setTimeout(r, 50));
      expect(reasons).toEqual([]);
      // Tried again, it goes through.
      await dialog.getByRole('button', { name: 'Delete this project' }).click();
      await expect.poll(h1).toBe('Website redesign was deleted');
      expect(onDelete).toHaveBeenCalledTimes(2);
    } finally { window.removeEventListener('unhandledrejection', seen); }
  });

  test('GR184: an onDelete that throws instead of rejecting says so in the alert too, with no uncaught error', async () => {
    const errors: unknown[] = [];
    const seen = (e: ErrorEvent) => errors.push(e.error);
    window.addEventListener('error', seen);
    try {
      const screen = await render(<DetailPage onDelete={() => { throw new Error('server down'); }} />);
      await screen.getByRole('tab', { name: 'Settings' }).click();
      await screen.getByRole('button', { name: 'Delete project' }).click();
      const dialog = screen.getByRole('alertdialog', { name: 'Delete Website redesign?' });
      await dialog.getByRole('textbox').fill('Website redesign');
      await dialog.getByRole('button', { name: 'Delete this project' }).click();
      await expect.element(dialog.getByRole('alert')).toHaveTextContent('Couldn’t delete Website redesign. Try again.');
      expect(h1()).toBe('Website redesign');
      await new Promise((r) => setTimeout(r, 50));
      expect(errors).toEqual([]);
    } finally { window.removeEventListener('error', seen); }
  });

  test('GR184: while a slow delete runs, its button is busy and takes no second press', async () => {
    let finish = () => {};
    const onDelete = vi.fn(() => new Promise<void>((r) => { finish = r; }));
    const screen = await render(<DetailPage onDelete={onDelete} />);
    await screen.getByRole('tab', { name: 'Settings' }).click();
    await screen.getByRole('button', { name: 'Delete project' }).click();
    const dialog = screen.getByRole('alertdialog', { name: 'Delete Website redesign?' });
    await dialog.getByRole('textbox').fill('Website redesign');
    const button = dialog.getByRole('button', { name: 'Delete this project' });
    await button.click();
    await expect.element(button).toHaveAttribute('aria-busy', 'true');
    (button.element() as HTMLButtonElement).click();
    expect(onDelete).toHaveBeenCalledTimes(1);
    finish();
    await expect.poll(h1).toBe('Website redesign was deleted');
  });

  test('deleteFailed starts with the dialog open and the alert, as after a delete that failed; a try that works deletes it', async () => {
    const onDelete = vi.fn(() => Promise.resolve());
    const screen = await render(<DetailPage deleteFailed onDelete={onDelete} />);
    const dialog = screen.getByRole('alertdialog', { name: 'Delete Website redesign?' });
    await expect.element(dialog.getByRole('alert')).toHaveTextContent('Couldn’t delete Website redesign. Try again.');
    await dialog.getByRole('textbox').fill('Website redesign');
    await dialog.getByRole('button', { name: 'Delete this project' }).click();
    await expect.poll(h1).toBe('Website redesign was deleted');
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  test('GR177: the failure message goes when the dialog is closed and opened again', async () => {
    const screen = await render(<DetailPage onDelete={() => Promise.reject(new Error('server down'))} />);
    await screen.getByRole('tab', { name: 'Settings' }).click();
    await screen.getByRole('button', { name: 'Delete project' }).click();
    const dialog = screen.getByRole('alertdialog', { name: 'Delete Website redesign?' });
    await dialog.getByRole('textbox').fill('Website redesign');
    await dialog.getByRole('button', { name: 'Delete this project' }).click();
    await expect.element(dialog.getByRole('alert')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await screen.getByRole('button', { name: 'Delete project' }).click();
    await expect.element(dialog).toBeVisible();
    expect(dialog.getByRole('alert').elements()).toHaveLength(0);
  });

  test('GR178: deleting with an Undo toast still open closes it without removing the task after the delete', async () => {
    const order: string[] = [];
    const screen = await render(<DetailPage onDelete={() => { order.push('delete'); return Promise.resolve(); }} onRemoveTask={(id) => order.push(`remove ${id}`)} />);
    await screen.getByRole('tab', { name: 'Tasks' }).click();
    await screen.getByRole('button', { name: 'Remove Pick the photos' }).click();
    await expect.poll(() => toastOf('Removed “Pick the photos”')).toBeTruthy();
    await screen.getByRole('tab', { name: 'Settings' }).click();
    await screen.getByRole('button', { name: 'Delete project' }).click();
    const dialog = screen.getByRole('alertdialog', { name: 'Delete Website redesign?' });
    await dialog.getByRole('textbox').fill('Website redesign');
    await dialog.getByRole('button', { name: 'Delete this project' }).click();
    await expect.poll(h1).toBe('Website redesign was deleted');
    await expect.poll(() => toastOf('Removed “Pick the photos”')).toBeFalsy();
    window.dispatchEvent(new PageTransitionEvent('pagehide'));
    expect(order).toEqual(['delete']);
  });

  test('GR179: the dialog counts the tasks still there, in the word that fits: 3 tasks, 1 task, or none', async () => {
    const tasks = [{ id: 'a', title: 'One' }, { id: 'b', title: 'Two' }];
    const screen = await render(<DetailPage project={{ name: 'Pair', description: '', owner: 'Ana', created: '2026-11-01', tasks }} />);
    const description = async () => {
      await screen.getByRole('tab', { name: 'Settings' }).click();
      await screen.getByRole('button', { name: 'Delete project' }).click();
      const dialog = screen.getByRole('alertdialog', { name: 'Delete Pair?' });
      await expect.element(dialog).toBeVisible();
      const text = dialog.element().textContent;
      await userEvent.keyboard('{Escape}');
      await screen.getByRole('tab', { name: 'Tasks' }).click();
      return text;
    };
    expect(latin(await description())).toMatch(/the project and its 2 tasks and files for everyone/);
    await screen.getByRole('button', { name: 'Remove One' }).click();
    expect(latin(await description())).toMatch(/the project and its 1 task and files for everyone/);
    await screen.getByRole('button', { name: 'Remove Two' }).click();
    expect(await description()).toMatch(/the project and its files for everyone/);
  });

  test('GR181: Created shows the day in the reader\'s locale and keeps the ISO date in dateTime', async () => {
    await render(<SerupaProvider locale="en-GB"><DetailPage /></SerupaProvider>);
    const time = document.querySelector('main time[datetime="2026-09-14"]') as HTMLTimeElement;
    expect([time.textContent, time.dateTime]).toEqual(['14 September 2026', '2026-09-14']);
  });

  test('at 320 px nothing scrolls the page sideways', async () => {
    await render(<div style={{ width: 320 }}><DetailPage /></div>);
    const main = document.querySelector('main') as HTMLElement;
    expect(main.scrollWidth).toBeLessThanOrEqual(main.clientWidth);
  });

  test('a supporting pane is a landmark named by its heading: beside the tabs on a wide screen, below them on a narrow one', async () => {
    const aside = { title: 'Activity', content: <p>Ana Lima renamed the project.</p> };
    try {
      for (const [width, beside] of [[1280, true], [600, false]] as const) {
        await page.viewport(width, 900);
        const { unmount } = await render(<DetailPage aside={aside} />);
        const pane = page.getByRole('complementary', { name: 'Activity' });
        await expect.element(pane).toBeVisible();
        const tabs = page.getByRole('tablist', { name: 'Project' }).element().getBoundingClientRect();
        const box = pane.element().getBoundingClientRect();
        expect(beside ? (box.left >= tabs.right || box.right <= tabs.left) && box.top < tabs.bottom : box.top >= tabs.bottom, width + 'px').toBe(true);
        expect(document.querySelector('main')!.contains(pane.element())).toBe(true);
        await unmount();
      }
    } finally {
      await page.viewport(900, 700);
    }
    await render(<DetailPage />);
    expect(page.getByRole('complementary').elements()).toHaveLength(0);
  });

  test('counts follow the locale’s digits', async () => {
    const bodyText = () => document.body.textContent ?? '';
    await render(<SerupaProvider locale="ar-EG"><DetailPage /></SerupaProvider>);
    expect(bodyText()).toContain('Tasks (٤)');
  });
});

describe('DetailPage: another project, and a delete that fails after its dialog closed (Gemini 1 Jan)', () => {
  const PROJECT_A: React.ComponentProps<typeof DetailPage>['project'] & object = { name: 'Alpha', description: 'First', owner: 'Ana', created: '2026-09-14', tasks: [{ id: 't1', title: 'Alpha task 1' }, { id: 't2', title: 'Alpha task 2' }] };
  const PROJECT_B: React.ComponentProps<typeof DetailPage>['project'] & object = { name: 'Beta', description: 'Second', owner: 'Budi', created: '2026-10-01', tasks: [{ id: 't1', title: 'Beta task 1' }, { id: 't2', title: 'Beta task 2' }] };
  test('switching to another project clears hidden task ids, deleted state, and open delete dialog', async () => {
    const screen = await render(<SerupaProvider locale="en-US"><DetailPage project={PROJECT_A} /></SerupaProvider>);
    await screen.getByRole('tab', { name: 'Tasks' }).click();
    await screen.getByRole('button', { name: 'Remove Alpha task 1' }).click();
    await expect.element(screen.getByRole('heading', { level: 2, name: digits('Tasks (1)') })).toBeVisible();
    await screen.rerender(<SerupaProvider locale="en-US"><DetailPage project={PROJECT_B} /></SerupaProvider>);
    expect(screen.getByRole('heading', { level: 2, name: digits('Tasks (2)') }).elements()).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Remove Beta task 1' }).elements()).toHaveLength(1);
  });
  test('switching to another project after deleting the first shows the new project instead of "was deleted"', async () => {
    const screen = await render(<SerupaProvider locale="en-US"><DetailPage project={PROJECT_A} onDelete={() => Promise.resolve()} /></SerupaProvider>);
    await screen.getByRole('tab', { name: 'Settings' }).click();
    await screen.getByRole('button', { name: 'Delete project' }).click();
    const dialog = screen.getByRole('alertdialog', { name: 'Delete Alpha?' });
    await dialog.getByRole('textbox').fill('Alpha');
    await dialog.getByRole('button', { name: 'Delete this project' }).click();
    await expect.poll(h1).toBe('Alpha was deleted');
    await screen.rerender(<SerupaProvider locale="en-US"><DetailPage project={PROJECT_B} onDelete={() => Promise.resolve()} /></SerupaProvider>);
    expect(h1()).toBe('Beta');
  });
  test('switching to another project while delete dialog is open closes the dialog', async () => {
    const screen = await render(<SerupaProvider locale="en-US"><DetailPage project={PROJECT_A} onDelete={() => Promise.resolve()} /></SerupaProvider>);
    await screen.getByRole('tab', { name: 'Settings' }).click();
    await screen.getByRole('button', { name: 'Delete project' }).click();
    await expect.element(screen.getByRole('alertdialog', { name: 'Delete Alpha?' })).toBeVisible();
    await screen.rerender(<SerupaProvider locale="en-US"><DetailPage project={PROJECT_B} onDelete={() => Promise.resolve()} /></SerupaProvider>);
    expect(screen.getByRole('alertdialog').elements()).toHaveLength(0);
  });
  test('closing delete dialog while slow delete rejects does not leave a stale error when reopened', async () => {
    let rejectDelete!: (e: Error) => void;
    const onDelete = vi.fn(() => new Promise<void>((_, r) => { rejectDelete = r; }));
    const screen = await render(
      <SerupaProvider locale="en-US">
        <DetailPage project={{ name: 'Alpha', description: 'First', owner: 'Ana', created: '2026-09-14', tasks: [] }} onDelete={onDelete} />
      </SerupaProvider>,
    );
    await screen.getByRole('tab', { name: 'Settings' }).click();
    await screen.getByRole('button', { name: 'Delete project' }).click();
    const dialog = screen.getByRole('alertdialog', { name: 'Delete Alpha?' });
    await dialog.getByRole('textbox').fill('Alpha');
    await dialog.getByRole('button', { name: 'Delete this project' }).click();
    await expect.poll(() => onDelete.mock.calls.length).toBe(1);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => screen.getByRole('alertdialog').elements().length).toBe(0);
    rejectDelete(new Error('500'));
    await new Promise((r) => setTimeout(r, 50));
    await screen.getByRole('button', { name: 'Delete project' }).click();
    const reopened = screen.getByRole('alertdialog', { name: 'Delete Alpha?' });
    await expect.element(reopened).toBeVisible();
    expect(reopened.getByRole('alert').elements()).toHaveLength(0);
  });

  test('ticking a task done tells the app which one, and the overview counts it', async () => {
    const onTaskDone = vi.fn();
    const screen = await render(<DetailPage onTaskDone={onTaskDone} />);
    const bar = () => latin(screen.getByRole('progressbar', { name: 'Tasks' }).element().getAttribute('aria-valuetext'));
    expect(bar()).toBe('2 of 4 done');
    await userEvent.click(screen.getByRole('tab', { name: 'Tasks' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Review the pricing page' }));
    expect(onTaskDone).toHaveBeenCalledExactlyOnceWith('t3', true);
    await userEvent.click(screen.getByRole('tab', { name: 'Overview' }));
    expect(bar()).toBe('3 of 4 done');
  });
});
