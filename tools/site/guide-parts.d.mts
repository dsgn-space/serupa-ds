export interface GuideParts {
  lead: string;
  use: string[];
  instead: { when: string; name: string | null; text: string }[];
  know: string[];
  keys: { keys: string; does: string }[];
  tokens: string;
}
export const SHORT_PAGES: string[];
export const LIMITS: Record<'lead' | 'use' | 'instead' | 'know', { items?: number; words: number }>;
export function summaryOf(guide: string): string;
export function guideParts(guide: string): GuideParts;
export function overLimit(guide: string): string[];
