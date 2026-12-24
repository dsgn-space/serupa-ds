// DateField's own words, in English and Indonesian. tools/build/registry.mjs adds them to SerupaLabels,
// enLabels and idLabels, so <SerupaProvider labels> changes them like any other label.
export interface DateFieldLabels {
  /** DateField: the day box's name, and the order's words in the line under the boxes. */
  dateFieldDay: string;
  /** DateField: the month box's name, and the month menu's placeholder. */
  dateFieldMonth: string;
  /** DateField: the year box's name. */
  dateFieldYear: string;
  /** DateField: the boxes' placeholders, day, month and year, with a space between: "DD MM YYYY". */
  dateFieldPlaceholders: string;
  /** DateField: the line under the boxes. parts: the boxes' names in their order ("Day, month, year"); example: a date
   *  written as the boxes take it ("27 3 2007"). */
  dateFieldHint: (parts: string, example: string) => string;
  /** DateField: what's wrong, shown under the boxes once focus leaves them or the form is sent. what: a box out of
   *  range ("day", "month"), a year of fewer than 4 digits ("year"), an empty box ("missing-day"…), a date that doesn't
   *  exist ("not-real": detail is the month and year in words, days how many it has), or one outside min or max
   *  ("before-min", "after-max": detail is that date in words). */
  dateFieldError: (what: DateFieldMessage, detail?: string, days?: number) => string;
}
/** Which message DateField shows. */
export type DateFieldMessage = 'day' | 'month' | 'year' | 'missing-day' | 'missing-month' | 'missing-year' | 'not-real' | 'before-min' | 'after-max';
export const en: DateFieldLabels = {
  dateFieldDay: 'Day',
  dateFieldMonth: 'Month',
  dateFieldYear: 'Year',
  dateFieldPlaceholders: 'DD MM YYYY',
  dateFieldHint: (parts, example) => `${parts}. For example, ${example}`,
  dateFieldError: (what, detail, days) => ({
    day: 'Day must be between 1 and 31', month: 'Month must be between 1 and 12', year: 'Year must have 4 numbers',
    'missing-day': 'Enter the day', 'missing-month': 'Enter the month', 'missing-year': 'Enter the year',
    'not-real': `Enter a real date: ${detail ?? ''} has ${days ?? ''} days`,
    'before-min': `Enter a date on or after ${detail ?? ''}`, 'after-max': `Enter a date on or before ${detail ?? ''}`,
  })[what],
};
export const id: DateFieldLabels = {
  dateFieldDay: 'Tanggal',
  dateFieldMonth: 'Bulan',
  dateFieldYear: 'Tahun',
  dateFieldPlaceholders: 'DD MM YYYY',
  dateFieldHint: (parts, example) => `${parts}. Contoh: ${example}`,
  dateFieldError: (what, detail, days) => ({
    day: 'Tanggal harus antara 1 dan 31', month: 'Bulan harus antara 1 dan 12', year: 'Tahun harus 4 angka',
    'missing-day': 'Isi tanggal', 'missing-month': 'Isi bulan', 'missing-year': 'Isi tahun',
    'not-real': `Masukkan tanggal yang ada: ${detail ?? ''} hanya ${days ?? ''} hari`,
    'before-min': `Masukkan tanggal ${detail ?? ''} atau sesudahnya`, 'after-max': `Masukkan tanggal ${detail ?? ''} atau sebelumnya`,
  })[what],
};
