// What the front page's boxes change: roundness, density, contrast and icons. They sit on the page's own <html>, where the
// tokens read them, for as long as the page is open, and are kept for the visit, so they stay when the page opens again
// in another language.
import * as React from 'react';

const NAMES = ['radius', 'density', 'contrast', 'icons'] as const;
export type Setting = (typeof NAMES)[number];
export type Settings = Partial<Record<Setting, string>>;

const KEPT = 'serupa-site-front-page';
interface Kept { settings?: Settings; scroll?: number }
function kept(): Kept { try { return JSON.parse(sessionStorage.getItem(KEPT) ?? '{}') as Kept; } catch { return {}; } }
/** Keeps the settings, and how far down the page is when it is about to open in another language. */
export function keep(value: Kept): void { try { sessionStorage.setItem(KEPT, JSON.stringify(value)); } catch { /* storage off: this page only */ } }

function put(on: HTMLElement, settings: Settings) {
  for (const name of NAMES) {
    if (settings[name]) on.dataset[name] = settings[name];
    else delete on.dataset[name];
  }
}

/** The settings, and a way to change one. The first render has none, as the page drawn ahead of time does. */
export function useSettings() {
  const [settings, set] = React.useState<Settings>({});
  React.useLayoutEffect(() => {
    const { settings: before = {}, scroll = 0 } = kept();
    set(before);
    keep({ settings: before });
    window.scrollTo(0, scroll);
    // Again once the settings and the screen have their size: until then the page may be too short.
    if (scroll) requestAnimationFrame(() => window.scrollTo(0, scroll));
  }, []);
  React.useLayoutEffect(() => {
    put(document.documentElement, settings);
    return () => put(document.documentElement, {});
  }, [settings]);
  const pick = (name: Setting) => (value: string) => {
    const next = { ...settings, [name]: value };
    set(next);
    keep({ settings: next });
  };
  return { settings, pick };
}

/** Gives the pages framed inside an element the same settings as this one. */
export function useFramed(settings: Settings) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = ref.current!;
    // A frame that is only starting has a document with nothing in it yet: it takes the settings when it has loaded.
    const share = () => {
      for (const frame of el.querySelectorAll('iframe')) {
        const root = frame.contentDocument?.documentElement as HTMLElement | null | undefined;
        if (root) put(root, settings);
      }
    };
    share();
    el.addEventListener('load', share, true);
    return () => el.removeEventListener('load', share, true);
  }, [settings]);
  return ref;
}

/** Whether a media query matches; false in the page drawn ahead of time. */
export function useMedia(query: string): boolean {
  return React.useSyncExternalStore((fn) => {
    const media = window.matchMedia(query);
    media.addEventListener('change', fn);
    return () => media.removeEventListener('change', fn);
  }, () => window.matchMedia(query).matches, () => false);
}
