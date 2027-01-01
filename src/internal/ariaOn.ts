/** Whether an ARIA state prop a caller passed (aria-disabled, aria-readonly) is on: true or "true". */
export const ariaOn = (v: unknown): boolean => v === true || v === 'true';
/** A name a caller passed (aria-label, a title), or undefined when it's missing or only spaces, which name nothing. */
export const ariaName = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v : undefined);
