import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { EventCalendar, type CalendarEvent } from './EventCalendar';

// March 2025, fixed, so the pictures don't move with today.
const EVENTS: CalendarEvent[] = [
  { id: 'standup-3', title: 'Team standup', start: '2025-03-03T09:30', end: '2025-03-03T09:45', repeating: true },
  { id: 'standup-10', title: 'Team standup', start: '2025-03-10T09:30', end: '2025-03-10T09:45', repeating: true },
  { id: 'review', title: 'Design review', start: '2025-03-04T14:00', end: '2025-03-04T15:00', tone: 'info' },
  { id: 'launch', title: 'Launch day', start: '2025-03-12', allDay: true, tone: 'success' },
  { id: 'offsite', title: 'Team offsite', start: '2025-03-18', end: '2025-03-20', allDay: true, tone: 'warning' },
  { id: 'lunch', title: 'Lunch with Sari', start: '2025-03-18T12:00', end: '2025-03-18T13:00' },
  { id: 'demo', title: 'Customer demo', start: '2025-03-18T15:00', end: '2025-03-18T16:00', tone: 'info' },
  { id: 'retro', title: 'Sprint retro', start: '2025-03-18T16:30', end: '2025-03-18T17:00' },
  { id: 'deadline', title: 'Tax filing deadline', start: '2025-03-31', allDay: true, tone: 'danger' },
];

const meta = {
  title: 'Components/Data display/EventCalendar',
  component: EventCalendar,
  args: { events: EVENTS, defaultMonth: new Date(2025, 2, 1), locale: 'en-US', weekStartsOn: 0, maxPerDay: 3 },
  argTypes: { defaultView: { control: 'inline-radio', options: ['month', 'week', 'day', 'agenda'] } },
} satisfies Meta<typeof EventCalendar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
/** A month at a time. A day with more events than fit says how many more. Show an event's details yourself, and return focus to the event when they close. */
export const Month: Story = {};
/** A list of what's coming, the easiest view to read on a phone. */
export const Agenda: Story = { args: { defaultView: 'agenda' } };
// The week of the offsite: all-day events on top, and two that overlap side by side.
const WEEK: CalendarEvent[] = [...EVENTS, { id: 'call', title: 'Partner call', start: '2025-03-18T15:30', end: '2025-03-18T16:30', tone: 'success' }];
/** Hours down the side, with all-day events on top. */
export const Week: Story = { args: { events: WEEK, defaultMonth: new Date(2025, 2, 18), defaultView: 'week' } };
/** One day, hour by hour. */
export const Day: Story = { args: { events: WEEK, defaultMonth: new Date(2025, 2, 18), defaultView: 'day' } };
/** With no events, it says so. */
export const Empty: Story = { args: { events: [] , defaultView: 'agenda' } };
/** Names, times and the first day of the week follow the locale. */
export const Indonesian: Story = { args: { locale: 'id-ID', weekStartsOn: 1 } };
// The stress story (G14): a long title, a long word, and more events than a day holds.
/** Long words and many items, in a narrow space. */
export const LongText: Story = {
  args: {
    events: [
      ...EVENTS,
      { id: 'long', title: 'Donaudampfschifffahrtsgesellschaftskapitänswitwenrentenversicherung annual general meeting', start: '2025-03-06T10:00', end: '2025-03-06T12:00' },
      ...Array.from({ length: 6 }, (_, i): CalendarEvent => ({ id: 'busy' + i, title: 'Interview ' + (i + 1), start: `2025-03-25T${String(9 + i).padStart(2, '0')}:00` })),
    ],
  },
};

// Adding and moving: press or drag down the hours to add an event, drag one (or its end) to move it, or Shift and an arrow key.
function Planner(args: React.ComponentProps<typeof EventCalendar>) {
  const [events, setEvents] = React.useState<CalendarEvent[]>(() => [...args.events]);
  return (
    <EventCalendar {...args} events={events}
      onSlotSelect={(slot) => setEvents((l) => [...l, { id: 'new-' + l.length, title: 'New event', start: slot.start, end: slot.end, allDay: slot.allDay }])}
      onEventMove={(e, change) => setEvents((l) => l.map((x) => (x.id === e.id ? { ...x, start: change.start, end: change.end } : x)))} />
  );
}
/** Press or drag on empty time to add an event, and drag one to move it. */
export const AddAndMove: Story = { name: 'Adding and moving', args: { events: WEEK, defaultMonth: new Date(2025, 2, 18), defaultView: 'week' }, render: (args) => <Planner {...args} /> };

// Do and don't, drawn on the guide's page beside each rule (the README's "### Do and don't").
/** Do: say what a color means in the title too. */
export const DoSayWhatToneMeans: Story = {
  name: 'Do: say what the color means',
  args: { events: [
    { id: 'tax', title: 'Due: tax filing', start: '2025-03-31', allDay: true, tone: 'danger' },
    { id: 'holiday', title: 'Office closed', start: '2025-03-14', allDay: true, tone: 'warning' },
    { id: 'launch', title: 'Launch day', start: '2025-03-12', allDay: true, tone: 'success' },
  ] },
};
/** Don't: color alone, which doesn't reach everyone. */
export const DontToneAlone: Story = { tags: ['!visual'],
  name: "Don't: rely on color alone",
  args: { events: [
    { id: 'tax', title: 'Tax filing', start: '2025-03-31', allDay: true, tone: 'danger' },
    { id: 'holiday', title: 'Office', start: '2025-03-14', allDay: true, tone: 'warning' },
    { id: 'launch', title: 'Launch', start: '2025-03-12', allDay: true, tone: 'success' },
  ] },
};
