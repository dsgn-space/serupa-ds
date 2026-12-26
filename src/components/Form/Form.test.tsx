import * as React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';
import * as z from 'zod';
import * as v from 'valibot';
import { SerupaProvider } from '../../internal/provider';
import { idLabels } from '../../internal/labels';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { Field } from '../Field/Field';
import { FieldList } from '../FieldList/FieldList';
import { Input } from '../Input/Input';
import { NumberInput } from '../NumberInput/NumberInput';
import { PasswordInput } from '../PasswordInput/PasswordInput';
import { Select } from '../Select/Select';
import { TimePicker } from '../TimePicker/TimePicker';
import { DateField } from '../DateField/DateField';
import { PhoneInput } from '../PhoneInput/PhoneInput';
import { Rating } from '../Rating/Rating';
import { Tab, TabList, TabPanel, Tabs } from '../Tabs/Tabs';
import { Form, useForm, useFormValue, type FormHandle } from './Form';
import { FormStep, FormSteps } from './FormSteps';

const el = (id: string) => document.getElementById(id) as HTMLInputElement;
const active = () => document.activeElement as HTMLElement;
// The message the control is described by as its error (aria-errormessage), as a screen reader finds it.
const errorOf = (id: string) => { const m = el(id).getAttribute('aria-errormessage'); return (m && document.getElementById(m)?.textContent) || null; };
const summary = () => document.querySelector<HTMLElement>('[data-component="error-summary"]');
const links = () => Array.from(document.querySelectorAll('[data-component="error-summary"] a'), (a) => [a.getAttribute('href'), a.textContent]);
const tick = () => new Promise((r) => { setTimeout(r, 0); });

const SignUp = z.object({
  name: z.string().min(1, 'Enter your full name'),
  email: z.email('Enter an email address like name@example.com'),
  age: z.string().min(1, 'Enter your age').transform(Number).pipe(z.number().int().min(18, 'You must be 18 or over')),
  terms: z.literal(true, 'Agree to the terms to go on'),
});

function SignUpForm(props: Partial<React.ComponentProps<typeof Form<typeof SignUp>>>) {
  return (
    <SerupaProvider locale="en">
      <Form id="f" schema={SignUp} {...props}>
        <Field label="Full name"><Input id="name" name="name" /></Field>
        <Field label="Email"><Input id="email" name="email" type="email" /></Field>
        <Field label="Age"><Input id="age" name="age" inputMode="numeric" /></Field>
        <Field><Checkbox id="terms" name="terms">I agree to the terms</Checkbox></Field>
        <Button id="send" type="submit">Create account</Button>
      </Form>
    </SerupaProvider>
  );
}
const fillAll = async () => {
  await userEvent.type(el('name'), 'Ani Wijaya');
  await userEvent.type(el('email'), 'ani@example.com');
  await userEvent.type(el('age'), '30');
  await userEvent.click(el('terms'));
};

afterEach(() => { document.title = ''; window.localStorage.clear(); });

