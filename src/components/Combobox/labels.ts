// Combobox's own words, in English and Indonesian. tools/build/registry.mjs adds them to SerupaLabels,
// enLabels and idLabels, so <SerupaProvider labels> changes them like any other label.
export interface ComboboxLabels {
  /** Combobox while loading options. */
  loadingResults: string;
  /** Combobox when loadOptions rejects. */
  loadFailed: string;
  /** Combobox when nothing matches. */
  noResults: string;
  /** Combobox, said once typing stops: how many options match. `formatted` is the count in the locale's digits and
   *  grouping; `count` is there for plural rules. */
  resultsCount: (count: number, formatted: string) => string;
  /** Combobox chevron button. */
  showOptions: string;
  /** Combobox × button, with the field's label when it has one ("Clear Country"). The same words as Input's clearValue. */
  clearValue: (label: string) => string;
  /** Combobox with onCreate: the row at the end of the list that adds the typed text as an option. */
  createOption: (text: string) => string;
  /** Combobox with limit: under the list when more options match than it shows. `formatted` as in resultsCount. */
  moreResults: (count: number, formatted: string) => string;
  /** Combobox with multiple, read out when an option is picked and its tag added ("Design added"). */
  valueAdded: (label: string) => string;
  /** Combobox with multiple, read out when a tag is removed ("Design removed"). */
  valueRemoved: (label: string) => string;
}
export const en: ComboboxLabels = {
  loadingResults: 'Loading…',
  loadFailed: 'Couldn’t load options. Type to try again.',
  noResults: 'No results. Try other words.',
  resultsCount: (count, formatted = String(count)) => formatted + (count === 1 ? ' result' : ' results'),
  showOptions: 'Show options',
  clearValue: (label) => label ? 'Clear ' + label : 'Clear',
  createOption: (text) => 'Add \u201c' + text + '\u201d',
  moreResults: (count, formatted = String(count)) => '+' + formatted + ' more, keep typing',
  valueAdded: (label) => label + ' added',
  valueRemoved: (label) => label + ' removed',
};
export const id: ComboboxLabels = {
  loadingResults: 'Memuat…',
  loadFailed: 'Gagal memuat pilihan. Ketik untuk mencoba lagi.',
  noResults: 'Tidak ada hasil. Coba kata lain.',
  resultsCount: (count, formatted = String(count)) => formatted + ' hasil',
  showOptions: 'Tampilkan pilihan',
  clearValue: (label) => label ? 'Hapus ' + label : 'Hapus',
  createOption: (text) => 'Tambahkan \u201c' + text + '\u201d',
  moreResults: (count, formatted = String(count)) => '+' + formatted + ' lagi, terus ketik',
  valueAdded: (label) => label + ' ditambahkan',
  valueRemoved: (label) => label + ' dihapus',
};
