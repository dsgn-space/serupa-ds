// Throwaway: the bento after going through Mistral's site. Words sit on the plain page inside a ruled grid; color is only
// behind pictures, a flat field of squares; the drawings are small everyday objects, each in a color of its own.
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
import { Swatches } from './Drafts';
import { Screen } from './Drafts3';
import { OBJECTS } from './objects';
import { Pixels } from './pixel';
import './draft5.css';

const ICONS = [M.Favorite, M.ShoppingBag, M.CalendarMonth, M.Flight, M.PhotoCamera, M.MusicNote, M.LocalCafe, M.Pets, M.Map, M.Lock, M.Bolt, M.Headphones];
const APPS = [['Shop', 'patterns-product-page--default', 'rose'], ['Recipe', 'patterns-recipe--default', 'orange'], ['Dashboard', 'patterns-dashboard--default', 'violet'], ['Booking', 'patterns-booking--default', 'emerald']] as const;
const count = (section: string) => pages.filter((p) => p.section === section && (section === 'Components' ? p.component : p.stories)).length;
const useMode = () => (useTheme().theme.endsWith('-dark') ? 'dark' : 'light');
const Words = ({ title, art, brand, children }: { title: string; art?: string; brand?: string; children: React.ReactNode }) => <div className="di-words">{art && <Drawn name={art} brand={brand!} />}<div><Heading level={2}>{title}</Heading><p>{children}</p></div></div>;

/** A drawing in a brand color of its own. */
export function Drawn({ name, brand, className }: { name: string; brand: string; className?: string }) { return <span className={'di-drawn ' + (className ?? '')} data-brand={brand} data-mode={useMode()}><Pixels from={OBJECTS} name={name} /></span>; }

const S = 44, hash = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
/** Squares gathered in one corner, a few of them darker, over the field's color. */
export function Squares({ seed, end }: { seed: number; end?: boolean }) {
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) { const v = hash(x, y, seed); if (v > Math.max(0, 0.78 - (x + y * 1.3) * 0.085)) continue; cells.push(<rect key={x + '-' + y} x={x * S} y={y * S} width={S} height={S} className={v < 0.16 ? 'di-sq--deep' : v < 0.4 ? 'di-sq--pale' : 'di-sq'} />); }
  return <svg className={'di-squares' + (end ? ' di-squares--end' : '')} width={16 * S} height={12 * S} aria-hidden="true">{cells}</svg>;
}
function Field({ brand, seed, className, children }: { brand: string; seed: number; className?: string; children: React.ReactNode }) {
  const mode = useMode();
  return <div className={'di-field ' + (className ?? '')} data-brand={brand} data-mode={mode}><Squares seed={seed} /><Squares seed={seed + 3} end /><div className="di-field__in">{children}</div></div>;
}

export function DraftI() {
  const { theme, brand, set } = useTheme(), dark = theme.endsWith('-dark'), mode = dark ? 'dark' : 'light';
  const parts = count('Components');
  const doors: Array<[string, string, string, string, string]> = [
    ['Components', '/components', 'components', 'blue', `${parts} components, each with examples and a short guide.`],
    ['Patterns', '/patterns', 'patterns', 'orange', `${count('Patterns')} example pages, such as sign in, checkout and booking.`],
    ['Foundations', '/foundations', 'foundations', 'violet', 'The colors, type sizes, spacing and icons that every component uses.'],
    ['The story', '/about', 'guides', 'emerald', 'Why Serupa exists, how it is made and the decisions behind it.'],
  ];
  return <Shell><div className="di">
    <header className="di-hero"><div className="di-hero__words"><Heading level={1}>Serupa, a design system by Diki</Heading>
      <div><p>{parts} React components that every project starts from, whether it’s a shop, a booking site, a dashboard or a chat app. This page is made with them too.</p><div className="di-go"><Button href="/components" size="lg">See the components</Button><RouterLink href="/about">Read the story</RouterLink></div></div></div>
      <Field brand={brand} seed={2} className="di-hero__art"><div className="di-layers">{([['layerPhone', brand], ['layerButton', 'orange'], ['layerSwitch', 'emerald'], ['layerCalendar', 'rose'], ['layerRating', 'amber'], ['layerMessage', 'violet']] as const).map(([n, b]) => <Drawn key={n} name={n} brand={b} />)}</div></Field></header>
    <section className="di-apps"><Words title="Different apps, same components">A shop, a recipe site, a dashboard and a booking page. Each has its own color and content. The buttons, cards and calendars are the same ones.</Words>
      <Field brand="amber" seed={5}><ScrollArea orientation="horizontal" aria-label="Example pages"><div className="di-apps__row">{APPS.map(([l, story, b]) => <figure key={l}><div className="di-screen"><Screen story={story} w={390} h={760} title={l + ', an example page'} brand={b} mode={mode} /></div><figcaption>{l}</figcaption></figure>)}</div></ScrollArea></Field></section>
    <div className="di-three">
      <section><Words title="Color">There are {BRANDS.length} brand colors. Choosing one here changes the buttons, links and first picture on this page.</Words><div className="di-field di-colors"><Swatches className="di-sw" /><Drawn name="palette" brand={brand} /></div></section>
      <section><Words title="Light and dark">Each color has a light and a dark version. The lamp switches this page between them.</Words><div className="di-field di-lamp" data-mode="dark" data-brand="amber"><Drawn name={dark ? 'lampOn' : 'lampOff'} brand="amber" /><div className="di-switch"><Switch checked={dark} onCheckedChange={(v: boolean) => set({ mode: v ? 'dark' : 'light' })} aria-label="Dark mode" /></div></div></section>
      <section><Words title="Icons">Material Symbols, filled or outlined. They line up with the text beside them.</Words><Field brand="emerald" seed={9}><div className="di-icons" aria-hidden="true">{ICONS.map((n) => <span key={n.name}><Icon icon={n} /></span>)}</div></Field></section>
    </div>
    <div className="di-two">
      <section><Words title="Calendar" art="calendar" brand="rose">Choose a day by touch, mouse or keyboard.</Words><Field brand="rose" seed={4}><div className="di-card" data-brand={brand} data-mode={mode}><Calendar defaultValue={new Date(2026, 11, 22)} defaultMonth={new Date(2026, 11, 22)} /></div></Field></section>
      <section><Words title="Chat" art="talk" brand="sky">Messages between two people, a group, or a person and an AI assistant.</Words><Field brand="sky" seed={7}><div className="di-card di-card--chat" data-brand={brand} data-mode={mode}><Chat aria-label="Example conversation"><ChatMessage author="Sari" avatar={<Avatar size="sm" name="Sari Wijaya" />}>Is the new page live?</ChatMessage><ChatMessage own>Yes, since this morning.</ChatMessage><ChatMessage author="Sari" avatar={<Avatar size="sm" name="Sari Wijaya" />}>Great, I’ll tell the team.</ChatMessage></Chat></div></Field></section>
    </div>
    <nav aria-label="Explore" className="di-doors">{doors.map(([l, to, a, b, text]) => <RouterLink key={to} href={to}><Drawn name={a} brand={b} /><span><b>{l}</b><span>{text}</span></span></RouterLink>)}</nav>
  </div></Shell>;
}
