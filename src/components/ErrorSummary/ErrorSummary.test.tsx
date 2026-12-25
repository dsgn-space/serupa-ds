import * as React from 'react';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';
import { THEMES, color, contrast, css } from '../../../tools/test/vitest/helpers';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { Radio, RadioGroup } from '../Radio/Radio';
import { Rating } from '../Rating/Rating';
import { Field, FormErrors } from '../Field/Field';
import { Input } from '../Input/Input';
import { Accordion, AccordionItem } from '../Accordion/Accordion';
import { Tabs, TabList, Tab, TabPanel } from '../Tabs/Tabs';
import { ErrorSummary, type ErrorSummaryItem } from './ErrorSummary';

const el = (id: string) => document.getElementById(id) as HTMLElement;
// Whether the element's line is at the top of the window. Firefox scrolls an inline element's whole line into view, so
// an inline label's own box sits the half-leading below the top there, or lower when a taller field shares its line
// (pass the field as mate: the line then starts at the higher of the two); Chromium puts the box itself at 0.
const atTop = (e: HTMLElement, mate?: HTMLElement) => {
  const r = e.getBoundingClientRect(), lead = Math.max(0, (parseFloat(css(e).lineHeight) - r.height) / 2 || 0);
  if (Math.round(r.top) >= 0 && Math.round(r.top) <= Math.ceil(lead)) return true;
  return !!mate && Math.round(Math.min(r.top, mate.getBoundingClientRect().top)) === 0;
};
const ERRORS: ErrorSummaryItem[] = [
  { field: 'f-name', message: 'Enter your full name' },
  { field: 'f-plan-basic', message: 'Choose a plan' },
];

// A tall form: the summary on top, the fields far below it, so following a link has to scroll.
function Form({ errors = ERRORS, ...p }: { errors?: ErrorSummaryItem[] } & Partial<React.ComponentProps<typeof ErrorSummary>>) {
  return (
    <form noValidate>
      <ErrorSummary id="sum" errors={errors} {...p} />
      <div style={{ height: '150vh' }} />
      <label htmlFor="f-name" id="name-label">Full name</label>
      <input id="f-name" />
      <div style={{ height: '150vh' }} />
      <fieldset>
        <legend id="plan-legend">Plan</legend>
        <label><input type="radio" name="plan" id="f-plan-basic" /> Basic</label>
        <label><input type="radio" name="plan" id="f-plan-pro" /> Pro</label>
      </fieldset>
      <div style={{ height: '150vh' }} />
    </form>
  );
}