describe('Form', () => {
  test('a field named after an object\'s own method ("toString") starts valid, with no message, in a Form and with defaultValues', async () => {
    const errors = vi.spyOn(console, 'error');
    await render(<Form id="ts" defaultValues={{ other: 'x' }}><Field label="Method" name="toString"><Input name="toString" /></Field></Form>);
    const input = document.querySelector('input[name="toString"]') as HTMLInputElement;
    expect([input.getAttribute('aria-invalid'), input.value, input.getAttribute('aria-errormessage')]).toEqual([null, '', null]);
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  test('a <form> that leaves checking to the schema; ref, className and other props reach it', async () => {
    const ref = React.createRef<HTMLFormElement>();
    await render(<Form id="x" ref={ref} className="extra" data-x="y" aria-label="Profile">Hello</Form>);
    const e = el('x') as unknown as HTMLFormElement;
    expect([e.tagName, e.noValidate, ref.current === e, e.className, e.dataset.x, e.dataset.component, e.getAttribute('aria-label')]).toEqual(['FORM', true, true, 'srp-form extra', 'y', 'form', 'Profile']);
  });

  test('a field is checked when it is left, not while it is typed in; then again as it changes, until it is right', async () => {
    await render(<SignUpForm />);
    await userEvent.type(el('email'), 'ani@');
    await tick();
    expect(errorOf('email')).toBe(null);
    await userEvent.tab();
    await expect.poll(() => errorOf('email')).toBe('Enter an email address like name@example.com');
    expect(el('email').getAttribute('aria-invalid')).toBe('true');
    expect(errorOf('name')).toBe(null);   // fields not yet visited say nothing
    await userEvent.click(el('email'));
    await userEvent.type(el('email'), 'example.com');
    await expect.poll(() => errorOf('email')).toBe(null);
    expect(el('email').getAttribute('aria-invalid')).toBe(null);
  });

  test('submit: every problem on its field and in a summary at the top, in the fields’ order, which takes focus; the title says Error', async () => {
    const onSubmit = vi.fn();
    document.title = 'Sign up';
    await render(<SignUpForm onSubmit={onSubmit} />);
    await userEvent.type(el('age'), '12');
    await userEvent.click(el('send'));
    await expect.poll(() => links()).toEqual([
      ['#name', 'Enter your full name'], ['#email', 'Enter an email address like name@example.com'],
      ['#age', 'You must be 18 or over'], ['#terms', 'Agree to the terms to go on'],
    ]);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(active()).toBe(summary());
    expect(summary()!.querySelector('h2')!.textContent).toBe('There are 4 problems');
    expect(document.title).toBe('Error: Sign up');
    expect([errorOf('name'), errorOf('terms')]).toEqual(['Enter your full name', 'Agree to the terms to go on']);
    // A link moves focus to its field; fixing a field takes it off the list as it's typed.
    await userEvent.click(summary()!.querySelector('a')!);
    expect(active()).toBe(el('name'));
    await userEvent.type(el('name'), 'Ani');
    await expect.poll(() => links().length).toBe(3);
    expect(active()).toBe(el('name'));   // the summary doesn't take focus back while people fix things
  });

  test('a submit that passes gets the schema’s output, typed; the submit button is loading until onSubmit settles; the title goes back', async () => {
    let finish = () => {};
    const onSubmit = vi.fn((_values: z.output<typeof SignUp>) => new Promise<void>((r) => { finish = r; }));
    document.title = 'Sign up';
    await render(<SignUpForm onSubmit={onSubmit} />);
    await userEvent.click(el('send'));
    await expect.poll(() => document.title).toBe('Error: Sign up');
    await fillAll();
    await userEvent.click(el('send'));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit.mock.calls[0]![0]).toEqual({ name: 'Ani Wijaya', email: 'ani@example.com', age: 30, terms: true });
    expect(summary()).toBe(null);
    expect(document.title).toBe('Sign up');
    await expect.poll(() => el('send').getAttribute('aria-busy') === 'true' || el('send').className.includes('loading')).toBe(true);
    (el('f') as unknown as HTMLFormElement).requestSubmit();   // a second submit sends nothing twice
    await tick();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    finish();
    await expect.poll(() => (el('f') as unknown as HTMLFormElement).getAttribute('aria-busy')).toBe(null);
  });

  test('the server’s errors go on their fields and in the summary; a message for the whole form shows in an alert; editing a field takes its error away', async () => {
    const onSubmit = vi.fn(async () => ({ errors: { email: 'That email already has an account' }, message: 'Nothing was sent' }));
    await render(<SignUpForm onSubmit={onSubmit} />);
    await fillAll();
    await userEvent.click(el('send'));
    await expect.poll(() => errorOf('email')).toBe('That email already has an account');
    expect(links()).toEqual([['#email', 'That email already has an account']]);
    expect(document.querySelector('[role="alert"]')!.textContent).toContain('Nothing was sent');
    await userEvent.type(el('email'), 'x');
    await expect.poll(() => errorOf('email')).toBe(null);
  });

  test('errors from a form action, by name, with FieldList’s bracketed names', async () => {
    function Page() {
      const [errors, setErrors] = React.useState<Record<string, string> | null>(null);
      return <Form errors={errors}>
        <Field label="City"><Input id="c0" name="addresses[0].city" /></Field>
        <button id="go" type="button" onClick={() => { setErrors({ 'addresses.0.city': 'We don’t deliver there yet' }); }}>Answer</button>
      </Form>;
    }
    await render(<Page />);
    await userEvent.click(el('go'));
    await expect.poll(() => errorOf('c0')).toBe('We don’t deliver there yet');
    expect(active()).toBe(summary());
  });

  test('errors and a message it starts with show from the first render', async () => {
    await render(<Form errors={{ name: 'Enter a name' }} message="Nothing was sent"><Field label="Name"><Input id="n" name="name" /></Field></Form>);
    expect(errorOf('n')).toBe('Enter a name');
    expect(links()).toEqual([['#n', 'Enter a name']]);
    expect(document.querySelector('[role="alert"]')!.textContent).toContain('Nothing was sent');
  });

  test('checks: "Checking…" while one runs, its message once it answers, and a newer value cancels the older check', async () => {
    const seen: string[] = [];
    const checks = { username: (value: unknown, { signal }: { signal: AbortSignal }) => new Promise<string | null>((r) => {
      seen.push(String(value));
      setTimeout(() => { if (!signal.aborted) r(value === 'ani' ? 'That username is taken' : null); }, 50);
    }) };
    await render(<SerupaProvider locale="en"><Form schema={z.object({ username: z.string().min(3, 'Use 3 letters or more') })} checks={checks}>
      <Field label="Username"><Input id="u" name="username" /></Field>
      <Field label="Bio"><Input id="b" name="bio" /></Field>
    </Form></SerupaProvider>);
    await userEvent.type(el('u'), 'an');
    await userEvent.tab();
    await expect.poll(() => errorOf('u')).toBe('Use 3 letters or more');
    expect(seen).toEqual([]);   // no check until the schema passes
    await userEvent.click(el('u'));
    await userEvent.type(el('u'), 'i');
    await expect.poll(() => el('u').closest('[data-component="field"]')!.textContent).toContain('Checking…');
    await expect.poll(() => errorOf('u')).toBe('That username is taken');
    await userEvent.type(el('u'), 'ta');
    await expect.poll(() => errorOf('u')).toBe(null);
    await expect.poll(() => seen).toContain('anita');
    expect(seen).not.toContain('anit');   // typing waits for a pause before checking
  });

  test('a value the schema refuses cancels the check still waiting for a pause (bug hunt C13)', async () => {
    const seen: string[] = [];
    const checks = { username: (value: unknown) => { seen.push(String(value)); return Promise.resolve(null); } };
    await render(<SerupaProvider locale="en"><Form schema={z.object({ username: z.string().min(3, 'Use 3 letters or more') })} checks={checks}>
      <Field label="Username"><Input id="c13" name="username" /></Field>
    </Form></SerupaProvider>);
    await userEvent.type(el('c13'), 'an');
    await userEvent.tab();
    await expect.poll(() => errorOf('c13')).toBe('Use 3 letters or more');
    await userEvent.click(el('c13'));
    await userEvent.type(el('c13'), 'i');   // valid: a check waits for a pause
    await userEvent.clear(el('c13'));       // invalid again before it runs
    await new Promise((r) => setTimeout(r, 900));
    expect(seen).toEqual([]);
  });

  test('discardDraft starts over: no edit reported, no message on a field nobody touched, no form message (bug hunt C14)', async () => {
    let api: FormHandle | null = null;
    const edits: unknown[] = [];
    function Grab() { api = useForm(); return null; }
    await render(<SerupaProvider locale="en"><Form draft="c14" schema={z.object({ email: z.email('Enter a valid email') })} onEdit={(v) => edits.push(v)}>
      <Grab /><Field label="Email"><Input id="c14" name="email" /></Field>
    </Form></SerupaProvider>);
    await userEvent.type(el('c14'), 'x');
    await userEvent.tab();
    await expect.poll(() => errorOf('c14')).toBe('Enter a valid email');
    await React.act(async () => { api!.setErrors({}, 'Submission failed'); });
    edits.length = 0;
    await React.act(async () => { api!.discardDraft(); });
    await new Promise((r) => setTimeout(r, 300));
    expect([edits.length, errorOf('c14'), document.body.textContent?.includes('Submission failed')]).toEqual([0, null, false]);
    window.localStorage.clear();
  });

  test('the form\'s own onReset, onInput, onChange and onBlur run beside its handling (bug hunt C12)', async () => {
    const got: string[] = [];
    await render(<Form onReset={() => got.push('reset')} onInput={() => got.push('input')} onChange={() => got.push('change')} onBlur={() => got.push('blur')}>
      <Field label="Name"><Input id="c12" name="name" /></Field><Button id="c12r" type="reset">Reset</Button>
    </Form>);
    await userEvent.type(el('c12'), 'a');
    await userEvent.click(el('c12r'));
    expect(['reset', 'input', 'change', 'blur'].filter((k) => got.includes(k))).toEqual(['reset', 'input', 'change', 'blur']);
  });

  test('defaultValues fill the fields; values come back nested, FieldList rows as an array; a row added later starts empty', async () => {
    const onSubmit = vi.fn();
    await render(<SerupaProvider locale="en"><Form onSubmit={onSubmit} defaultValues={{ name: 'Ani', news: true, plan: 'pro', addresses: [{ city: 'Bandung' }] }}>
      <Field label="Name"><Input id="n" name="name" /></Field>
      <Field><Checkbox id="news" name="news">Send me news</Checkbox></Field>
      <Field label="Plan"><Select id="plan" name="plan"><option value="free">Free</option><option value="pro">Pro</option></Select></Field>
      <FieldList label="Addresses" name="addresses" itemLabel={(i) => 'Address ' + (i + 1)} addLabel="Add another address" newItem={() => ({ city: '' })} defaultValue={[{ city: 'Bandung' }]}>
        {(_row, { name, index }) => <Field label="City"><Input id={'city' + index} name={name('city')} /></Field>}
      </FieldList>
      <Button id="send" type="submit">Save</Button>
    </Form></SerupaProvider>);
    expect([el('n').value, el('news').checked, el('plan').value, el('city0').value]).toEqual(['Ani', true, 'pro', 'Bandung']);
    await userEvent.click(Array.from(document.querySelectorAll('button')).find((b) => b.textContent === 'Add another address')!);
    expect(el('city1').value).toBe('');
    await userEvent.type(el('city1'), 'Jakarta');
    await userEvent.click(el('send'));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit.mock.calls[0]![0]).toEqual({ name: 'Ani', news: true, plan: 'pro', addresses: [{ city: 'Bandung' }, { city: 'Jakarta' }] });
  });

  test('a control named after an object’s machinery sets nothing on any object', async () => {
    const onSubmit = vi.fn();
    await render(<Form onSubmit={onSubmit} defaultValues={{ ['__proto__']: { hacked: 'yes' } }}>
      <input name="__proto__.polluted" defaultValue="yes" aria-label="x" />
      <input name="constructor.prototype.polluted" defaultValue="yes" aria-label="y" />
      <input name="a.b" defaultValue="ok" aria-label="z" />
      <button id="send" type="submit">Send</button>
    </Form>);
    await userEvent.click(el('send'));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit.mock.calls[0]![0]).toEqual({ a: { b: 'ok' } });
    expect(({} as Record<string, unknown>).polluted).toBe(undefined);
    expect(({} as Record<string, unknown>).hacked).toBe(undefined);
  });

  test('useFormValue: a field that depends on another shows as that one changes; a hidden input a component sets counts too', async () => {
    function Region() {
      const country = useFormValue<string>('country');
      return country === 'ID' ? <Field label="Province"><Input id="prov" name="province" /></Field> : null;
    }
    function Seen() { return <output id="qty">{String(useFormValue('qty'))}</output>; }
    await render(<SerupaProvider locale="en"><Form>
      <Field label="Country"><Select id="country" name="country"><option value="">Choose</option><option value="ID">Indonesia</option></Select></Field>
      <Region />
      <Field label="Quantity"><NumberInput id="qty-in" name="qty" defaultValue={1} /></Field>
      <Seen />
    </Form></SerupaProvider>);
    expect(el('prov')).toBe(null);
    await userEvent.selectOptions(el('country'), 'ID');
    await expect.poll(() => el('prov')).not.toBe(null);
    await userEvent.click(el('qty-in'));
    await userEvent.keyboard('{ArrowUp}');
    await expect.poll(() => el('qty').textContent).toBe('2');
  });

  test('draft: the answers are kept in the browser as people type (never a password), come back with the form, and go once it is sent', async () => {
    const onSubmit = vi.fn();
    const Page = () => <SerupaProvider locale="en"><Form draft="signup" onSubmit={onSubmit}>
      <Field label="Name"><Input id="n" name="name" /></Field>
      <Field label="Password"><PasswordInput id="p" name="password" /></Field>
      <Button id="send" type="submit">Send</Button>
    </Form></SerupaProvider>;
    const first = await render(<Page />);
    await userEvent.type(el('n'), 'Ani');
    await userEvent.type(el('p'), 'secret');
    await expect.poll(() => window.localStorage.getItem('serupa-form-draft:signup')).toContain('Ani');
    expect(window.localStorage.getItem('serupa-form-draft:signup')).not.toContain('secret');
    // Shown as text (Show password), it is still a password: still never kept.
    await userEvent.click(page.getByRole('button', { name: 'Show password' }));
    expect(el('p').type).toBe('text');
    await userEvent.type(el('n'), 'ka');
    await userEvent.type(el('p'), 'shown');
    await expect.poll(() => window.localStorage.getItem('serupa-form-draft:signup')).toContain('Anika');
    expect(window.localStorage.getItem('serupa-form-draft:signup')).not.toContain('secret');
    await first.unmount();
    await render(<Page />);
    await expect.poll(() => el('n').value).toBe('Anika');
    expect(el('p').value).toBe('');
    await userEvent.click(el('send'));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(window.localStorage.getItem('serupa-form-draft:signup')).toBe(null);
  });

  test('draft: a form nobody has typed in keeps no draft and says nothing is saved', async () => {
    let api: FormHandle | null = null;
    const Probe = () => { api = useForm(); return null; };
    await render(<SerupaProvider locale="en"><Form draft="untouched" onSubmit={() => {}}>
      <Field label="Name"><Input id="u" name="name" /></Field>
      <Probe />
    </Form></SerupaProvider>);
    await new Promise((r) => { window.setTimeout(r, 900); });   // past the 600ms a draft waits for
    expect(window.localStorage.getItem('serupa-form-draft:untouched')).toBe(null);
    expect(api!.draftSavedAt).toBe(null);
  });

  test('warnUnsaved: leaving the page asks first while there are changes, and not once they are sent', async () => {
    await render(<Form warnUnsaved onSubmit={() => {}}>
      <Field label="Name"><Input id="n" name="name" /></Field>
      <button id="send" type="submit">Send</button>
    </Form>);
    const leave = () => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; };
    await tick();
    expect(leave()).toBe(false);
    await userEvent.type(el('n'), 'Ani');
    await expect.poll(leave).toBe(true);
    await userEvent.click(el('send'));
    await expect.poll(leave).toBe(false);
  });

  test('onUnsavedChanges: told when the form gets changes and when it has none again', async () => {
    const onUnsavedChanges = vi.fn();
    await render(<Form onUnsavedChanges={onUnsavedChanges} defaultValues={{ name: 'Ani' }}><Field label="Name"><Input id="n" name="name" /></Field></Form>);
    await userEvent.type(el('n'), 'ta');
    await expect.poll(() => onUnsavedChanges.mock.calls).toEqual([[true]]);
    await userEvent.keyboard('{Backspace}{Backspace}');
    await expect.poll(() => onUnsavedChanges.mock.calls).toEqual([[true], [false]]);
  });

  test('onEdit: given the values, nested by name, as a field changes', async () => {
    const onEdit = vi.fn();
    await render(<Form onEdit={onEdit}><Field label="City"><Input id="c" name="address.city" /></Field></Form>);
    await userEvent.type(el('c'), 'Ubud');
    await expect.poll(() => onEdit.mock.lastCall).toEqual([{ address: { city: 'Ubud' } }]);
  });

  test('editing away the last server error ends the failed submit: the title loses "Error:"', async () => {
    document.title = 'Sign up';
    await render(<SerupaProvider locale="en"><Form onSubmit={() => ({ errors: { name: 'That name is taken' } })}>
      <Field label="Name"><Input id="n" name="name" defaultValue="Ani" /></Field>
      <button id="go" type="submit">Send</button>
    </Form></SerupaProvider>);
    await userEvent.click(el('go'));
    await expect.poll(() => document.title).toBe('Error: Sign up');
    await userEvent.type(el('n'), 'ta');
    await expect.poll(() => errorOf('n')).toBe(null);
    await expect.poll(() => document.title).toBe('Sign up');
    expect(summary()).toBe(null);
  });

  test('onSubmit that answers with form.setErrors keeps the form dirty and its draft, as an answer with errors does', async () => {
    let api: FormHandle | null = null;
    function Spy() { api = useForm(); return <output id="dirty">{String(api.dirty)}</output>; }
    await render(<SerupaProvider locale="en"><Form draft="taken" onSubmit={(_v, form) => { form.setErrors({ name: 'That name is taken' }); }}>
      <Field label="Name"><Input id="n" name="name" /></Field>
      <button id="go" type="submit">Send</button>
      <Spy />
    </Form></SerupaProvider>);
    await userEvent.type(el('n'), 'Ani');
    await expect.poll(() => window.localStorage.getItem('serupa-form-draft:taken')).not.toBe(null);
    await userEvent.click(el('go'));
    await expect.poll(() => errorOf('n')).toBe('That name is taken');
    await tick();
    expect([api!.dirty, window.localStorage.getItem('serupa-form-draft:taken') != null]).toEqual([true, true]);
  });

  test('validate(names) takes away the old message of a field among them that now passes', async () => {
    let api: FormHandle | null = null;
    function Spy() { api = useForm(); return null; }
    await render(<SerupaProvider locale="en"><Form schema={z.object({ a: z.string().min(1, 'Enter A'), b: z.string().min(1, 'Enter B') })}>
      <Field label="A"><Input id="a" name="a" /></Field>
      <Field label="B"><Input id="b" name="b" /></Field>
      <Spy />
    </Form></SerupaProvider>);
    await tick();
    await React.act(async () => { await api!.validate(['a', 'b']); });
    await expect.poll(() => errorOf('a')).toBe('Enter A');
    el('a').value = 'x'; el('a').dispatchEvent(new Event('input', { bubbles: true }));
    await React.act(async () => { await api!.validate(['a', 'b']); });
    await expect.poll(() => errorOf('a')).toBe(null);
    expect(errorOf('b')).toBe('Enter B');
  });

  test('a form reset stops the checks waiting or running: "Checking…" goes and the old check never answers', async () => {
    let signal: AbortSignal | null = null;
    const checks = { username: (_v: unknown, o: { signal: AbortSignal }) => { signal = o.signal; return new Promise<null>(() => {}); } };
    await render(<SerupaProvider locale="en"><Form checks={checks}>
      <Field label="Username"><Input id="u" name="username" /></Field>
      <button id="other" type="button">Other</button>
    </Form></SerupaProvider>);
    await userEvent.type(el('u'), 'ani');
    await userEvent.click(el('other'));
    await expect.poll(() => signal).not.toBe(null);
    await expect.poll(() => document.body.textContent).toContain('Checking');
    (el('u').form as HTMLFormElement).reset();
    await expect.poll(() => document.body.textContent).not.toContain('Checking');
    expect(signal!.aborted).toBe(true);
  });

  test('useForm: dirty, validate and setErrors from inside the form', async () => {
    let api: FormHandle | null = null;
    function Spy() { api = useForm(); return <output id="dirty">{String(api.dirty)}</output>; }
    await render(<SerupaProvider locale="en"><Form schema={z.object({ name: z.string().min(1, 'Enter a name') })}>
      <Field label="Name"><Input id="n" name="name" /></Field>
      <Spy />
    </Form></SerupaProvider>);
    await tick();
    expect(el('dirty').textContent).toBe('false');
    let ok = true;
    await React.act(async () => { ok = await api!.validate(['name']); });
    expect(ok).toBe(false);
    await expect.poll(() => errorOf('n')).toBe('Enter a name');
    await userEvent.type(el('n'), 'A');
    await expect.poll(() => el('dirty').textContent).toBe('true');
    await React.act(async () => { api!.setErrors({ name: 'Taken' }); });
    await expect.poll(() => errorOf('n')).toBe('Taken');
  });

  test('useForm: values (a group of checkboxes, radios, a multiple select), submit with its checks, reset and discardDraft; a check that fails to answer lets the value through; a file stays out of the draft', async () => {
    let api: FormHandle | null = null;
    function Spy() { api = useForm(); return null; }
    const onSubmit = vi.fn();
    const checks = { code: (value: unknown) => (value === 'down' ? Promise.reject(new Error('offline')) : value === 'slow' ? new Promise<null>(() => {}) : value === 'taken' ? 'That code is taken' : null) };
    const Page = () => <SerupaProvider locale="en"><Form draft="extras" onSubmit={onSubmit} checks={checks}>
      <Field label="Code"><Input id="code" name="code" defaultValue="taken" /></Field>
      <fieldset><legend>Tags</legend>
        <label><input type="checkbox" id="t1" name="tags" value="a" defaultChecked /> A</label>
        <label><input type="checkbox" id="t2" name="tags" value="b" /> B</label>
      </fieldset>
      <fieldset><legend>Size</legend>
        <label><input type="radio" id="s1" name="size" value="s" /> S</label>
        <label><input type="radio" id="s2" name="size" value="m" /> M</label>
      </fieldset>
      <label>Days <select id="days" name="days" multiple defaultValue={['mon', 'tue']}><option value="mon">Mon</option><option value="tue">Tue</option><option value="wed">Wed</option></select></label>
      <label>Photo <input id="photo" type="file" name="photo" /></label>
      <Spy />
    </Form></SerupaProvider>;
    const first = await render(<Page />);
    await tick();
    expect(api!.values()).toMatchObject({ code: 'taken', tags: ['a'], size: undefined, days: ['mon', 'tue'] });
    await userEvent.click(el('s2'));
    expect(api!.values()).toMatchObject({ size: 'm' });
    // Submit runs the checks for fields the schema passed.
    await React.act(async () => { api!.submit(); });
    await expect.poll(() => errorOf('code')).toBe('That code is taken');
    expect(onSubmit).not.toHaveBeenCalled();
    // A check that can't answer (offline) doesn't block the form.
    await userEvent.clear(el('code'));
    await userEvent.type(el('code'), 'down');
    await React.act(async () => { api!.submit(); });
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    // Changes are kept as a draft, never the file; reset puts the defaults back and clears the messages.
    await userEvent.upload(el('photo'), new File(['x'], 'me.png', { type: 'image/png' }));
    await userEvent.click(el('t2'));
    await expect.poll(() => window.localStorage.getItem('serupa-form-draft:extras')).toContain('"b"');
    expect(window.localStorage.getItem('serupa-form-draft:extras')).not.toContain('photo');
    await React.act(async () => { api!.setErrors({ code: 'Nope' }); });
    await expect.poll(() => errorOf('code')).toBe('Nope');
    await React.act(async () => { api!.reset(); });
    await expect.poll(() => errorOf('code')).toBe(null);
    expect([el('code').value, el('t2').checked]).toEqual(['taken', false]);
    // Unmounting stops the waits and the checks still running; discardDraft forgets the saved answers.
    await userEvent.click(el('t2'));
    await expect.poll(() => window.localStorage.getItem('serupa-form-draft:extras')).toContain('"b"');
    await userEvent.clear(el('code'));
    await userEvent.type(el('code'), 'slow');
    await userEvent.tab();
    await expect.poll(() => el('code').closest('[data-component="field"]')!.textContent).toContain('Checking…');
    await userEvent.type(el('code'), 'er');
    await first.unmount();
    await render(<Page />);
    await expect.poll(() => api!.draftRestored).toBe(true);
    await React.act(async () => { api!.discardDraft(); });
    expect(window.localStorage.getItem('serupa-form-draft:extras')).toBe(null);
    await expect.poll(() => api!.draftRestored).toBe(false);
  });

  test('without a schema, the controls’ own constraints are checked; summary={false} moves focus to the first field with a problem', async () => {
    await render(<SerupaProvider locale="en"><Form summary={false}>
      <Field label="Name"><Input id="n" name="name" /></Field>
      <Field label="Email" required><Input id="e" name="email" type="email" required /></Field>
      <button id="send" type="submit">Send</button>
    </Form></SerupaProvider>);
    await userEvent.click(el('send'));
    await expect.poll(() => active()).toBe(el('e'));
    expect(summary()).toBe(null);
    expect(errorOf('e')).toBeTruthy();
  });

  test('a Valibot schema works the same way', async () => {
    const onSubmit = vi.fn((_values: { name: string }) => {});
    await render(<SerupaProvider locale="en"><Form schema={v.object({ name: v.pipe(v.string(), v.minLength(1, 'Enter a name')) })} onSubmit={onSubmit}>
      <Field label="Name"><Input id="n" name="name" /></Field>
      <button id="send" type="submit">Send</button>
    </Form></SerupaProvider>);
    await userEvent.click(el('send'));
    await expect.poll(() => errorOf('n')).toBe('Enter a name');
    await userEvent.type(el('n'), 'Ani');
    await userEvent.click(el('send'));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit.mock.calls[0]![0]).toEqual({ name: 'Ani' });
  });

  test('Indonesian from the provider: the page title', async () => {
    document.title = 'Daftar';
    await render(<SerupaProvider locale="id" labels={idLabels}><Form schema={z.object({ name: z.string().min(1, 'Isi nama') })}>
      <Field label="Nama"><Input id="n" name="name" /></Field>
      <button id="send" type="submit">Kirim</button>
    </Form></SerupaProvider>);
    await userEvent.click(el('send'));
    await expect.poll(() => document.title).toBe('Kesalahan: Daftar');
  });
});

