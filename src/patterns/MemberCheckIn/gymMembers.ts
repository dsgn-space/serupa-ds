/* The members of the demo gym, and how the desk finds one. */

export interface GymMember {
  id: string;
  name: string;
  /** The number on their card. */
  card: string;
  phone: string;
  plan: string;
  /** Why they can't just walk in, and what the desk can do about it. Left out when all is well. */
  stop?: { title: string; detail: string; /** What's owed, when paying it puts it right. */ owes?: number | undefined } | undefined;
  /** Something worth saying: a first visit, a class soon. */
  note?: string | undefined;
  /** When they came in today, "hh:mm". */
  cameIn?: string | undefined;
}
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
/** Members by name, card or phone, those whose name starts with it first. */
export function findMembers(members: readonly GymMember[], text: string): GymMember[] {
  const q = plain(text.trim()), digits = q.replace(/\D/g, '');
  if (!q) return [];
  return members.filter((m) => plain(m.name).includes(q) || (digits.length > 2 && (m.card.includes(digits) || m.phone.replace(/\D/g, '').includes(digits))))
    .sort((a, b) => Number(plain(b.name).startsWith(q)) - Number(plain(a.name).startsWith(q)) || a.name.localeCompare(b.name));
}

export const demoMembers: readonly GymMember[] = [
  { id: 'm1', name: 'Ana Putri', card: '40021', phone: '0812 555 0142', plan: 'Anytime', note: 'Spin intervals at 6:00 PM, Studio 2' },
  { id: 'm2', name: 'Andi Wijaya', card: '40318', phone: '0813 555 0177', plan: 'Anytime', stop: { title: 'The last payment didn’t go through', detail: 'The card ran out on March 20.', owes: 450_000 } },
  { id: 'm3', name: 'Anisa Rahman', card: '40552', phone: '0857 555 0110', plan: 'Off-peak', stop: { title: 'Off-peak ends at 4:00 PM', detail: 'The next time they can come in is tomorrow at 9:00 AM.' } },
  { id: 'm4', name: 'Kenji Tanaka', card: '41007', phone: '0811 555 0163', plan: 'Anytime', note: 'First visit. Show them round.' },
  { id: 'm5', name: 'Maya Kusuma', card: '40877', phone: '0822 555 0129', plan: 'Classes', cameIn: '17:41' },
  { id: 'm6', name: 'Tom Baker', card: '40199', phone: '0813 555 0101', plan: 'Anytime', cameIn: '17:38' },
  { id: 'm7', name: 'Sinta Dewi', card: '40634', phone: '0856 555 0188', plan: 'Off-peak', cameIn: '15:52' },
  { id: 'm8', name: 'Raka Pratama', card: '40450', phone: '0812 555 0195', plan: 'Anytime', cameIn: '17:20' },
];
