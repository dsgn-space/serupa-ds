/** Whether an ARIA state prop a caller passed (aria-disabled, aria-readonly) is on: true or "true". */
export const ariaOn = (v: unknown): boolean => v === true || v === 'true';
/** A name a caller passed (aria-label, a title), or undefined when it's missing or only spaces, which name nothing. */
export const ariaName = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v : undefined);

/** Loader's and Skeleton's name, by one rule: an aria-label you pass, else `label` ("" or spaces make it decorative),
 *  else the fallback, or none beside an aria-labelledby. `by` says whether an aria-labelledby names it; one of only
 *  spaces names nothing. */
export function loadingName(ariaLabel: unknown, label: string | null | undefined, labelledBy: unknown, fallback: string): { label: string; by: boolean } {
  const by = ariaName(labelledBy) != null;
  const own = ariaName(ariaLabel);
  return { by, label: own != null ? own.trim() : label == null ? (by ? '' : fallback) : label.trim() };
}
