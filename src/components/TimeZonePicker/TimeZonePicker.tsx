'use client';
import * as React from 'react';
import { cn } from '../../internal/cn';
import { named } from '../../internal/component';
import { fold } from '../../internal/fold';
import { isolate } from '../../internal/bidi';
import { useLocale, useSettings } from '../../internal/provider';
import { localeDir } from '../../internal/locale';
import { Combobox, type ComboboxSingleProps } from '../Combobox/Combobox';
import { en as words } from './labels';
import { withDigits } from '../../internal/digits';

export interface TimeZonePickerProps extends Omit<ComboboxSingleProps, 'options' | 'loadOptions' | 'debounce' | 'filter' | 'multiple'> {
  /** The time zones to offer, as IANA names ("Asia/Jakarta"). Default: every zone the browser knows, and "UTC". */
  zones?: readonly string[] | undefined;
  /** The moment the offsets are shown for, as they change with daylight saving time. Default: now. */
  at?: Date | number | undefined;
  /** The language of the zone names ("Waktu Indonesia Barat"); otherwise the SerupaProvider's, else the browser's. */
  locale?: string | undefined;
}

/** One time zone as TimeZonePicker shows it. */
export interface TimeZoneInfo {
  /** The IANA name: "America/New_York". */
  zone: string;
  /** Its city, from the name: "New York". */
  city: string;
  /** Minutes ahead of UTC at the moment: 420 for UTC+07:00, -300 for UTC-05:00. */
  offset: number;
  /** "UTC+07:00". */
  offsetText: string;
  /** Its name in the locale's words, where the browser has one: "Western Indonesia Time", "Waktu Indonesia Barat". */
  name: string;
}

// Zones renamed since the browser's list was made (tzdata's "backward" file): Chromium still lists Europe/Kiev,
// Asia/Calcutta and Asia/Saigon, while servers, Postgres, Temporal and Firefox give Europe/Kyiv, Asia/Kolkata and
// Asia/Ho_Chi_Minh. The picker shows, searches and hands back the current name, and still finds the old spelling (GR174).
const RENAMED: Record<string, string> = {
  'Europe/Kiev': 'Europe/Kyiv', 'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Katmandu': 'Asia/Kathmandu', 'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'America/Godthab': 'America/Nuuk', 'Asia/Rangoon': 'Asia/Yangon', 'Asia/Ulan_Bator': 'Asia/Ulaanbaatar', 'Asia/Dacca': 'Asia/Dhaka',
  'Asia/Thimbu': 'Asia/Thimphu', 'Asia/Macao': 'Asia/Macau', 'Asia/Ujung_Pandang': 'Asia/Makassar', 'Atlantic/Faeroe': 'Atlantic/Faroe',
  'Africa/Asmera': 'Africa/Asmara', 'Pacific/Truk': 'Pacific/Chuuk', 'Pacific/Ponape': 'Pacific/Pohnpei', 'Pacific/Enderbury': 'Pacific/Kanton',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires', 'America/Catamarca': 'America/Argentina/Catamarca',
  'America/Cordoba': 'America/Argentina/Cordoba', 'America/Jujuy': 'America/Argentina/Jujuy', 'America/Mendoza': 'America/Argentina/Mendoza',
  'America/Indianapolis': 'America/Indiana/Indianapolis', 'America/Louisville': 'America/Kentucky/Louisville', 'America/Coral_Harbour': 'America/Atikokan',
};
// module state: built once, on first use, from the fixed list of renames, the same for every request. Built lazily
// so that importing the package without TimeZonePicker ships none of it.
let OLD: Map<string, string> | undefined;
const oldName = (zone: string) => (OLD ??= new Map(Object.entries(RENAMED).map(([o, n]) => [n, o]))).get(zone) || '';
// What people type that isn't in a zone's name: abbreviations and big cities that share another city's zone.
const ALSO: Record<string, string> = {
  UTC: 'gmt', 'Europe/London': 'gmt bst', 'America/New_York': 'est edt eastern nyc', 'America/Chicago': 'cst cdt central',
  'America/Denver': 'mst mdt mountain', 'America/Los_Angeles': 'pst pdt pacific san francisco', 'Asia/Kolkata': 'ist india mumbai delhi bengaluru bangalore',
  'Asia/Shanghai': 'china beijing', 'Asia/Jakarta': 'wib', 'Asia/Makassar': 'wita bali', 'Asia/Jayapura': 'wit', 'Asia/Tokyo': 'jst',
  'Asia/Seoul': 'kst', 'Europe/Paris': 'cet cest', 'Europe/Berlin': 'cet cest', 'Australia/Sydney': 'aest aedt', 'Asia/Karachi': 'pkt',
};
// The words a zone is found by, folded once: its city, its name, its IANA name and the one it had, and what people
// type for it. A break between them that no typed text holds, so a search can't run from one into the next.
// module state: keyed by the zone's info object, which is the same for every request that reads it.
const WORDS = new WeakMap<TimeZoneInfo, string>();
function wordsOf(i: TimeZoneInfo): string {
  let w = WORDS.get(i);
  if (w === undefined) WORDS.set(i, w = [i.city, i.name, i.zone.replace(/_/g, ' '), oldName(i.zone).replace(/_/g, ' '), ALSO[i.zone] || ''].map((x) => fold(x)).join('\u0000'));
  return w;
}
/** A zone's current IANA name: the browser's own form of what it's given, then its newer name if it has been renamed
    ("Europe/Kiev" and "Europe/Kyiv" are both "Europe/Kyiv"). A name the browser doesn't know comes back as it is. */
