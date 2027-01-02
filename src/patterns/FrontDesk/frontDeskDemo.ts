/* The guests a front desk sees on one day, and a demo day. */

export interface DeskRoom {
  /** The number on the door: "204". */
  number: string;
  type: string;
  /** Why an arriving guest can't have it yet, in words: "Being cleaned". Leave it out when it's ready. */
  waitingFor?: string | undefined;
}
export interface DeskArrival {
  id: string;
  guest: string;
  people: number;
  nights: number;
  room: DeskRoom;
  /** When they said they'd arrive, "14:00". */
  eta?: string | undefined;
  /** What the desk should know: "Needs a cot". */
  note?: string | undefined;
  /** When their room isn't ready: another of the same type that is, free for the whole stay. */
  other?: DeskRoom | undefined;
  /** They have their key. */
  done?: boolean | undefined;
}
export interface DeskDeparture {
  id: string;
  guest: string;
  room: string;
  /** The bill, a line each. */
  bill: readonly { label: string; amount: number }[];
  paid: number;
  note?: string | undefined;
  /** They've left. */
  done?: boolean | undefined;
}
/** What the guest still owes. */
export const dueOn = (d: DeskDeparture): number => d.bill.reduce((sum, l) => sum + l.amount, 0) - d.paid;

export const demoArrivals: DeskArrival[] = [
  { id: 'a1', guest: 'Chen Wei', people: 1, nights: 2, eta: '13:00', room: { number: '103', type: 'Garden room' }, note: 'Asked for a quiet room, away from the lift' },
  { id: 'a2', guest: 'Tom Becker', people: 2, nights: 3, eta: '14:00', room: { number: '101', type: 'Garden room', waitingFor: 'Ana Putri hasn’t left yet' }, other: { number: '104', type: 'Garden room' } },
  { id: 'a3', guest: 'Priya Nair', people: 2, nights: 4, eta: '15:30', room: { number: '201', type: 'Sea room', waitingFor: 'Being cleaned' }, note: 'Anniversary. Flowers are at the desk' },
  { id: 'a4', guest: 'Hana Suzuki', people: 3, nights: 7, eta: '16:00', room: { number: '206', type: 'Sea room' }, note: 'Needs a cot for a baby' },
  { id: 'a5', guest: 'Dewi Lestari', people: 1, nights: 1, eta: '19:30', room: { number: '205', type: 'Sea room' }, note: 'The kitchen knows to keep a meal' },
  { id: 'a0', guest: 'Lars Holm', people: 2, nights: 2, eta: '11:00', room: { number: '302', type: 'Sunrise suite' }, done: true },
];
export const demoDepartures: DeskDeparture[] = [
  { id: 'd1', guest: 'Ana Putri', room: '101', bill: [{ label: '2 nights', amount: 1_300_000 }, { label: 'Breakfast, 4', amount: 340_000 }, { label: 'Laundry', amount: 120_000 }], paid: 1_300_000 },
  { id: 'd2', guest: 'Sari Dewi', room: '105', bill: [{ label: '3 nights', amount: 1_950_000 }], paid: 1_950_000 },
  { id: 'd3', guest: 'Yuki Tanaka', room: '203', bill: [{ label: '1 night', amount: 950_000 }, { label: 'Breakfast, 2', amount: 170_000 }], paid: 1_120_000, note: 'Left a bag to pick up at 6:00 PM' },
  { id: 'd4', guest: 'Noor Rahman', room: '303', bill: [{ label: '1 night', amount: 1_750_000 }, { label: 'Airport car', amount: 300_000 }], paid: 1_750_000, note: 'The car is booked for 11:30 AM' },
  { id: 'd0', guest: 'Grace Kim', room: '205', bill: [{ label: '2 nights', amount: 1_900_000 }], paid: 1_900_000, done: true },
  { id: 'd5', guest: 'Oscar Lind', room: '201', bill: [{ label: '1 night', amount: 950_000 }], paid: 950_000, done: true },
];
