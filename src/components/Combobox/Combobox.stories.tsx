import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Combobox, type ComboboxSingleProps } from './Combobox';
import { Field } from '../Field/Field';
import { Button } from '../Button/Button';
import { usePeople, useContent } from '../../../.storybook/content';

const COUNTRIES = ['Argentina', 'Australia', 'Brazil', 'Canada', 'Côte d’Ivoire', 'Denmark', 'Egypt', 'France', 'Germany', 'India', 'Japan', 'Kenya', 'Mexico', 'Norway', 'Peru'];
// The people come from the Content menu in the toolbar (demo, worst case, empty, one). The third one can't be picked.
// Each value is the first name in lower case ("ada"), which is unique in every content set.
const usePeopleOptions = () => usePeople().map((p, i) => ({ value: p.name.split(' ')[0]!.toLowerCase(), label: p.name, description: p.email, disabled: i === 2 || undefined }));
const meta = {
  title: 'Components/Forms/Combobox',
  component: Combobox as React.ComponentType<ComboboxSingleProps>,   // one pick; several are in Multiple
  args: { 'aria-label': 'Country', placeholder: 'Choose a country', options: COUNTRIES, size: 'md', clearable: false, disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  decorators: [(Story) => <div className="max-w-xs"><Story /></div>],   // no room kept for the list: it opens over the page
} satisfies Meta<ComboboxSingleProps>;
export default meta;
type Story = StoryObj<typeof meta>;

type Option = ReturnType<typeof usePeopleOptions>[number];
function Reviewers({ people }: { people: Option[] }) {
  const [team, setTeam] = React.useState<string[]>(() => people.slice(0, 2).map((p) => p.value));
  return <Field label="Reviewers" hint="Choose everyone who should review this.">
    <Combobox multiple clearable value={team} onValueChange={setTeam} options={people} placeholder="Add a reviewer" name="reviewers" emptyText={people.length ? undefined : 'No team members yet'} />
  </Field>;
}
function Owner({ people }: { people: Option[] }) {
  const [owner, setOwner] = React.useState<string | null>(people[1]?.value ?? people[0]?.value ?? null);
  return <Field label="Owner"><Combobox options={people} value={owner} onValueChange={setOwner} clearable startIcon="person" emptyText={people.length ? undefined : 'No team members yet'} /></Field>;
}

export const Playground: Story = {};
/** Each picked option becomes a tag before the text. */
export const Multiple: Story = {
  render: function Render() {
    const people = usePeopleOptions();
    // Keyed by the Content menu's choice, so a switch starts again from that content's first two people.
    return <Reviewers key={useContent()} people={people} />;
  },
};
// A pretend server: answers after 400ms with the countries that contain the text.
const search = (text: string, { signal }: { signal: AbortSignal }) => new Promise<string[]>((ok, no) => {
  const t = setTimeout(() => ok(COUNTRIES.filter((c) => c.toLowerCase().includes(text.toLowerCase()))), 400);
  signal.addEventListener('abort', () => { clearTimeout(t); no(new DOMException('Aborted', 'AbortError')); });
});
// Free text with suggestions: what's typed is the value, and the first city that starts with it is filled in.
const CITIES = ['Bandung', 'Bekasi', 'Bogor', 'Denpasar', 'Jakarta', 'Jayapura', 'Makassar', 'Medan', 'Semarang', 'Surabaya', 'Yogyakarta'];
/** People can type something that isn't in the list. The options only suggest. */
export const FreeText: Story = {
  name: 'Free text with suggestions',
  render: function Render() {
    const [city, setCity] = React.useState<string | null>('Bandung');
    return <Field label="City" hint={'Any city; these are suggestions. Value: ' + (city ?? 'none')}>
      <Combobox freeText inlineComplete value={city} onValueChange={setCity} options={CITIES} limit={5} name="city" />
    </Field>;
  },
};
// A search box that remembers: recent searches when it opens empty (a click or Down), suggestions as people type, and
// a way to clear the history, since others may see it. Enter searches and adds the text to the recent ones.
const TOPICS = ['Refunds', 'Refund a card payment', 'Reset your password', 'Receipts and invoices', 'Remove a team member'];
/** A search box that shows recent searches while it's empty. */
export const SearchWithRecent: Story = {
  name: 'Search with recent searches',
  render: function Render() {
    const [text, setText] = React.useState<string | null>(null);
    const [recent, setRecent] = React.useState<string[]>(['invoice', 'password']);
    const typed = (text ?? '').trim().toLowerCase();
    const options = typed
      ? [{ label: 'Suggestions', options: TOPICS.filter((t) => t.toLowerCase().includes(typed)) }]
      : recent.length ? [{ label: 'Recent searches', options: recent }] : [];
    const search = (q: string) => { if (q.trim()) setRecent((r) => [q.trim(), ...r.filter((x) => x !== q.trim())].slice(0, 5)); };
    return <div className="flex flex-col gap-2" style={{ maxWidth: 360 }}>
      <Field label="Search help articles">
        <Combobox freeText startIcon="search" filter={false} placeholder="Search help" value={text} onValueChange={setText} options={options}
          emptyText={typed ? 'No suggestions' : 'No recent searches'}
          onKeyDown={(e) => { if (e.key === 'Enter') search(e.currentTarget.value); }} />
      </Field>
      {recent.length ? <div><Button variant="link" size="sm" onClick={() => setRecent([])}>Clear recent searches</Button></div> : null}
    </div>;
  },
};
/** Combobox asks your server as people type, and shows when it's waiting or a request failed. Pass its `AbortSignal` to `fetch`. */
export const LoadOptions: Story = {
  name: 'With loadOptions',
  render: () => <Field label="Country"><Combobox placeholder="Search countries" loadOptions={search} clearable /></Field>,
};
/** A second line tells options with similar names apart. */
export const WithDescriptions: Story = {
  render: function Render() {
    const people = usePeopleOptions();
    return <Owner key={useContent()} people={people} />;
  },
};
/** Options under headings. Typing hides a heading with no match. */
export const Groups: Story = {
  args: { 'aria-label': 'Country', placeholder: 'Choose a country', options: [
    { label: 'Africa', options: ['Côte d’Ivoire', 'Egypt', 'Kenya'] },
    { label: 'Americas', options: ['Argentina', 'Brazil', 'Canada', 'Mexico', 'Peru'] },
    { label: 'Asia and Oceania', options: ['Australia', 'India', 'Japan'] },
    { label: 'Europe', options: ['Denmark', 'France', 'Germany', 'Norway'] },
  ] },
};
/** You run the search yourself, and pass the results and `loading`. Keep `options` the same array between renders. */
export const FromAServer: Story = {
  render: function Render() {
    const [q, setQ] = React.useState('');
    const [results, setResults] = React.useState<string[]>([]);
    const [loading, setLoading] = React.useState(false);
    React.useEffect(() => {
      if (!q) { setResults([]); return; }
      setLoading(true);
      const id = setTimeout(() => { setResults(COUNTRIES.filter((c) => c.toLowerCase().startsWith(q.toLowerCase()))); setLoading(false); }, 400);
      return () => clearTimeout(id);
    }, [q]);
    return <Field label="Country"><Combobox options={results} filter={false} loading={loading} onInputValueChange={setQ} placeholder="Start typing" emptyText={q ? 'No countries found' : 'Type to search'} /></Field>;
  },
};

const Col = ({ children }: { children: React.ReactNode }) => <div className="flex flex-col gap-3">{children}</div>;

/** Use the size of the controls beside it. The large one suits touch screens. */
export const Sizes: Story = {
  render: () => <Col>
    <Combobox aria-label="Small" size="sm" options={COUNTRIES} defaultValue="Kenya" />
    <Combobox aria-label="Medium" options={COUNTRIES} defaultValue="Kenya" />
    <Combobox aria-label="Large" size="lg" options={COUNTRIES} defaultValue="Kenya" />
  </Col>,
};

/** Empty, chosen, invalid, loading, read-only and disabled. */
export const States: Story = {
  render: () => <Col>
    <Combobox aria-label="Empty" options={COUNTRIES} placeholder="Choose a country" />
    <Combobox aria-label="Chosen, clearable" options={COUNTRIES} defaultValue="Japan" clearable />
    <Combobox aria-label="With an icon" options={COUNTRIES} defaultValue="Peru" startIcon="public" />
    <Combobox aria-label="Invalid" options={COUNTRIES} defaultValue="Norway" invalid />
    <Combobox aria-label="Disabled" options={COUNTRIES} defaultValue="Egypt" disabled />
    <Combobox aria-label="Read-only" options={COUNTRIES} defaultValue="Canada" readOnly />
  </Col>,
};

/** Field gives the label and the error, and links both to the box. */
export const InAFieldWithAnError: Story = {
  name: 'In a field, with an error',
  render: () => <Field label="Country" error="Choose the country on your passport." required><Combobox options={COUNTRIES} placeholder="Choose a country" /></Field>,
};

/** Long words and many items, in a narrow space. */
export const LongOptions: Story = {
  args: { options: ['The Democratic Republic of São Tomé and Príncipe', 'Saint Vincent and the Grenadines', 'Donaudampfschifffahrtsgesellschaftskapitänskajüte', ...COUNTRIES], defaultValue: 'The Democratic Republic of São Tomé and Príncipe' },
  decorators: [(Story) => <div style={{ width: 200 }}><Story /></div>],
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a visible label from Field, which stays in view after something is picked. */
export const DoVisibleLabel: Story = {
  name: 'Do: give it a visible label',
  render: (args) => <Field label="Country"><Combobox {...args} aria-label={undefined} placeholder="Choose a country" /></Field>,
};
/** Don't: the placeholder as the only label; it disappears once something is picked or typed. */
export const DontPlaceholderLabel: Story = { tags: ['!visual'], name: "Don't: use the placeholder as the label", args: { placeholder: 'Country' } };