describe('FormSteps', () => {
  const Steps = z.object({
    email: z.email('Enter your email'),
    city: z.string().min(1, 'Enter your city'),
    plan: z.enum(['free', 'pro'], 'Choose a plan'),
  });
  function Wizard({ onSubmit = () => {} }: { onSubmit?: (v: z.output<typeof Steps>) => void }) {
    return <SerupaProvider locale="en"><Form schema={Steps} onSubmit={onSubmit}>
      <FormSteps submitLabel="Create account">
        <FormStep title="Account"><Field label="Email"><Input id="email" name="email" /></Field></FormStep>
        <FormStep title="Address"><Field label="City"><Input id="city" name="city" /></Field></FormStep>
        <FormStep title="Plan"><Field label="Plan"><Select id="plan" name="plan"><option value="">Choose</option><option value="free">Free</option><option value="pro">Pro</option></Select></Field></FormStep>
      </FormSteps>
    </Form></SerupaProvider>;
  }
  const button = (name: string) => Array.from(document.querySelectorAll('button')).find((b) => b.textContent === name) as HTMLButtonElement;
  const panels = () => Array.from(document.querySelectorAll('[data-component="form-steps"] > section'), (p) => p.getAttribute('hidden'));

  test('a progress bar and the current step’s section; Next checks only that step, then moves on and focuses its heading; Back goes back', async () => {
    await render(<Wizard />);
    expect(panels()).toEqual([null, 'until-found', 'until-found']);
    expect(document.querySelector('[data-component="stepper"]')).not.toBe(null);
    await userEvent.click(button('Next'));
    await expect.poll(() => errorOf('email')).toBe('Enter your email');
    expect(links()).toEqual([['#email', 'Enter your email']]);   // nothing about the steps to come
    await userEvent.type(el('email'), 'ani@example.com');
    await userEvent.click(button('Next'));
    await expect.poll(() => panels()).toEqual(['until-found', null, 'until-found']);
    expect(active().textContent).toBe('Address');
    expect(active().tagName).toBe('H2');
    expect(button('Create account')).toBe(undefined);
    await userEvent.click(button('Back'));
    await expect.poll(() => panels()).toEqual([null, 'until-found', 'until-found']);
    expect(el('email').value).toBe('ani@example.com');   // kept
    // Enter in a text field goes on, as it submits a one-page form.
    await userEvent.click(el('email'));
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => panels()).toEqual(['until-found', null, 'until-found']);
  });

  test('the last step submits everything; a problem on an earlier step links back to it', async () => {
    const onSubmit = vi.fn();
    await render(<Wizard onSubmit={onSubmit} />);
    await userEvent.type(el('email'), 'ani@example.com');
    await userEvent.click(button('Next'));
    await expect.poll(() => panels()[1]).toBe(null);
    // People clear the email on the way back… then submit from the last step.
    await userEvent.click(button('Back'));
    await userEvent.clear(el('email'));
    await userEvent.click(button('Next'));
    await expect.poll(() => errorOf('email')).toBe('Enter your email');
    await userEvent.type(el('email'), 'ani@example.com');
    await userEvent.click(button('Next'));
    await userEvent.type(el('city'), 'Bandung');
    await userEvent.click(button('Next'));
    await expect.poll(() => panels()[2]).toBe(null);
    await userEvent.selectOptions(el('plan'), 'pro');
    await userEvent.click(button('Create account'));
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
    expect(onSubmit.mock.calls[0]![0]).toEqual({ email: 'ani@example.com', city: 'Bandung', plan: 'pro' });
  });

  test('a step already done can be opened again from the progress bar', async () => {
    await render(<Wizard />);
    await userEvent.type(el('email'), 'ani@example.com');
    await userEvent.click(button('Next'));
    await expect.poll(() => panels()[1]).toBe(null);
    const back = Array.from(document.querySelectorAll<HTMLElement>('[data-component="stepper"] button')).find((b) => b.textContent.includes('Account'))!;
    await userEvent.click(back);
    await expect.poll(() => panels()).toEqual([null, 'until-found', 'until-found']);
  });

  test('a summary link to a field on another step opens that step and focuses the field', async () => {
    await render(<SerupaProvider locale="en"><Form schema={Steps}>
      <FormSteps submitLabel="Create account" defaultStep={2}>
        <FormStep title="Account"><Field label="Email"><Input id="email" name="email" /></Field></FormStep>
        <FormStep title="Address"><Field label="City"><Input id="city" name="city" defaultValue="Bandung" /></Field></FormStep>
        <FormStep title="Plan"><Field label="Plan"><Select id="plan" name="plan" defaultValue="pro"><option value="free">Free</option><option value="pro">Pro</option></Select></Field></FormStep>
      </FormSteps>
    </Form></SerupaProvider>);
    await userEvent.click(button('Create account'));
    await expect.poll(() => links()).toEqual([['#email', 'Enter your email']]);
    await userEvent.click(summary()!.querySelector('a')!);
    await expect.poll(() => panels()).toEqual([null, 'until-found', 'until-found']);
    await expect.poll(() => active()).toBe(el('email'));
  });

  test('a thrown onSubmit surfaces the failure as a form message and clears submitting', async () => {
    await render(<SerupaProvider locale="en"><Form onSubmit={async () => { throw new Error('Network offline'); }}>
      <Field label="Email"><Input id="email" name="email" defaultValue="ani@example.com" /></Field>
      <Button type="submit">Save</Button>
    </Form></SerupaProvider>);
    await userEvent.click(button('Save'));
    await expect.poll(() => document.querySelector('[role="alert"]')?.textContent).toContain('Network offline');
    expect(button('Save').disabled).toBe(false);
  });

  test('summary={false}: a failed submit whose first problem is in a closed hidden="until-found" section opens it and focuses the field', async () => {
    let matched = 0;
    function Closed() {
      const ref = React.useRef<HTMLDivElement>(null);
      React.useEffect(() => { const d = ref.current!; d.setAttribute('hidden', 'until-found'); const f = () => { matched++; }; d.addEventListener('beforematch', f); return () => d.removeEventListener('beforematch', f); }, []);
      return <div ref={ref} id="closed"><Field label="Email" required><Input id="hid" name="email" type="email" required /></Field></div>;
    }
    await render(<SerupaProvider locale="en"><Form summary={false}><Closed /><button id="send" type="submit">Send</button></Form></SerupaProvider>);
    await userEvent.click(el('send'));
    await expect.poll(() => active()).toBe(el('hid'));
    expect([matched, el('closed').hasAttribute('hidden')]).toEqual([1, false]);
  });
});

