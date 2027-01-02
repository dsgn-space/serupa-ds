'use client';
import * as React from 'react';
import { SkipLink } from '../../components/SkipLink/SkipLink';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { DescriptionList, DescriptionItem } from '../../components/DescriptionList/DescriptionList';
import { Field } from '../../components/Field/Field';
import { Image } from '../../components/Image/Image';
import { NumberInput } from '../../components/NumberInput/NumberInput';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { Duration } from '../../components/Duration/Duration';
import { useLocale } from '../../internal/provider';
import { announce } from '../../internal/announce';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { SiteHeader } from '../../blocks/SiteHeader/SiteHeader';
import { Container } from '../../components/Container/Container';
import { Icon } from '../../components/Icon/Icon';
import { Stack } from '../../components/Stack/Stack';
import { SOUP } from './recipePictures';

// The pages of this site. Yours go here.
const LINKS = [{ label: 'Recipes', href: '#recipes' }, { label: 'Meal plans', href: '#plans' }, { label: 'Techniques', href: '#techniques' }];

/* Recipe: what it is and how long it takes, the ingredients for as many people as you're cooking for, ticked off as
   you gather them, and the steps in order, ticked off as you go. For an app to copy. What it carries (WCAG 2.2):
   - 1.3.1: the times and servings are a description list; the ingredients a list and the steps an ordered list, each
     under its heading; the picture has a text alternative that says what's in it.
   - 3.3.2, 4.1.3: Servings says its range; changing it rescales every amount and says so.
   - 1.3.1, 4.1.2: each ingredient and each step is a checkbox named by its own text, so ticking is read with what's ticked.
   - 1.4.1: a ticked step is struck through and says "Done", never only greyed out.
   Saving what's ticked is the app's job: pass the recipe; ticks live while the page is open. */

export interface Ingredient { id: string; amount: number | null; unit: string; name: string }
export interface RecipeData {
  title: string; about: string; image: string; imageAlt: string;
  prep: number; cook: number; serves: number;
  ingredients: Ingredient[]; steps: string[];
}

export interface RecipeProps { recipe?: RecipeData | undefined }

const demo: RecipeData = {
  title: 'Red lentil soup', about: 'A thick, warming soup from the cupboard, ready in under an hour.', image: SOUP,
  imageAlt: 'A bowl of orange lentil soup topped with herbs and a swirl of yoghurt',
  prep: 10, cook: 35, serves: 4,
  ingredients: [
    { id: 'oil', amount: 2, unit: 'tbsp', name: 'olive oil' },
    { id: 'onion', amount: 1, unit: '', name: 'onion, chopped' },
    { id: 'garlic', amount: 2, unit: 'cloves', name: 'garlic, crushed' },
    { id: 'cumin', amount: 1.5, unit: 'tsp', name: 'ground cumin' },
    { id: 'lentils', amount: 250, unit: 'g', name: 'red lentils, rinsed' },
    { id: 'tomatoes', amount: 400, unit: 'g', name: 'chopped tomatoes (one tin)' },
    { id: 'stock', amount: 1.2, unit: 'litres', name: 'vegetable stock' },
    { id: 'lemon', amount: 0.5, unit: '', name: 'lemon, juiced' },
    { id: 'salt', amount: null, unit: '', name: 'Salt and pepper, to taste' },
  ],
  steps: [
    'Warm the oil in a large pan over a medium heat. Cook the onion for 8 minutes, until soft.',
    'Add the garlic and cumin and stir for a minute, until they smell toasted.',
    'Add the lentils, tomatoes and stock. Bring to the boil, then simmer for 25 minutes, stirring now and then.',
    'Blend until smooth, or leave it chunky. Stir in the lemon juice and season.',
  ],
};

/** An amount for `to` people from one for `from`, rounded sensibly: quarters under 10, whole numbers over. The recipe's
 * own number of people keeps the amount as written. */
export function scaleAmount(amount: number, from: number, to: number) {
  if (from === to) return amount;
  const v = (amount * to) / from;
  return v < 10 ? Math.round(v * 4) / 4 : Math.round(v);
}


// A fact's name with its icon.
const fact = (icon: string, term: string) => <span className="flex items-center gap-2"><Icon name={icon} size="sm" />{term}</span>;