// module state: a zone's name is the same for every request (it says nothing of a reader), so each is worked out once.
const CURRENT = new Map<string, string>();
function currentTimeZone(zone: string): string {
  const known = CURRENT.get(zone);
  if (known !== undefined) return known;
  let listed = zone;
  try { listed = new Intl.DateTimeFormat('en-US', { timeZone: zone }).resolvedOptions().timeZone || zone; } catch { /* not a zone */ }
  const out = RENAMED[listed] || RENAMED[zone] || listed;
  CURRENT.set(zone, out);
  return out;
}

const part = (f: Intl.DateTimeFormat, d: Date) => f.formatToParts(d).find((p) => p.type === 'timeZoneName')?.value || '';
/** Every zone the browser knows (Intl.supportedValuesOf), with UTC, or a short list where it can't say. */
export function allTimeZones(): string[] {
  const list = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone').map((z) => RENAMED[z] || z) : [];
  return [...new Set(list.includes('UTC') ? list : ['UTC', ...list])];
}

/** A zone's city, offset and name at a moment, in a locale, under its current name. null for a name the browser doesn't know. */
// Each zone's two formatters, made once per zone and language: building some 800 of them was most of a mount's time,
// and every picker on the page, and every later mount, uses the same ones.
// module state: a formatter is the same for every request (it holds only a zone and a language, nothing of a reader's).
const formats = new Map<string, Intl.DateTimeFormat>();
const formatter = (locale: string, zone: string, timeZoneName: 'longOffset' | 'long') => {
  const key = locale + '|' + zone + '|' + timeZoneName;
  let f = formats.get(key);
  if (!f) { f = new Intl.DateTimeFormat(locale, withDigits(locale, { timeZone: zone, timeZoneName })); formats.set(key, f); }
  return f;
};
export function timeZoneInfo(zone: string, locale: string, at: Date = new Date()): TimeZoneInfo | null {
  zone = RENAMED[zone] || zone;
  let offsetPart: string, name: string;
  try {
    offsetPart = part(formatter('en-US', zone, 'longOffset'), at);
    name = part(formatter(locale, zone, 'long'), at);
  } catch { return null; }
  const m = /([+\-−])(\d{1,2}):?(\d{2})?/.exec(offsetPart);
  const offset = m ? (m[1] === '+' ? 1 : -1) * (Number(m[2]) * 60 + Number(m[3] || 0)) : 0;
  const abs = Math.abs(offset);
  const offsetText = `UTC${offset < 0 ? '−' : '+'}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
  const city = zone === 'UTC' ? 'UTC' : (zone.split('/').pop() || zone).replace(/_/g, ' ');
  // A name that's only the offset again ("GMT+07:00") says nothing more.
  return { zone, city, offset, offsetText, name: /^(GMT|UTC)([+\-−]|$)/.test(name) ? '' : name };
}

/** Text in an embedding of its own direction (RLE or LRE…PDF), for a browser that ignores the isolates around it. */
const embed = (text: string, dir: 'ltr' | 'rtl' | undefined): string => (dir ? (dir === 'rtl' ? '\u202B' : '\u202A') + text + '\u202C' : text);
const never = () => () => {}, noZone = () => null;
/** The reader's own zone under its current name, or null where the browser can't say. */
function ownZone(): string | null {
  try { const z = new Intl.DateTimeFormat().resolvedOptions().timeZone; return z ? currentTimeZone(z) : null; } catch { return null; }
}

function TimeZonePickerRender({ ref, ...props }: TimeZonePickerProps & React.RefAttributes<HTMLInputElement>) {
  // Everything else is Combobox's, which keeps its own props off the DOM.
  const { zones, at, locale: ownLocale, className, value, defaultValue, ...rest } = props;
  // A value under an old or other spelling of a listed zone matches it ("Europe/Kiev", "Asia/Calcutta").
  const canon = (v: string | null | undefined) => (typeof v === 'string' && v ? currentTimeZone(v) : v);
  const locale = useLocale(ownLocale);
  const dir = ownLocale ? localeDir(ownLocale) : undefined;
  const labels = useSettings(words).labels;
  // The reader's own zone, known only in the browser: read after hydrating, so the server's list matches.
  const mine = React.useSyncExternalStore(never, ownZone, noZone);
  // A number the React Compiler knows can't change, for the memo; an at that isn't a real moment is read as now, as
  // none is, rather than leaving every zone out.
  const atNumber = at == null ? NaN : Number(new Date(at)), atTime = Number.isFinite(atNumber) ? atNumber : null;
  // null with no zones prop; '' for zones={[]}, which offers none.
  const zonesKey = zones ? [...new Set(zones.map(currentTimeZone))].join(',') : null;
  // Every zone the browser knows is about 420 names, each formatted twice: a page with a few pickers spent most of
  // its first render on lists nobody had opened. Until the field is focused, pointed at or opened, the list is only
  // the zones it shows (the value) and the reader's own; the whole list is made then, before it can open.
  const chosen = canon(value !== undefined ? value : defaultValue);
  const [woken, setWoken] = React.useState(!!props.defaultOpen);
  const full = woken || !!props.open;
  const wake = () => { if (!woken) setWoken(true); };
  const zoneList = zonesKey ?? (full ? '' : [chosen, mine].filter((z): z is string => !!z).join(','));
  const infos = React.useMemo(() => {
    const moment = atTime == null ? new Date() : new Date(atTime);
    const collator = new Intl.Collator(locale);
    const list = zoneList ? zoneList.split(',') : full && zonesKey == null ? allTimeZones() : [];
    return list.map((z) => timeZoneInfo(z, locale, moment)).filter((x): x is TimeZoneInfo => !!x)
      .sort((a, b) => a.offset - b.offset || collator.compare(a.city, b.city));
  }, [locale, atTime, zoneList, full, zonesKey]);
  const byZone = React.useMemo(() => new Map(infos.map((i) => [i.zone, i])), [infos]);
  const options = React.useMemo(() => {
    const own = mine ? byZone.get(mine) : undefined;
    const ordered = own ? [own, ...infos.filter((i) => i !== own)] : infos;
    return ordered.map((i) => ({
      value: i.zone, label: i.city,
      // A name in a locale of its own reads in that locale's direction: "UTC+07:00 · توقيت غرب إندونيسيا" right to
      // left in a left-to-right page. Unicode isolates, not a dir span, since Combobox reads a description out only
      // when it's a string. "Your time zone" is in the page's language, so that line stays the page's.
      // An embedding inside the isolate too (RLE…PDF): WebKit ignores the isolate characters and drew it left to right.
      description: i === own ? `${i.offsetText} · ${labels.timeZoneYours}` : i.name ? isolate(embed(`${i.offsetText} · ${i.name}`, dir), dir) : i.offsetText,
    }));
  }, [infos, byZone, mine, labels, dir]);
  // A typed offset ("+7", "07:00", "utc-5", "−3:30") finds the zones at it; anything else is looked for in the city,
  // the zone's name and its IANA name. The offset's text only once it has a digit or a sign: every one starts "UTC",
  // so "utc" alone would find them all.
  // Called for each of some 420 zones on every key: the typed text is folded once a key, and each zone's words once.
  const typed = React.useRef({ text: '', t: '', m: null as RegExpExecArray | null, digit: false });
  const filter = React.useCallback((o: { value: string; label: string }, text: string) => {
    const q = typed.current;
    if (q.text !== text) {
      const t = fold(text.trim().replace(/_/g, ' '));   // "America/New_York" as pasted
      typed.current = { text, t, m: /^(?:utc|gmt)?\s*([+\-−])\s*(\d{1,2})(?::?(\d{2}))?$/.exec(t), digit: /[\d+\-−]/.test(t) };
    }
    const { t, m, digit } = typed.current, i = byZone.get(o.value);
    if (!i || !t) return true;
    if (m) return i.offset === (m[1] === '+' ? 1 : -1) * (Number(m[2]) * 60 + Number(m[3] || 0));
    return wordsOf(i).includes(t) || (digit && fold(i.offsetText).includes(t));
  }, [byZone]);
  return <Combobox placeholder={labels.timeZonePlaceholder} {...rest} ref={ref} className={cn('srp-time-zone-picker', className)} options={options} filter={filter}
    onFocus={(e) => { wake(); if (rest.onFocus) rest.onFocus(e); }} onPointerEnter={(e) => { wake(); if (rest.onPointerEnter) rest.onPointerEnter(e); }}
    onOpenChange={(open, details) => { if (open) wake(); if (rest.onOpenChange) rest.onOpenChange(open, details); }}
    {...(value !== undefined ? { value: canon(value) } : null)} {...(defaultValue !== undefined ? { defaultValue: canon(defaultValue) } : null)} />;
}

/* TimeZonePicker: a Combobox of time zones. Each option is its city ("Jakarta"), with its offset now and its name in
   the reader's language under it ("UTC+07:00 · Western Indonesia Time"); they run from the furthest behind UTC to
   the furthest ahead, and the reader's own zone comes first, marked "Your time zone". Typing finds a city, a zone
   name, an IANA name or an offset ("+7", "07:00", "utc-5"). The value is the IANA name. */
/** A searchable list of time zones, by city, with each one's offset now and its name in the reader's language.
 *  @beta New: its API may still change in a minor release. Take this tag off once it has shipped with its bug bash done (CONTRIBUTING.md). */
export const TimeZonePicker = /* @__PURE__ */ named('TimeZonePicker', TimeZonePickerRender);
