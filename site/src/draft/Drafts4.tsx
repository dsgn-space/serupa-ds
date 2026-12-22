// Throwaway: the first bento again, with small titles, a sentence or two in every tile, and drawings that say what a tile is about.
import * as React from 'react';
import { Avatar } from '../../../src/components/Avatar/Avatar';
import { Button } from '../../../src/components/Button/Button';
import { Calendar } from '../../../src/components/Calendar/Calendar';
import { Chat, ChatMessage } from '../../../src/components/Chat/Chat';
import { Heading } from '../../../src/components/Heading/Heading';
import { Icon } from '../../../src/components/Icon/Icon';
import { ScrollArea } from '../../../src/components/ScrollArea/ScrollArea';
import { Switch } from '../../../src/components/Switch/Switch';
import * as M from '../../../src/material';
import { pages } from '../pages';
import { RouterLink } from '../router';
import { Shell } from '../Shell';
import { BRANDS, useTheme } from '../theme';
import { Mini, Swatches } from './Drafts';
import { OBJECTS } from './objects';
import { Pixels } from './pixel';
import './draft4.css';

const ICONS = [M.Favorite, M.ShoppingBag, M.CalendarMonth, M.Flight, M.PhotoCamera, M.MusicNote, M.LocalCafe, M.Pets, M.Map, M.Lock, M.Bolt, M.Headphones, M.Eco, M.RocketLaunch, M.Mail, M.Cake];
const APPS = [['Shop', 'patterns-product-page--default'], ['Recipe', 'patterns-recipe--default'], ['Dashboard', 'patterns-dashboard--default'], ['Booking', 'patterns-booking--default']] as const;
const count = (section: string) => pages.filter((p) => p.section === section && (section === 'Components' ? p.component : p.stories)).length;
const Words = ({ title, children }: { title: string; children: React.ReactNode }) => <div className="dh-words"><Heading level={2}>{title}</Heading><p>{children}</p></div>;

export function DraftH() {
  const { theme, brand, set } = useTheme(), dark = theme.endsWith('-dark');
  const parts = count('Components'), examples = count('Patterns');
  const doors: Array<[string, string, string, string]> = [
    ['Components', '/components', 'components', `${parts} components, each with examples and a short guide.`],
    ['Patterns', '/patterns', 'patterns', `${examples} example pages, such as sign in, checkout and booking.`],
    ['Foundations', '/foundations', 'foundations', 'The colors, type sizes, spacing and icons that every component uses.'],
    ['The story', '/about', 'guides', 'Why Serupa exists, how it is made and the decisions behind it.'],
  ];
  return <Shell><div className="site-home dh">
    <section className="dh-t dh-hero"><div className="dh-hero__words"><Heading level={1}>Serupa, a design system by Diki</Heading>
      <p>{parts} React components that every project starts from, whether it’s a shop, a booking site, a dashboard or a chat app. This page is made with them too.</p>
      <div className="dh-go"><span data-mode="light" data-brand={brand}><Button href="/components" size="lg" variant="secondary">See the components</Button></span><RouterLink href="/about">Read the story</RouterLink></div></div><Pixels from={OBJECTS} name="assembly" /></section>
    <section className="dh-t dh-color"><Words title="Color">There are {BRANDS.length} brand colors. Choosing one here changes this page, drawings included.</Words><Pixels from={OBJECTS} name="palette" /><Swatches className="d-chips" /></section>
    <section className="dh-t dh-lamp" data-mode="dark" data-brand={brand}><Words title="Light and dark">Each color has a light and a dark version. The lamp switches this page between them.</Words><Pixels from={OBJECTS} name={dark ? 'lampOn' : 'lampOff'} /><div className="dh-switch"><Switch checked={dark} onCheckedChange={(v: boolean) => set({ mode: v ? 'dark' : 'light' })} aria-label="Dark mode" /></div></section>
    <section className="dh-t dh-icons"><Words title="Icons">Material Symbols, filled or outlined. They line up with the text beside them.</Words><div aria-hidden="true">{ICONS.map((n) => <Icon key={n.name} icon={n} />)}</div></section>
    <section className="dh-t dh-many"><Words title="Different apps, same components">A shop, a recipe site, a dashboard and a booking page. Only what goes in them is different.</Words>
      <ScrollArea orientation="horizontal" aria-label="Example pages"><div className="dh-many__row">{APPS.map(([l, story]) => <figure key={l}><Mini story={story} w={390} h={760} title={l + ', an example page'} /><figcaption>{l}</figcaption></figure>)}</div></ScrollArea></section>
    <section className="dh-t dh-cal"><Pixels from={OBJECTS} name="calendar" /><Words title="Calendar">Choose a day by touch, mouse or keyboard.</Words><Calendar defaultValue={new Date(2026, 11, 22)} defaultMonth={new Date(2026, 11, 22)} /></section>
    <section className="dh-t dh-talk"><div><Pixels from={OBJECTS} name="talk" /><Words title="Chat">Messages between two people, a group, or a person and an AI assistant.</Words></div><Chat aria-label="Example conversation"><ChatMessage author="Sari" avatar={<Avatar size="sm" name="Sari Wijaya" />}>Is the new page live?</ChatMessage><ChatMessage own>Yes, since this morning.</ChatMessage></Chat></section>
    {doors.map(([l, to, a, text]) => <RouterLink key={to} href={to} className="dh-t dh-door"><Pixels from={OBJECTS} name={a} /><span><b>{l}</b><span>{text}</span></span></RouterLink>)}
  </div></Shell>;
}
