/** Whether an ARIA state prop a caller passed (aria-disabled, aria-readonly) is on: true or "true". */
export const ariaOn = (v: unknown): boolean => v === true || v === 'true';
