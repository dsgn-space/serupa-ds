import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Calendar } from './Calendar';

const meta = {
  title: 'Components/Forms/Calendar',
  component: Calendar,
  args: { defaultValue: new Date(2025, 2, 10), defaultMonth: new Date(2025, 2, 10) },
} satisfies Meta<typeof Calendar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
// The visual and Storybook checks run on a fixed clock (CLOCK in tools/test/lib.mjs), so there today is 12 March 2025.
/** With nothing picked, the calendar opens on this month and marks today. */
export const Today: Story = { args: { defaultValue: undefined, defaultMonth: undefined } };
/** Days before `min` and after `max` can't be picked. */
export const MinAndMax: Story = { args: { min: new Date(2025, 2, 5), max: new Date(2025, 2, 25) } };
/** `isDateDisabled` turns off any day you choose, here Saturdays and Sundays. */
export const NoWeekends: Story = { args: { isDateDisabled: (d: Date) => d.getDay() === 0 || d.getDay() === 6 } };
/** A column of week numbers, for people who plan by week. */
export const WeekNumbers: Story = { name: 'Week numbers', args: { weekNumbers: true } };
// The heading opens the year's months, and theirs twelve years: here, the months, as a click on "March 2025" shows them.
/** A press on the heading shows the months, and another shows the years, to reach a far date quickly. */
export const MonthsAndYears: Story = {
  name: 'Jump by month and year',
  render: function Render(args) {
    const at = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => { at.current?.querySelector<HTMLButtonElement>('.srp-calendar__heading')?.click(); }, []);
    return <Calendar {...args} ref={at} />;
  },
};
/** Another calendar system, here Persian. The value is still an ordinary date. */
export const CalendarSystems: Story = {
  name: 'Another calendar (Persian)',
  args: { calendar: 'persian', defaultValue: new Date(2026, 10, 15), defaultMonth: new Date(2026, 10, 15) },
};
/** Month and day names, and the first day of the week, follow `locale`. */
export const German: Story = { args: { locale: 'de-DE', previousLabel: 'Vorheriger Monat', nextLabel: 'Nächster Monat' } };
/** You keep the value in state, and can change it from outside. */
export const Controlled: Story = {
  render: function Render() {
    const [day, setDay] = React.useState<Date | null>(new Date(2025, 2, 10));
    return <div className="flex flex-col gap-2">
      <Calendar value={day} onValueChange={setDay} />
      <span style={{ fontSize: 'var(--text-sm)' }}>Picked: {day ? day.toDateString() : 'nothing'}</span>
    </div>;
  },
};

/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  name: 'Long month names (Portuguese), narrow',
  args: { locale: 'pt-BR', defaultValue: new Date(2025, 8, 10), defaultMonth: new Date(2025, 8, 10) },
  render: (args) => <div className="w-60"><Calendar {...args} /></div>,
};

/** Shortcuts to dates people pick often, at the start of the days. */
export const WithPresets: Story = {
  args: { defaultMonth: new Date(2025, 8, 1), defaultValue: new Date(2025, 8, 1), presets: [{ label: 'Start of term', value: '2025-09-01' }, { label: 'Mid-term break', value: '2025-10-20' }, { label: 'End of term', value: '2025-12-12' }] },
};

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: a heading that says what the day is for, since the grid is named by its month only. */
export const DoSayWhatFor: Story = {
  name: 'Do: say what the day is for',
  // Its own id (useId), so a page that shows this example twice, or beside another, names each by its own heading.
  render: function Render(args) {
    const heading = React.useId();
    return <section aria-labelledby={heading}>
      <h3 id={heading} className="mx-0 mt-0 mb-2 text-base">Pick a delivery day</h3>
      <Calendar {...args} />
    </section>;
  },
};
/** Don't: a calendar on its own, which only says "March 2025". */
export const DontUnexplained: Story = { tags: ['!visual'], name: "Don't: show it with no context" };
