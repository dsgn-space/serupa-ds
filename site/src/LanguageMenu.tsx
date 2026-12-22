// The language picker in each example's bar. Every one of them changes every example on the site (language.ts).
import { Button } from '../../src/components/Button/Button';
import * as React from 'react';
import { Menu, MenuRadioGroup, MenuRadioItem } from '../../src/components/Menu/Menu';
import { ENGLISH, languageName, languages, ownName, pickLanguage, useExampleLanguage } from './language';

export function LanguageMenu() {
  const { id } = useExampleLanguage();
  return <Menu placement="bottom-end" className="site-languages" trigger={<Button variant="ghost" size="sm" startIcon="language"><span className="sr-only">Example language: </span>{languageName(id)}</Button>}>
    <MenuRadioGroup label="Built-in words, dates and direction" value={id} onValueChange={pickLanguage}>
      {languages().map((l) => <MenuRadioItem key={l} value={l}>{languageName(l)}{l !== ENGLISH.id && <span className="site-languages__own" lang={l}> {ownName(l)}</span>}</MenuRadioItem>)}
    </MenuRadioGroup>
  </Menu>;
}
