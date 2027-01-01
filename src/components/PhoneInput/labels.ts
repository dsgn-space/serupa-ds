// PhoneInput's own words, in English and Indonesian. tools/build/registry.mjs adds them to SerupaLabels,
// enLabels and idLabels, so <SerupaProvider labels> changes them like any other label.
export interface PhoneInputLabels {
  /** PhoneInput's country menu. */
  country: string;
  /** PhoneInput's country menu: the placeholder of its search field. */
  search: string;
}
export const en: PhoneInputLabels = { country: 'Country', search: 'Search' };
export const id: PhoneInputLabels = { country: 'Negara', search: 'Cari' };