describe('Form (bug hunt, 19 December)', () => {
  test('draft never saves credit card fields with section-prefixed autoComplete', async () => {
    await render(
      <SerupaProvider locale="en">
        <Form draft="cc-sec">
          <Field label="Name"><Input id="nm" name="name" /></Field>
          <Field label="Card"><Input id="cc" name="card" autoComplete="section-billing cc-number" /></Field>
          <Field label="CVC"><Input id="cvc" name="cvc" autoComplete="billing cc-csc" /></Field>
        </Form>
      </SerupaProvider>
    );
    await userEvent.type(el('nm'), 'Ani');
    await userEvent.type(el('cc'), '4111222233334444');
    await userEvent.type(el('cvc'), '123');
    await expect.poll(() => window.localStorage.getItem('serupa-form-draft:cc-sec')).toContain('Ani');
    // The values alone: the draft's own time ("at") can hold "123" among its digits.
    const saved = JSON.stringify((JSON.parse(window.localStorage.getItem('serupa-form-draft:cc-sec')!) as { values: unknown }).values);
    expect(saved).not.toContain('4111222233334444');
    expect(saved).not.toContain('123');
  });

  test('resetting a dirty form cancels the pending draft save timer', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      await render(
        <SerupaProvider locale="en">
          <Form draft="rst-draft" defaultValues={{ name: 'Init' }}>
            <Field label="Name"><Input id="nm" name="name" /></Field>
            <Button id="rst" type="reset">Reset</Button>
          </Form>
        </SerupaProvider>
      );
      await userEvent.type(el('nm'), ' Edited');
      await userEvent.click(el('rst'));
      await vi.advanceTimersByTimeAsync(700);
      expect(window.localStorage.getItem('serupa-form-draft:rst-draft')).toBe(null);
    } finally { vi.useRealTimers(); }
  });

  test('after a reset, the next edit is kept in the draft again', async () => {
    await render(
      <SerupaProvider locale="en">
        <Form draft="rst-again" defaultValues={{ name: 'Init' }}>
          <Field label="Name"><Input id="nm" name="name" /></Field>
          <Button id="rst" type="reset">Reset</Button>
        </Form>
      </SerupaProvider>
    );
    await userEvent.type(el('nm'), ' Edited');
    await userEvent.click(el('rst'));
    await expect.poll(() => el('nm').value).toBe('Init');
    await tick();
    await userEvent.type(el('nm'), '{End} Again');   // the caret where a person's click or Tab puts it: Chrome 129 keeps it at 0 after the reset
    await expect.poll(() => window.localStorage.getItem('serupa-form-draft:rst-again')).toContain('Init Again');
  });

  test('calling form.reset() during async onSubmit leaves form clean after resolve', async () => {
    let api: FormHandle;
    let finish!: () => void;
    function Spy() { api = useForm(); return null; }
    await render(
      <SerupaProvider locale="en">
        <Form defaultValues={{ name: 'Start' }} onSubmit={async (_v, form) => {
          await new Promise<void>((r) => { finish = r; });
          form.reset();
        }}>
          <Field label="Name"><Input id="nm" name="name" /></Field>
          <Button id="send" type="submit">Send</Button>
          <Spy />
        </Form>
      </SerupaProvider>
    );
    await tick();
    await userEvent.clear(el('nm'));
    await userEvent.type(el('nm'), 'Submitted');
    await userEvent.click(el('send'));
    await expect.poll(() => api!.submitting).toBe(true);
    finish();
    await expect.poll(() => api!.submitting).toBe(false);
    await expect.poll(() => el('nm').value).toBe('Start');
    expect(api!.dirty).toBe(false);
  });

  test('setErrors(null, message) and message prop keep ErrorSummary when schema errors remain', async () => {
    let api: FormHandle;
    function Spy() { api = useForm(); return null; }
    const ui = (message?: string) => (
      <SerupaProvider locale="en">
        <Form schema={z.object({ name: z.string().min(1, 'Enter your name') })} message={message}>
          <Field label="Name"><Input id="nm" name="name" /></Field>
          <Button id="send" type="submit">Send</Button>
          <Spy />
        </Form>
      </SerupaProvider>
    );
    const { rerender } = await render(ui(undefined));
    await userEvent.click(el('send'));
    await expect.poll(() => links()).toEqual([['#nm', 'Enter your name']]);
    React.act(() => { api!.setErrors(null, 'Banner'); });
    await expect.poll(() => document.querySelector('[role="alert"]')?.textContent).toContain('Banner');
    expect(links()).toEqual([['#nm', 'Enter your name']]);
    await rerender(ui('Server notice'));
    await expect.poll(() => document.querySelector('[role="alert"]')?.textContent).toContain('Server notice');
    expect(links()).toEqual([['#nm', 'Enter your name']]);
  });

  test('two failed forms keep Error: title prefix when only the first is fixed', async () => {
    document.title = 'Checkout';
    await render(
      <SerupaProvider locale="en">
        <Form id="f1" schema={z.object({ a: z.string().min(1, 'Need A') })}>
          <Field label="A"><Input id="a" name="a" /></Field>
          <Button id="s1" type="submit">Send 1</Button>
        </Form>
        <Form id="f2" schema={z.object({ b: z.string().min(1, 'Need B') })}>
          <Field label="B"><Input id="b" name="b" /></Field>
          <Button id="s2" type="submit">Send 2</Button>
        </Form>
      </SerupaProvider>
    );
    await userEvent.click(el('s1'));
    await expect.poll(() => document.title).toBe('Error: Checkout');
    await userEvent.click(el('s2'));
    await userEvent.type(el('a'), 'ok');
    await expect.poll(() => errorOf('a')).toBe(null);
    expect(document.title).toBe('Error: Checkout');
  });

  test('changing draft key loads the new key draft', async () => {
    window.localStorage.setItem('serupa-form-draft:key-a', JSON.stringify({ at: 1, values: { name: 'From A' } }));
    window.localStorage.setItem('serupa-form-draft:key-b', JSON.stringify({ at: 1, values: { name: 'From B' } }));
    const ui = (k: string) => (
      <SerupaProvider locale="en">
        <Form draft={k}><Field label="Name"><Input id="nm" name="name" /></Field></Form>
      </SerupaProvider>
    );
    const { rerender } = await render(ui('key-a'));
    await expect.poll(() => el('nm').value).toBe('From A');
    await rerender(ui('key-b'));
    await expect.poll(() => el('nm').value).toBe('From B');
  });
});