describe('ErrorSummary', () => {
  test('a box named by its heading, then a list of links to each field; ref, className and other props reach the box', async () => {
    const ref = React.createRef<HTMLDivElement>();
    await render(<SerupaProvider locale="en"><ErrorSummary id="x" ref={ref} className="extra" data-x="y" autoFocus={false} errors={ERRORS} /></SerupaProvider>);
    const e = el('x'), h = e.querySelector('h2')!;
    expect([e.tagName, e.getAttribute('role'), ref.current === e, e.className, e.dataset.x, e.dataset.component, e.tabIndex]).toEqual(['DIV', 'region', true, 'srp-error-summary extra', 'y', 'error-summary', -1]);
    expect([e.getAttribute('aria-labelledby'), h.textContent]).toEqual([h.id, 'There are 2 problems']);
    expect(e.querySelector('ul')!.getAttribute('role')).toBe('list');   // list-style: none drops the list role in Safari
    expect([...e.querySelectorAll('li > a')].map((a) => [a.getAttribute('href'), a.textContent])).toEqual([['#f-name', 'Enter your full name'], ['#f-plan-basic', 'Choose a plan']]);
  });

  test('each link is underlined as a Link is: a softer 40% of the danger color at rest, the full color at 1px on hover', async () => {
    await render(<ErrorSummary id="u" autoFocus={false} errors={ERRORS} />);
    const a = el('u').querySelector('a')!;
    const look = () => [css(a).textDecorationColor, css(a).textDecorationThickness];
    expect(look()).toEqual([color('color-mix(in srgb, var(--fg-danger) 40%, transparent)'), '1px']);
    await userEvent.hover(a);
    await expect.poll(look).toEqual([css(a).color, '1px']);
    await userEvent.hover(document.body, { position: { x: 5, y: 600 } });
  });

  test('heading: one problem, a title, a level and a description; Indonesian from the provider; nothing with no errors', async () => {
    const screen = await render(<ErrorSummary id="s" autoFocus={false} errors={[ERRORS[0]!]} />);
    expect(el('s').querySelector('h2')!.textContent).toBe('There is a problem');
    await screen.rerender(<ErrorSummary id="s" autoFocus={false} errors={ERRORS} title="Check your booking" headingLevel={3} description="Fix these first." />);
    expect([el('s').querySelector('h3')!.textContent, el('s').querySelector('h3 + div')!.textContent]).toEqual(['Check your booking', 'Fix these first.']);
    await screen.rerender(<SerupaProvider locale="id-ID" labels={idLabels}><ErrorSummary id="s" autoFocus={false} errors={ERRORS} /></SerupaProvider>);
    expect(el('s').querySelector('h2')!.textContent).toBe('Ada 2 masalah');
    await screen.rerender(<ErrorSummary id="s" errors={[]} />);
    expect(el('s')).toBeNull();
  });

  test('takes focus when it appears and when its errors change, not on other renders; autoFocus={false} leaves focus', async () => {
    const screen = await render(<Form errors={[]} />);
    (el('f-name') as HTMLInputElement).focus();
    await screen.rerender(<Form />);
    await expect.poll(() => document.activeElement).toBe(el('sum'));
    (el('f-name') as HTMLInputElement).focus();
    await screen.rerender(<Form description="Same errors, another render" />);
    expect(document.activeElement).toBe(el('f-name'));
    await screen.rerender(<Form errors={[ERRORS[1]!]} />);
    await expect.poll(() => document.activeElement).toBe(el('sum'));
    await screen.rerender(<Form errors={[]} />);
    (el('f-name') as HTMLInputElement).focus();
    await screen.rerender(<Form autoFocus={false} />);
    expect(document.activeElement).toBe(el('f-name'));
  });

  test('GR120: takes focus again when a field\'s message changes (another failed submit), not when the same message renders again', async () => {
    const screen = await render(<Form errors={[ERRORS[0]!]} />);
    await expect.poll(() => document.activeElement).toBe(el('sum'));
    (el('f-name') as HTMLInputElement).focus();
    await screen.rerender(<Form errors={[{ field: ERRORS[0]!.field, message: 'A new message about the same field' }]} />);
    await expect.poll(() => document.activeElement).toBe(el('sum'));
    (el('f-name') as HTMLInputElement).focus();
    await screen.rerender(<Form errors={[{ field: ERRORS[0]!.field, message: 'A new message about the same field' }]} />);
    expect(document.activeElement).toBe(el('f-name'));
    await screen.rerender(<Form errors={[{ field: ERRORS[0]!.field, message: <span>An element message</span> }]} />);
    await expect.poll(() => document.activeElement).toBe(el('sum'));
  });

  test('a link still moves focus where there is no scrollIntoView (jsdom, where apps run unit tests) (L8E46)', async () => {
    await render(<Form autoFocus={false} />);
    const own = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView')!;
    Object.defineProperty(Element.prototype, 'scrollIntoView', { value: undefined, configurable: true, writable: true });
    try {
      el('sum').querySelector('a')!.click();
      expect(document.activeElement).toBe(el('f-name'));
    } finally { Object.defineProperty(Element.prototype, 'scrollIntoView', own); }
  });

  test("a link focuses its field and scrolls its label (a radio's legend) to the top; a field that isn't there is a plain link", async () => {
    await render(<Form autoFocus={false} errors={[...ERRORS, { field: 'nowhere', message: 'Missing' }]} />);
    const links = [...el('sum').querySelectorAll('a')];
    await userEvent.click(links[0]!);
    expect(document.activeElement).toBe(el('f-name'));
    await expect.poll(() => atTop(el('name-label'), el('f-name'))).toBe(true);
    window.scrollTo(0, 0);
    await userEvent.click(links[1]!);
    expect(document.activeElement).toBe(el('f-plan-basic'));
    await expect.poll(() => atTop(el('plan-legend'))).toBe(true);
    window.scrollTo(0, 0);
    await userEvent.click(links[2]!);
    expect(location.hash).toBe('#nowhere');
    history.replaceState(null, '', location.pathname + location.search);
  });

  test('GR54: when it takes focus, the Fields in its form don\'t also say their new errors; a Field elsewhere still does', async () => {
    const said: string[] = [];
    const seen = new MutationObserver(() => { const t = document.querySelector('[data-srp-announcer]')?.textContent; if (t) said.push(t); });
    seen.observe(document.body, { subtree: true, childList: true, characterData: true });
    const Form = ({ failed, other }: { failed: boolean; other?: string }) => <>
      <form>
        <ErrorSummary errors={failed ? [{ field: 'g-name', message: 'Enter a name' }, { field: 'g-city', message: 'Choose a city' }] : []} />
        <Field label="Name" error={failed ? 'Enter a name' : undefined}><Input id="g-name" /></Field>
        <Field label="City" error={failed ? 'Choose a city' : undefined}><Input id="g-city" /></Field>
      </form>
      <Field label="Note" error={other}><Input id="g-note" /></Field>
    </>;
    const screen = await render(<Form failed={false} />);
    await screen.rerender(<Form failed />);
    await expect.poll(() => (document.activeElement as HTMLElement).dataset.component).toBe('error-summary');
    await new Promise((r) => setTimeout(r, 400));
    expect(said.filter((t) => /Enter a name|Choose a city/.test(t))).toEqual([]);
    await screen.rerender(<Form failed other="Too long" />);
    await expect.poll(() => said.at(-1)).toBe('Too long');
    seen.disconnect();
  });

  test('a danger tint behind it, as a danger Alert has; its text and links read 4.5:1 on it in every theme', async () => {
    await render(<ErrorSummary id="c" autoFocus={false} errors={ERRORS} />);
    for (const th of THEMES) {
      document.documentElement.setAttribute('data-theme', th);
      const bg = css(el('c')).backgroundColor;
      expect([th, bg]).toEqual([th, color('var(--danger-subtle)')]);
      expect(contrast(css(el('c')).color, bg), th).toBeGreaterThanOrEqual(4.5);
      expect(contrast(css(el('c').querySelector('a')).color, bg), th + ' link').toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('ErrorSummary links to a group root (GR15)', () => {
  test("a link to a RadioGroup or a Rating by its id focuses the checked radio, else the group's first", async () => {
    await render(<div>
      <ErrorSummary errors={[{ field: 'gr15-plan', message: 'Choose a plan' }, { field: 'gr15-size', message: 'Choose a size' }, { field: 'gr15-stars', message: 'Rate your stay' }]} autoFocus={false} />
      <RadioGroup id="gr15-plan" aria-label="Plan" defaultValue="pro"><Radio value="free">Free</Radio><Radio value="pro">Pro</Radio></RadioGroup>
      <RadioGroup id="gr15-size" aria-label="Size"><Radio value="s" disabled>Small</Radio><Radio value="m">Medium</Radio></RadioGroup>
      <Rating id="gr15-stars" aria-label="Your stay" />
    </div>);
    const link = (n: number) => document.querySelectorAll<HTMLAnchorElement>('a[href^="#gr15"]')[n]!;
    await userEvent.click(link(0));
    expect((document.activeElement as HTMLInputElement).value).toBe('pro');
    await userEvent.click(link(1));
    expect((document.activeElement as HTMLInputElement).value).toBe('m');
    await userEvent.click(link(2));
    expect(el('gr15-stars').contains(document.activeElement) && document.activeElement !== el('gr15-stars')).toBe(true);
  });

  test("a link to a RadioGroup in a fieldset scrolls the group's legend (the question) to the top, as a link to a radio does (L8E56)", async () => {
    await render(<form noValidate>
      <ErrorSummary errors={[{ field: 'l56-plan', message: 'Choose a plan' }]} autoFocus={false} />
      <div style={{ height: '150vh' }} />
      <fieldset>
        <legend id="l56-legend">Plan</legend>
        <p style={{ margin: 0, height: '40px' }}>Prices are per month.</p>
        <RadioGroup id="l56-plan" aria-labelledby="l56-legend"><Radio value="free">Free</Radio><Radio value="pro">Pro</Radio></RadioGroup>
      </fieldset>
      <div style={{ height: '150vh' }} />
    </form>);
    await userEvent.click(document.querySelector<HTMLAnchorElement>('a[href="#l56-plan"]')!);
    expect((document.activeElement as HTMLInputElement).value).toBe('free');
    await expect.poll(() => atTop(el('l56-legend'))).toBe(true);
    window.scrollTo(0, 0);
  });
});

describe('ErrorSummary links to a field that is hidden until found (L8E98)', () => {
  test('a link to a field in a closed AccordionItem, or on another tab, opens the item (selects the tab) and focuses the field; it did nothing', async () => {
    await render(<>
      <ErrorSummary autoFocus={false} errors={[{ field: 'l8e98-email', message: 'Enter your email' }, { field: 'l8e98-city', message: 'Enter your city' }]} />
      <Accordion><AccordionItem value="contact" title="Contact"><label htmlFor="l8e98-email">Email</label><input id="l8e98-email" /></AccordionItem></Accordion>
      <Tabs defaultValue="one"><TabList aria-label="Steps"><Tab value="one">One</Tab><Tab value="two">Two</Tab></TabList>
        <TabPanel value="one">First</TabPanel><TabPanel value="two"><label htmlFor="l8e98-city">City</label><input id="l8e98-city" /></TabPanel></Tabs>
    </>);
    const links = document.querySelectorAll<HTMLAnchorElement>('a[href^="#l8e98"]');
    await userEvent.click(links[0]!);
    await expect.poll(() => document.activeElement?.id).toBe('l8e98-email');
    expect(document.querySelector('[aria-expanded]')!.getAttribute('aria-expanded')).toBe('true');
    await userEvent.click(links[1]!);
    await expect.poll(() => document.activeElement?.id).toBe('l8e98-city');
    expect(document.querySelectorAll('[role="tab"]')[1]!.getAttribute('aria-selected')).toBe('true');
  });
});

describe('ErrorSummary inside FormErrors', () => {
  function Form({ errors }: { errors: Record<string, string> | null }) {
    return <FormErrors errors={errors}>
      <button type="button" id="fes-submit">Send</button>
      <ErrorSummary />
      <Field label="Email"><Input name="email" /></Field>
      <Field id="fes-name" label="Name"><Input name="name" /></Field>
    </FormErrors>;
  }
  test('with no errors of its own it lists the messages still showing, each linking to its control, and takes focus for each new errors object but not when one clears', async () => {
    const screen = await render(<Form errors={null} />);
    expect(document.querySelector('[data-component="error-summary"]')).toBeNull();
    document.getElementById('fes-submit')!.focus();
    await screen.rerender(<Form errors={{ email: 'That email is taken', name: 'Enter your name' }} />);
    const box = document.querySelector('[data-component="error-summary"]') as HTMLElement;
    const links = () => [...box.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')]);
    const email = document.querySelector('input[name="email"]') as HTMLInputElement;
    expect(links()).toEqual([['That email is taken', '#' + email.id], ['Enter your name', '#fes-name']]);
    expect(document.activeElement).toBe(box);
    await userEvent.click(box.querySelector('a') as HTMLAnchorElement);
    expect(document.activeElement).toBe(email);
    await userEvent.type(email, 'x');
    expect(links()).toEqual([['Enter your name', '#fes-name']]);
    expect(document.activeElement).toBe(email);
    await screen.rerender(<Form errors={{ email: 'That email is taken', name: 'Enter your name' }} />);
    expect(links()).toHaveLength(2);
    expect(document.activeElement).toBe(box);
  });
});


describe('an empty title', () => {
  test("'' or false is no title: the heading says how many problems there are, as with none, rather than being empty", async () => {
    const r = await render(<ErrorSummary title="" autoFocus={false} errors={[{ field: 'name', message: 'Enter your name' }]} />);
    await expect.element(r.getByRole('heading', { level: 2 })).toHaveTextContent('There is a problem');
    await r.rerender(<ErrorSummary title={false} autoFocus={false} errors={[{ field: 'name', message: 'Enter your name' }]} />);
    await expect.element(r.getByRole('heading', { level: 2 })).toHaveTextContent('There is a problem');
  });
});

test('its title and links are 14px, as an Alert\'s, in a 1px soft border; several errors take a bullet each, one takes none', async () => {
  await render(<><ErrorSummary id="many" autoFocus={false} errors={ERRORS} /><ErrorSummary id="one" autoFocus={false} errors={ERRORS.slice(0, 1)} /></>);
  const title = css(el('many').querySelector('h2')), link = css(el('many').querySelector('a')), box = css(el('many'));
  expect([title.fontSize, title.fontWeight, link.fontSize, box.borderTopWidth, box.borderTopLeftRadius]).toEqual(['14px', '600', '14px', '1px', '8px']);
  const list = (id: string) => el(id).querySelector('ul')!;
  expect([css(list('many')).listStyleType, css(list('one')).listStyleType]).toEqual(['disc', 'none']);
  expect(getComputedStyle(list('many').querySelector('li')!, '::marker').color).toBe(link.color);
  expect(list('many').querySelector('a')!.getBoundingClientRect().left).toBeGreaterThan(list('one').querySelector('a')!.getBoundingClientRect().left);
});

describe('ErrorSummary: Gemini, 25 December (the kind of SaveStatus BUG-017)', () => {
  test('an empty description draws no empty box', async () => {
    await render(<SerupaProvider locale="en-US"><ErrorSummary id="g-s" errors={[{ field: 'x', message: 'Enter a name' }]} description="" /><ErrorSummary id="g-t" errors={[{ field: 'x', message: 'Enter a name' }]} /><input id="x" /></SerupaProvider>);
    expect(el('g-s').querySelectorAll('*').length).toBe(el('g-t').querySelectorAll('*').length);
  });
});
