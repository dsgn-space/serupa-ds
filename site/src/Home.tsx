// The site's front page: boxes that each change the whole page, so it shows how far the system goes. Color, light and
// dark, icons, language, roundness, density and contrast; then any pattern as a page, and the way in to the docs. Its
// drawings are in home/, its styles in home.css, and its counts are read from the site's pages.
import * as React from 'react';
import { Button } from '../../src/components/Button/Button';
import { Calendar } from '../../src/components/Calendar/Calendar';
import { Heading } from '../../src/components/Heading/Heading';
import { Icon } from '../../src/components/Icon/Icon';
import { Box, Choices, HALF, SNUG } from './home/Box';
import { Colors } from './home/Colors';
import { CORNERS } from './home/corners';
import type { Drawing } from './home/drawings';
import { FILLED, OUTLINED } from './home/icons';
import { OutlinedIcons } from './home/OutlinedIcons';
import { Art } from './home/Art';
import { Hello, Window } from './home/Scenes';
import { SCREENS, Screens } from './home/Screens';
import { keep, type Settings, useMedia, useSettings } from './home/settings';
import { Squares } from './home/Squares';
import { languages, ownName, pageLanguage, pickLanguage } from './language';
import { COUNT } from './pages';
import { RouterLink } from './router';
import { Shell } from './Shell';
import { BRANDS, useTheme } from './theme';
import { pathIn, say, siteLanguage, siteLanguages } from './words';

/** The hero's drawing: the phone in the page's color, and each part on its way into it in one of its own. */
const PARTS: Array<[Drawing, string?]> = [['phone'], ['button', 'orange'], ['toggle', 'emerald'], ['calendar', 'rose'], ['rating', 'amber'], ['message', 'violet']];
const DICE: Record<string, Drawing> = { sharp: 'diceSharp', default: 'diceDefault', round: 'diceRound' };
// How the switch names a language: English says which one, since dates differ between them.
const LANGUAGE_NAMES: Record<string, string> = { en: 'English (US)', id: 'Bahasa Indonesia' };

/** Opens the page in another language, at the same place and with the same settings: each language has an address. */
function speak(id: string, settings: Settings) {
  pickLanguage(id);
  if (id === siteLanguage()) return;
  keep({ settings, scroll: window.scrollY });
  window.location.assign(import.meta.env.BASE_URL.replace(/\/$/, '') + pathIn('/', id));
}

/** The way in to a part of the docs. */
function Door({ href, title, text, art, field, brand }: { href: string; title: string; text: string; art: Drawing; field: { brand: string; seed: number }; brand: string }) {
  return <RouterLink href={href} className="site-box site-box--door">
    <span className="site-box__field" data-brand={field.brand}><Squares seed={field.seed} /><Art name={art} brand={brand} /></span>
    <span className="site-box__text"><span><b>{title}</b><span>{text}</span></span></span>
  </RouterLink>;
}