describe('Form (audit, 19 December)', () => {
  test('resetting a form inside a portal does not clear the outer Form errors', async () => {
    const { createPortal } = await import('react-dom');
    await render(
      <SerupaProvider locale="en">
        <Form id="outer" schema={SignUp}>
          <Field label="Full name"><Input id="outer-name" name="name" /></Field>
          <button id="outer-send" type="submit">Send</button>
          {createPortal(
            <form id="inner-portal">
              <button id="inner-reset" type="reset">Reset inner</button>
            </form>,
            document.body
          )}
        </Form>
      </SerupaProvider>
    );
    await userEvent.click(el('outer-send'));
    await expect.poll(() => errorOf('outer-name')).toBe('Enter your full name');
    el('inner-reset').click();
    await tick();
    expect(errorOf('outer-name')).toBe('Enter your full name');
  });

  test('reset cancels an in-flight async schema validation so stale errors do not reappear', async () => {
    let finish!: (res: { issues: { path: string[]; message: string }[] }) => void;
    const asyncSchema = {
      '~standard': {
        version: 1 as const,
        vendor: 'test',
        validate: () => new Promise<{ issues: { path: string[]; message: string }[] }>((r) => { finish = r; }),
      },
    };
    await render(
      <SerupaProvider locale="en">
        <Form id="async-f" schema={asyncSchema}>
          <Field label="Name"><Input id="async-name" name="name" /></Field>
          <button id="async-other" type="button">Other</button>
          <button id="async-reset" type="reset">Reset</button>
        </Form>
      </SerupaProvider>
    );
    el('async-name').focus();
    el('async-other').focus();
    await tick();
    el('async-reset').click();
    finish({ issues: [{ path: ['name'], message: 'Stale error' }] });
    await tick();
    await tick();
    expect(errorOf('async-name')).toBeNull();
  });
});

