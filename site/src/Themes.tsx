// The themes page: one piece of product under every theme at once. Each panel is a section with that theme's
// attributes, which is all a theme is; the axes above (contrast, density, roundness) are attributes too, set on
// every panel. The fuller playground, with the attributes to copy, is Foundations' own page.
import * as React from 'react';
import tokens from '../../tokens.json';
import { AXES } from '../../docs/themePlayground';
import { Button } from '../../src/components/Button/Button';
import { Field } from '../../src/components/Field/Field';
import { Heading } from '../../src/components/Heading/Heading';
import { Link } from '../../src/components/Link/Link';
import { SegmentedControl } from '../../src/components/SegmentedControl/SegmentedControl';
import { Sample } from './Sample';
import { say } from './words';
import { Shell } from './Shell';
import { useTheme } from './theme';

// The axes every theme shares: the brand and the mode are what the panels already are.
const SHARED = AXES.filter((a) => ['contrast', 'density', 'radius'].includes(a.key));

export function Themes() {
  const { theme, set } = useTheme();
  const [values, setValues] = React.useState<Record<string, string>>(() => Object.fromEntries(SHARED.map((a) => [a.key, a.initial])));
  React.useEffect(() => { document.title = `${say('Theme gallery')} · Serupa`; window.scrollTo(0, 0); }, []);
  const attrs = Object.fromEntries(SHARED.filter((a) => values[a.key]).map((a) => [a.attr, values[a.key]]));
  return <Shell>
    <div className="site-index">
      <header className="site-title">
        <p className="site-eyebrow">{say('Theming')}</p>
        <Heading level={1} className="site-h1">{say('Every theme, side by side')}</Heading>
        <p className="site-lead">{say('The same components and the same markup in every panel. Only the brand color differs. Each theme meets WCAG 2.2 AA on its own, but for one accepted exception: the white label on a filled button in the bright brands (orange, amber, lime, green, emerald, teal, cyan, sky and pink) is under 4.5:1.')} <Link href="/foundations/contrast-matrix">{say('See every contrast ratio')}</Link></p>
      </header>
      <div className="site-themes__axes">
        {SHARED.map((a) => <Field key={a.key} label={say(a.label)}>
          <SegmentedControl size="sm" value={values[a.key] || 'default'} onValueChange={(v: string) => setValues((s) => ({ ...s, [a.key]: v === 'default' ? '' : v }))}
            options={a.options.map((o) => ({ value: o.value || 'default', label: say(o.label) }))} />
        </Field>)}
      </div>
      <ul className="site-themes" role="list">
        {tokens.color.themes.map((t) => {
          const [brand = '', mode = ''] = t.id.split('-');
          const current = theme === t.id;
          return <li key={t.id}>
            <section aria-labelledby={`theme-${t.id}`} className="site-theme" data-brand={brand} data-mode={mode} {...attrs}>
              <div className="site-theme__head">
                <Heading level={2} id={`theme-${t.id}`} className="site-theme__name">{t.name}</Heading>
                <Button size="sm" variant={current ? 'secondary' : 'outline'} aria-pressed={current} startIcon={current ? 'check' : undefined} onClick={() => set({ brand, mode: mode as 'light' | 'dark' })}>
                  {say(current ? 'This site’s theme' : 'Use on this site')}
                </Button>
              </div>
              <Sample headingLevel={3} />
            </section>
          </li>;
        })}
      </ul>
      <p className="site-p">{say('A theme is a brand and a mode, set with data-brand and data-mode on the page or on any part of it.')} <Link href="/foundations/themes">{say('How themes are made')}</Link> · <Link href="/foundations/theme-playground">{say('Theme playground')}</Link></p>
    </div>
  </Shell>;
}
