/* The first three places' medals, as pictures: a medal is gold, silver or bronze in every theme, as a flag keeps its
   colors. The place is in words beside them, so they say nothing of their own. Yours go here. */
const medal = (rim: string, face: string, shine: string, ink: string, digit: string) =>
  'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="${rim}"/><circle cx="16" cy="16" r="12" fill="${face}"/><path d="M4 16a12 12 0 0 1 12-12c-7 3-10 7-12 12z" fill="${shine}"/><path d="${digit}" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`);

export const MEDALS = [
  medal('#eab22c', '#ffd75e', '#ffeaa3', '#7a4f00', 'M13.6 12.6 16.8 10.6V21.4'),
  medal('#b3bdc9', '#dde4eb', '#f4f7fa', '#4b5866', 'M12.8 13.4a3.2 3.2 0 1 1 5.7 2L12.8 21.4h6.4'),
  medal('#c9834f', '#eab38a', '#f7d6bc', '#6b3717', 'M13 10.8h5.8l-3.4 4a3.3 3.3 0 1 1-2.8 5.2'),
] as const;