/** The recipe page: a skip link, a header, then main with the h1, the facts, the ingredients and the steps. */
export function Recipe({ recipe = demo }: RecipeProps) {
  const locale = useLocale();
  const num = (n: number) => formatNumber(n, locale, { maximumFractionDigits: 2 });
  const [serves, setServes] = React.useState<number | null>(recipe.serves);
  const [got, setGot] = React.useState<string[]>([]);
  const [done, setDone] = React.useState<number[]>([]);
  // Another recipe in the same place (a router that changes only `recipe`) starts afresh: nothing got, no step done.
  const [was, setWas] = React.useState(recipe.title);
  if (was !== recipe.title) { setWas(recipe.title); setServes(recipe.serves); setGot([]); setDone([]); }
  const people = serves && serves > 0 ? serves : recipe.serves;
  const amountOf = (i: Ingredient) => (i.amount === null ? '' : `${num(scaleAmount(i.amount, recipe.serves, people))}${i.unit ? ` ${i.unit}` : ''} `);
  const peopleWords = `${num(people)} ${people === 1 ? 'person' : 'people'}`;
  const said = React.useRef({ people, title: recipe.title });
  React.useEffect(() => {
    if (said.current.title === recipe.title && said.current.people !== people) announce(`Amounts now for ${peopleWords}.`);
    said.current = { people, title: recipe.title };
  }, [people, peopleWords, recipe.title]);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SkipLink />
      <SiteHeader product="Acme Kitchen" links={LINKS} current="Recipes" />
      <Container as="main" size="lg" className="py-8 outline-none" id="main">
        <Stack gap={0}>
          <PageHeader breadcrumb={[{ label: 'Recipes', href: '#recipes' }, { label: recipe.title }]} title={recipe.title} description={recipe.about} />
          <div className="flex flex-col gap-8 pt-6">
            <div className="grid items-center gap-8 md:grid-cols-5">
            <div className="md:col-span-3"><Image src={recipe.image} alt={recipe.imageAlt} ratio="video" rounded /></div>
            <DescriptionList layout="split" className="rounded-lg bg-bg-sunken p-5 md:col-span-2">
              <DescriptionItem term={fact('skillet', 'Prep')}><Duration value={recipe.prep} unit="minute" /></DescriptionItem>
              <DescriptionItem term={fact('local_fire_department', 'Cook')}><Duration value={recipe.cook} unit="minute" /></DescriptionItem>
              <DescriptionItem term={fact('schedule', 'Ready in')}><Duration value={recipe.prep + recipe.cook} unit="minute" /></DescriptionItem>
            </DescriptionList>
            </div>
            <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-3">
              <section aria-labelledby="recipe-ingredients" className="top-6 flex flex-col gap-4 rounded-lg border border-separator p-5 md:sticky">
                <h2 id="recipe-ingredients" className="m-0 text-lg font-semibold">Ingredients</h2>
                <Field label="Servings" hint={`From ${num(1)} to ${num(24)}.`} id="recipe-serves">
                  <NumberInput min={1} max={24} value={serves} onValueChange={setServes} className="max-w-32" />
                </Field>
                <ul role="list" className="m-0 flex list-none flex-col gap-2 p-0">
                  {recipe.ingredients.map((i) => (
                    <li key={i.id}>
                      <Checkbox checked={got.includes(i.id)} onCheckedChange={(on) => setGot((g) => (on ? [...g, i.id] : g.filter((x) => x !== i.id)))}>
                        <span className={got.includes(i.id) ? 'text-fg-secondary line-through' : undefined}>{amountOf(i)}{i.name}</span>
                      </Checkbox>
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="recipe-steps" className="flex flex-col gap-4 md:col-span-2">
                <h2 id="recipe-steps" className="m-0 text-lg font-semibold">Method</h2>
                <p className="m-0 text-fg-secondary">{done.length === recipe.steps.length ? 'Every step done. Enjoy!' : `${num(done.length)} of ${num(recipe.steps.length)} ${recipe.steps.length === 1 ? 'step' : 'steps'} done.`}</p>
                <ol role="list" className="m-0 flex list-none flex-col gap-4 p-0">
                  {recipe.steps.map((s, n) => (
                    <li key={n} className="flex items-start gap-4 rounded-lg border border-separator p-4">
                      <span aria-hidden="true" className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${done.includes(n) ? 'bg-success-subtle text-success' : 'bg-accent-subtle text-fg-accent'}`}>{done.includes(n) ? <Icon name="check" size="sm" /> : num(n + 1)}</span>
                      <div className="flex min-w-0 flex-col gap-2">
                      <h3 className="m-0 text-base font-semibold">Step {num(n + 1)}{done.includes(n) ? ', done' : ''}</h3>
                      <Checkbox checked={done.includes(n)} onCheckedChange={(on) => setDone((d) => (on ? [...d, n] : d.filter((x) => x !== n)))}>
                        <span className={done.includes(n) ? 'text-fg-secondary line-through' : undefined}>{s}</span>
                      </Checkbox>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </div>
        </Stack>
      </Container>
    </div>
  );
}