describe('Form (bug hunt r3 s2)', () => {
  test('without a schema, a required picker left empty stops the submit and says so, as a required Input does', async () => {
    const onSubmit = vi.fn();
    await render(<SerupaProvider locale="en-US"><Form onSubmit={onSubmit}>
      <Field label="Time" required><TimePicker id="h-time" name="time" required /></Field>
      <Field label="Date" required><DateField id="h-date" name="date" required /></Field>
      <Field label="Phone" required><PhoneInput id="h-phone" name="phone" defaultCountry="ID" required /></Field>
      <Field label="Quantity" required><NumberInput id="h-qty" name="qty" required /></Field>
      <Button type="submit">Save</Button>
    </Form></SerupaProvider>);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect.poll(() => summary()).not.toBeNull();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(links().map(([href]) => href)).toEqual(['#h-time', '#h-date', '#h-phone', '#h-qty']);
  });

  test('a draft brings a NumberInput\'s answer back, as it does an Input\'s', async () => {
    const Page = () => <SerupaProvider locale="en-US"><Form draft="hunt-r3-num">
      <Field label="Name"><Input id="h-n" name="name" /></Field>
      <Field label="Quantity"><NumberInput id="h-q" name="qty" /></Field>
    </Form></SerupaProvider>;
    const first = await render(<Page />);
    await userEvent.type(el('h-n'), 'Ani');
    await userEvent.type(el('h-q'), '9'); await userEvent.tab();
    await expect.poll(() => window.localStorage.getItem('serupa-form-draft:hunt-r3-num')).toContain('"9"');
    await first.unmount();
    try {
      await render(<Page />);
      await expect.poll(() => el('h-n').value).toBe('Ani');
      expect(el('h-q').value).toBe('9');
    } finally { window.localStorage.removeItem('serupa-form-draft:hunt-r3-num'); }
  });

  test('a draft brings a Rating\'s answer back too', async () => {
    window.localStorage.setItem('serupa-form-draft:hunt-r3-rate', JSON.stringify({ at: Date.now(), values: { rate: '3' } }));
    try {
      await render(<SerupaProvider locale="en-US"><Form draft="hunt-r3-rate"><Field label="Rate us"><Rating name="rate" /></Field></Form></SerupaProvider>);
      await expect.poll(() => document.querySelector<HTMLInputElement>('input[name="rate"]:checked')?.value).toBe('3');
    } finally { window.localStorage.removeItem('serupa-form-draft:hunt-r3-rate'); }
  });

  test('Reset throws the typed answers away: the form that comes back later starts from its defaults, not from them', async () => {
    const Page = () => <SerupaProvider locale="en-US"><Form draft="hunt-r3-reset" defaultValues={{ name: 'Init' }}>
      <Field label="Name"><Input id="h-n" name="name" /></Field>
      <Button type="reset">Reset</Button>
    </Form></SerupaProvider>;
    const first = await render(<Page />);
    await userEvent.type(el('h-n'), ' Edited');
    await expect.poll(() => window.localStorage.getItem('serupa-form-draft:hunt-r3-reset')).toContain('Init Edited');
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect.poll(() => el('h-n').value).toBe('Init');
    await first.unmount();
    try {
      await render(<Page />);
      await tick();
      expect(el('h-n').value).toBe('Init');
    } finally { window.localStorage.removeItem('serupa-form-draft:hunt-r3-reset'); }
  });
});

describe('Form inside Tabs (bug hunt r3)', () => {
  test('a field on a tab that renders only while selected starts from defaultValues when its tab is opened, and is sent with it', async () => {
    const sent = vi.fn<(values: unknown) => void>();
    await render(<Form defaultValues={{ name: 'Ani', city: 'Bandung' }} onSubmit={sent}>
      <Tabs><TabList aria-label="Parts"><Tab value="profile">Profile</Tab><Tab value="address">Address</Tab></TabList>
        <TabPanel value="profile"><Field label="Name"><Input name="name" /></Field></TabPanel>
        <TabPanel value="address" keepMounted={false}><Field label="City"><Input name="city" /></Field></TabPanel></Tabs>
      <Button type="submit">Send</Button>
    </Form>);
    await userEvent.click(page.getByRole('tab', { name: 'Address' }));
    await expect.element(page.getByRole('textbox', { name: 'City' })).toHaveValue('Bandung');
    await userEvent.click(page.getByRole('button', { name: 'Send' }));
    await expect.poll(() => sent.mock.calls[0]?.[0]).toEqual({ name: 'Ani', city: 'Bandung' });
  });
});
