// The language picker in each example's bar. Every one of them changes every example on the site (language.ts).
import { Button } from '../../src/components/Button/Button';
import * as React from 'react';
import { Menu, MenuRadioGroup, MenuRadioItem } from '../../src/components/Menu/Menu';
import { say, siteLanguages, translated } from './words';
import { ENGLISH, languageName, languages, ownName, pickLanguage, useExampleLanguage } from './language';

/** What a picker calls a language: its name in English on an English page, and in itself on the others. */
export const pickerName = (id: string) => (translated() ? siteLanguages.find((l) => l.id === id)?.name ?? ownName(id) : languageName(id));
/** Its name in itself, where the picker's name is in English. */
export const besideName = (id: string) => (translated() || id === ENGLISH.id ? '' : ownName(id));

export function LanguageMenu() {
  const { id } = useExampleLanguage();
  return <Menu placement="bottom-end" className="site-languages" trigger={<Button variant="ghost" size="sm" startIcon="language"><span className="sr-only">{say('Example language')}: </span>{pickerName(id)}</Button>}>
    <MenuRadioGroup label={say('Built-in words, dates and direction')} value={id} onValueChange={pickLanguage}>
      {languages().map((l) => <MenuRadioItem key={l} value={l}>{translated() ? <span lang={l}>{pickerName(l)}</span> : pickerName(l)}{besideName(l) && <span className="site-languages__own" lang={l}> {besideName(l)}</span>}</MenuRadioItem>)}
    </MenuRadioGroup>
  </Menu>;
}