export function Home() {
  const { theme, brand, mode, set } = useTheme(), dark = theme.endsWith('-dark');
  const { settings, pick } = useSettings();
  const outline = settings.icons === 'outline', icons = outline ? OUTLINED : FILLED;
  const asked = useMedia('(prefers-contrast: more)');
  const contrast = settings.contrast ?? (asked ? 'more' : 'normal'), radius = settings.radius ?? 'default', density = settings.density ?? 'comfortable';
  const language = siteLanguage();
  React.useEffect(() => { document.title = say('Serupa design system'); }, []);
  return <OutlinedIcons on={outline}><Shell><div className="site-home">
    <header className="site-box site-hero"><Squares seed={2} from="end" />
      <div className="site-hero__words">
        <Heading level={1} className="site-hero__title">{say('Serupa, a design system by Diki')}</Heading>
        <p>{say('{count} React components that any project can start from, whether it’s a shop, a booking site or a dashboard. The boxes below change this page, so you can see how far they go.', { count: COUNT })}</p>
        <div className="site-hero__actions">
          <span data-mode="light"><Button href="/components" size="lg" variant="secondary">{say('See the components')}</Button></span>
          <RouterLink href="/about">{say('Read the story')}</RouterLink>
        </div>
      </div>
      <div className="site-hero__art" dir="ltr">{PARTS.map(([name, own]) => <Art key={name} name={name} brand={own} />)}</div>
    </header>

    <Box name="color" title={say('Color')} text={say('{count} brand colors. Choose one, or spin for one, and the page takes it on, chameleon included.', { count: BRANDS.length })}>
      <div className="site-colors__branch"><Squares seed={12} /><Art name="balance" /></div>
      <Colors icons={icons} />
    </Box>

    <Box name="mode" title={say('Light and dark')} text={say('Follows the device until someone chooses.')} field={{ brand: dark ? 'indigo' : 'yellow', seed: 8 }}
      control={<Choices label={say('Light and dark')} stack={`${HALF}, ${SNUG}`} value={mode} onChange={(v) => set({ mode: v as typeof mode })} options={[
        { value: 'auto', label: say('System'), icon: icons.Contrast },
        { value: 'light', label: say('Light'), icon: icons.LightMode },
        { value: 'dark', label: say('Dark'), icon: icons.DarkMode },
      ]} />}>
      <Window dark={dark} brand={brand} />
    </Box>

    <Box name="icons" title={say('Icons')} text={say('Every icon is drawn both ways.')} field={{ brand: 'emerald', seed: 9 }}
      control={<Choices label={say('Icons')} stack={HALF} value={outline ? 'outline' : 'fill'} onChange={pick('icons')} options={[
        { value: 'fill', label: say('Filled'), icon: FILLED.Favorite },
        { value: 'outline', label: say('Outline'), icon: OUTLINED.Favorite },
      ]} />}>
      <div className="site-glyphs"><Art name={outline ? 'stampOutline' : 'stampFill'} brand="sky" />
        <div className="site-glyphs__row" data-brand={brand} aria-hidden="true">{[icons.Favorite, icons.ShoppingBag, icons.Home, icons.LocalCafe, icons.Mail, icons.Bolt].map((icon) => <span key={icon.name}><Icon icon={icon} /></span>)}</div>
      </div>
    </Box>

    <Box name="language" title={say('Localization')} text={say('Words, dates and reading direction change together. {count} languages are included.', { count: languages().length })} field={{ brand: 'rose', seed: 4 }}
      control={<Choices label={say('Localization')} value={language} onChange={(id) => speak(id, settings)} options={siteLanguages.map(({ id }) => ({ value: id, lang: id, label: LANGUAGE_NAMES[id] ?? ownName(id) }))} />}>
      <div className="site-world">
        <Hello language={language} brand={brand} />
        <div className="site-world__calendar" data-brand={brand}><Calendar key={pageLanguage().id} defaultValue={new Date(2026, 11, 22)} defaultMonth={new Date(2026, 11, 22)} /></div>
      </div>
    </Box>

    <Box name="roundness" title={say('Roundness')} text={say('One setting for every corner.')} field={{ brand: 'violet', seed: 6 }}
      control={<Choices label={say('Roundness')} stack={SNUG} value={radius} onChange={pick('radius')} options={[
        { value: 'sharp', label: say('Sharp'), icon: CORNERS.sharp },
        { value: 'default', label: say('Default'), icon: CORNERS.default },
        { value: 'round', label: say('Round'), icon: CORNERS.round },
      ]} />}>
      <Art name={DICE[radius] ?? 'diceDefault'} brand="rose" />
    </Box>

    <Box name="density" title={say('Density')} text={say('More room, or more on the screen.')} field={{ brand: 'sky', seed: 7 }}
      control={<Choices label={say('Density')} stack={HALF} value={density} onChange={pick('density')} options={[
        { value: 'comfortable', label: say('Default'), icon: icons.DensityMedium },
        { value: 'compact', label: say('Compact'), icon: icons.DensitySmall },
      ]} />}>
      <Art name={density === 'compact' ? 'shelfFull' : 'shelfRoomy'} brand="orange" />
    </Box>

    <Box name="contrast" title={say('Contrast')} text={say('Stronger text, lines and colors.')} field={{ brand: 'orange', seed: 3 }}
      control={<Choices label={say('Contrast')} stack={HALF} value={contrast} onChange={pick('contrast')} options={[
        { value: 'normal', label: say('Default') },
        { value: 'more', label: say('High contrast') },
      ]} />}>
      <Art name={contrast === 'more' ? 'chartClear' : 'chartFaint'} brand="blue" />
    </Box>

    <Screens settings={settings} icons={icons} />

    <Door href="/foundations" title={say('Foundations')} text={say('Colors, type, spacing and icons.')} art="foundations" brand="violet" field={{ brand: 'yellow', seed: 11 }} />
    <Door href="/components" title={say('Components')} text={say('{count} parts, each with examples and a guide.', { count: COUNT })} art="components" brand="blue" field={{ brand: 'orange', seed: 12 }} />
    <Door href="/patterns" title={say('Patterns')} text={say('{count} whole pages, such as sign in and checkout.', { count: SCREENS.length })} art="patterns" brand="rose" field={{ brand: 'sky', seed: 13 }} />
  </div></Shell></OutlinedIcons>;
}
