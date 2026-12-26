// What the showcase's language picker calls each language (Showcase.tsx).
import { siteLanguages, translated } from './words';
import { ENGLISH, languageName, ownName } from './language';

/** What a picker calls a language: its name in English on an English page, and in itself on the others. */
export const pickerName = (id: string) => (translated() ? siteLanguages.find((l) => l.id === id)?.name ?? ownName(id) : languageName(id));
/** Its name in itself, where the picker's name is in English. */
export const besideName = (id: string) => (translated() || id === ENGLISH.id ? '' : ownName(id));
