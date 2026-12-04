/** A CSS time as milliseconds: "200ms", "0.2s" and ".2s" (what a minifier makes of 200ms) all read 200. */
// The first of a list ("200ms, 0s", one per transitioned property), in any case ("200MS").
export const toMs = (t: string): number => { const f = (t.split(',')[0] ?? '').trim().toLowerCase(); return (parseFloat(f) || 0) * (f.endsWith('ms') ? 1 : 1000); };
