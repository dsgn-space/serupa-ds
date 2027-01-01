// serupa-brand (I5): the themes it makes from a brand color pass every contrast pair the shipped themes are held to
// (tools/tokens/contrast-pairs.mjs), in light and dark, and 7:1 for more contrast; the shades run from light to dark
// with the color itself among them; the CSS works in a browser after tokens.css, as data-theme, as data-brand with
// data-mode, nested in another theme and with more contrast; a color nothing can pass, a taken name or a wrong
// argument stops with a message and exit 2.
//   node tools/test/brand.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { PROJECT, browser, read, report, done } from './lib.mjs';
import { PAIRS, BRIGHT_WHITE, BRIGHT_WHITE_FLOOR } from '../tokens/contrast-pairs.mjs';
import { brandTheme, contrast, oklchOf, readTokens, darkFillShift, lighter, BRAND_ALIASES, over } from '../../bin/brand/generate.mjs';

const R = [];
const t = (name, ok, detail = '') => R.push({ name, ok: !!ok, detail });
const tokens = JSON.parse(fs.readFileSync(path.join(PROJECT, 'tokens.json'), 'utf8'));
const tokensCss = fs.readFileSync(path.join(PROJECT, 'tokens.css'), 'utf8');

// The shipped dark themes fill with their light theme's own shade: primary, its hover and its held-down color are the
// light theme's, each lightened as far as 3:1 on a raised dark card asks of the first and always a touch (darkFillShift), under white
// text at 4.5:1. So a primary button is the same color in light and dark, and a new brand in the token source that
// picks a lighter dark fill by hand fails here.
{
  const { palette } = readTokens(tokens);
  const val = (name) => tokens.color.tokens.find((x) => x.name === name).value;
  const hexOf = (v) => { const r = /^\{(.+)\}$/.exec(v)?.[1]; return r ? palette.get(r) : v; };
  const off = [], near = [];
  // Yellow Dark keeps the bright yellow 400 under yellow-950 text (Diki, 22 November 2026): a yellow dark enough for
  // white text reads as brown. The other bright brands keep their system color's step in dark too (Diki, 13 December
  // 2026), under white text: under 4.5:1 on orange, amber, lime, green, emerald, teal, cyan, sky and pink, an accepted
  // exception (Diki, 13 December 2026) held to BRIGHT_WHITE_FLOOR. The others still pass 4.5:1.
  const BRIGHT = Object.fromEntries(Object.entries({ red: 'red-600', orange: 'orange-600', amber: 'amber-500', yellow: 'yellow-400', lime: 'lime-500', green: 'green-600', emerald: 'emerald-500', teal: 'teal-500', cyan: 'cyan-500', sky: 'sky-500', fuchsia: 'fuchsia-600', pink: 'pink-500', rose: 'rose-600' }).map(([b, step]) => [`${b}-dark`, [`{${step}}`]]));
  for (const [id, want] of Object.entries(BRIGHT)) {
    const got = ['accent'].map((n) => val(n)[id]);
    const need = BRIGHT_WHITE.includes(id.replace(/-(light|dark)$/, '')) ? BRIGHT_WHITE_FLOOR : 4.5;
    const low = got.map((v) => contrast(hexOf(val('fg-on-accent')[id]), hexOf(v))).filter((r) => r < need);
    t(`${id} keeps its bright fill (${want.join(', ')}) under its text at ${need}:1`, got.join() === want.join() && !low.length, `${got.join(', ')}; ${low.map((r) => r.toFixed(2)).join(', ')}`);
  }
  for (const { id } of tokens.color.themes.filter((th) => th.id.endsWith('-dark') && !(th.id in BRIGHT))) {
    const lightId = id.replace(/-dark$/, '-light');
    // Lifted against zinc-800, the lightest a raised card gets in dark (bg-raised with more contrast).
    const d = darkFillShift(hexOf(val('accent')[lightId]), hexOf('{zinc-800}'));
    for (const n of ['accent']) {
      const want = lighter(hexOf(val(n)[lightId]), d), got = hexOf(val(n)[id]);
      if (got !== want) off.push(`${id} ${n}: ${got}, not ${want}`);
      if (contrast('#ffffff', got) < 4.5 || hexOf(val('fg-on-accent')[id]) !== '#ffffff') off.push(`${id} ${n}: white text ${contrast('#ffffff', got).toFixed(2)}:1`);
    }
    near.push(d);
  }
  t("every other shipped dark theme's accent fill is its light theme's, lightened as far as 3:1 on a raised card asks and always a touch, under white text", !off.length && near.length > 0, off.join('; '));
  t('no shipped dark fill is more than 0.07 lighter (OKLCH L) than its light theme\'s: the two read as one color', near.every((d) => d <= 0.07), near.join(' '));
}

// Brand colors across the wheel, light and dark, loud and grey.
// The last four passed on white but not on a muted panel before GR327.
const COLORS = ['#2563eb', '#0f766e', '#e11d48', '#f59e0b', '#7c3aed', '#111111', '#fde047', '#22c55e', '#64748b', '#ff00ff', '#00ffff', '#8b4513', '#ffffff', '#000000', '#16a34a', '#db2777', '#059669', '#14532d'];
const made = {};
for (const c of COLORS) {
  let r, err = '';
  try { r = brandTheme({ name: 'acme', color: c, tokens }); } catch (e) { err = e.message; }
  if (!r) { t(`${c}: makes a light and a dark theme`, false, err); continue; }
  made[c] = r;
  const low = [];
  for (const [th, v] of Object.entries(r.themes)) for (const [fg, bg, need, , under] of PAIRS) {
    if (!(fg in v) || !(bg in v) || (under && !(under in v))) continue;
    const back = under ? over(v[bg], v[under]) : v[bg], x = contrast(over(v[fg], back), back);
    if (x < need) low.push(`${th}: ${fg} on ${bg} ${x.toFixed(2)}:1 (needs ${need})`);
  }
  t(`${c}: every contrast pair passes in acme-light and acme-dark`, !low.length, low.join('; '));
  const L = Object.values(r.shades).map((h) => oklchOf(h)[0]);
  t(`${c}: the shades run from light (50) to dark (950), the color among them`, L.every((l, i) => !i || l < L[i - 1]) && Object.values(r.shades).includes(c.length === 4 ? c : c.toLowerCase()), Object.values(r.shades).join(' '));
}
{
  const y = brandTheme({ name: 'acme', color: '#ffff00', tokens });
  const blk = brandTheme({ name: 'acme', color: '#0a0a0a', tokens });
  const gry = brandTheme({ name: 'acme', color: '#808080', tokens });
  // accent-subtle is accent at 8% in light: over white, #ffff00's tint stays a soft one, not neon.
  t('#ffff00: accent-subtle is accent at 8% (light) and 20% (dark)', y.themes['acme-light']['accent-subtle'].endsWith('14') && y.themes['acme-dark']['accent-subtle'].endsWith('33') && oklchOf(over(y.themes['acme-light']['accent-subtle'], '#ffffff'))[1] <= 0.05, y.themes['acme-light']['accent-subtle']);
  // #808080 takes its 700 (its hover text keeps 4.5:1 on brand 200, a held tint), so black's 900 is 0.1 darker, not 0.15.
  t('#0a0a0a keeps a darker light-mode primary than #808080 instead of collapsing to mid-grey', oklchOf(blk.themes['acme-light']['accent'])[0] < oklchOf(gry.themes['acme-light']['accent'])[0] - 0.1, `${blk.themes['acme-light']['accent']} vs ${gry.themes['acme-light']['accent']}`);
}
// Every alias of the shipped themes has a value in both, so a brand theme nested in another sets them all.
const shippedAliases = tokens.color.tokens.filter((x) => typeof x.value === 'object' && Object.keys(x.value).length > 1).map((x) => x.name);
const any = Object.values(made)[0];
if (any) {
  const missing = Object.entries(any.themes).flatMap(([th, v]) => shippedAliases.filter((a) => !(a in v)).map((a) => `${th}: ${a}`));
  t('the themes set every alias the shipped themes set', !missing.length, missing.join(', '));
  t('only the brand aliases name the brand shades', !/--(?!acme-|srp-more-|accent|fg-on-accent|fg-accent)[a-z-]+: var\(--acme-/.test(any.css) && BRAND_ALIASES.every((a) => any.css.includes(`--${a}:`)), '');
  t('the CSS names no shipped brand hue for a brand alias', !/--(accent[a-z-]*|fg-on-accent|fg-accent|srp-more-[a-z-]+): [^;]*--(blue|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|indigo|violet|purple|fuchsia|pink|rose)-/.test(any.css));
}
for (const [name, why] of [['blue', 'a theme Serupa ships'], ['red', "a palette color's name"], ['Acme', "can't be a theme name"], ['9a', "can't be a theme name"]]) {
  let msg = '';
  try { brandTheme({ name, color: '#0f766e', tokens }); } catch (e) { msg = e.message; }
  t(`the name "${name}" is refused (${why})`, msg.includes(why), msg);
}
let msg = '';
try { brandTheme({ name: 'acme', color: 'teal', tokens }); } catch (e) { msg = e.message; }
t('a color that isn\'t hex is refused', msg.includes("isn't a color"), msg);

// The command line.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'serupa-brand-'));
const cli = (...args) => spawnSync(process.execPath, [path.join(PROJECT, 'bin', 'serupa-brand.mjs'), ...args], { cwd: dir, encoding: 'utf8' });
try {
  for (const [label, args, word] of [
    ['no color', ['acme'], 'give a name and a color'],
    ['an unknown option', ['acme', '#0f766e', '--dark'], 'unknown option --dark'],
    ['-o with no file name', ['acme', '#0f766e', '-o'], '-o needs a file name'],
    ['--corners, removed in 19.0.0', ['acme', '#0f766e', '--corners', 'round'], 'data-radius'],
    ['--motion, removed in 19.0.0', ['acme', '#0f766e', '--motion', 'brisk'], '--motion-* tokens'],
    ['a taken name', ['emerald', '#0f766e'], 'a theme Serupa ships'],
  ]) {
    const r = cli(...args);
    t(`the command stops on ${label}, saying so`, r.status === 2 && String(r.stderr).includes(String(word)) && String(r.stderr).includes('usage:') && !/\n\s+at /.test(String(r.stderr)), `exit ${r.status}: ${String(r.stderr).slice(0, 300)}`);
  }
  const ok = cli('acme', '#0f766e', '-o', 'themes/acme.css');
  const file = path.join(dir, 'themes', 'acme.css');
  t('the command writes the file and says what it picked', ok.status === 0 && fs.existsSync(file) && /acme-light: accent acme-\d+/.test(ok.stdout), ok.stderr.slice(0, 300));
  // A theme is its colors: the looks (--look) are gone in 16.0.0, and the option is an error rather than ignored.
  const look = cli('acme', '#0f766e', '--look', 'modern');
  t('--look is no longer an option', look.status === 2 && /unknown option --look/.test(look.stderr), look.stderr.slice(0, 300));
  // -o onto a folder, or through a file: a sentence and exit 1, no stack trace.
  fs.writeFileSync(path.join(dir, 'afile'), '');
  for (const [label, out, word] of [['a folder', 'themes', 'is a folder'], ['a path through a file', 'afile/out.css', 'a file']]) {
    const r = cli('acme', '#0f766e', '-o', out);
    t(`-o onto ${label} stops with a sentence, not a stack trace`, r.status === 1 && String(r.stderr).startsWith('serupa-brand: ') && String(r.stderr).includes(word) && !/\n\s+at /.test(String(r.stderr)), `exit ${r.status}: ${String(r.stderr).slice(0, 300)}`);
  }
  const piped = cli('acme', '#0f766e');
  t('without -o the CSS goes to the standard output', piped.status === 0 && piped.stdout.startsWith('/* acme') && piped.stderr.includes('acme-dark: accent'), piped.stderr.slice(0, 300));

  // In a browser, after tokens.css: each way of choosing the theme gets the brand's values.
  if (fs.existsSync(file)) {
    const css = fs.readFileSync(file, 'utf8');
    const want = made['#0f766e'].themes;
    const b = await browser();
    const page = await b.newPage();
    await page.setContent(`<!doctype html><html><head><style>${tokensCss}\n${css}</style></head><body>
      <div id="l" data-theme="acme-light"></div>
      <div id="d" data-theme="acme-dark"><div id="nl" data-theme="acme-light"></div></div>
      <div data-theme="blue-dark"><div id="bd" data-brand="acme" data-mode="dark"></div></div>
      <div id="m" data-theme="acme-light" data-contrast="more"></div></body></html>`);
    const got = await page.evaluate(() => {
      const probe = (id, prop) => {
        const el = document.getElementById(id); const p = el.appendChild(document.createElement('span'));
        p.style.color = `var(--${prop})`; const c = getComputedStyle(p).color; p.remove(); return c;
      };
      return { probe: Object.fromEntries(['l', 'd', 'nl', 'bd', 'm'].map((id) => [id, { primary: probe(id, 'accent'), surface: probe(id, 'bg-raised'), text: probe(id, 'fg') }])) };
    });
    const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
    const L = want['acme-light'], D = want['acme-dark'];
    t('data-theme="acme-light" and "acme-dark" give the brand\'s primary and the system\'s surface', got.probe.l.primary === rgb(L['accent']) && got.probe.d.primary === rgb(D['accent']) && got.probe.d.surface === rgb(D['bg-raised']) && got.probe.l.surface === rgb(L['bg-raised']), JSON.stringify(got.probe));
    t('acme-light nested in acme-dark is light again, text and all', got.probe.nl.primary === rgb(L['accent']) && got.probe.nl.text === rgb(L.fg), JSON.stringify(got.probe.nl));
    t('data-brand="acme" with data-mode="dark" in another theme gives the dark brand', got.probe.bd.primary === rgb(D['accent']), JSON.stringify(got.probe.bd));
    t('more contrast gives the stronger primary', got.probe.m.primary === rgb(L['srp-more-accent']) && got.probe.m.primary !== got.probe.l.primary, JSON.stringify(got.probe.m));
    await b.close();
  }
  // A token that names a themed one (a deprecated name is var() of its new one) follows a theme set on a section, not
  // only one set on the page. With no such token, only the rest of this block has anything to check.
  {
    const b = await browser();
    const page = await b.newPage();
    await page.setContent(`<!doctype html><html><head><style>${tokensCss}</style></head><body>
      <section id="dark" data-mode="dark"></section><section id="theme" data-theme="blue-dark"></section>
      <section id="brand" data-brand="blue" data-mode="dark"></section><section id="more" data-contrast="more"></section></body></html>`);
    const named = JSON.parse(read('tokens.json')).color.tokens.flatMap((x) => { const to = typeof x.value === 'string' && /^\{(.+)\}$/.exec(x.value)?.[1]; return to ? [[x.name, to]] : []; });
    const got = await page.evaluate((pairs) => Object.fromEntries(['dark', 'theme', 'brand', 'more'].map((id) => {
      const p = document.getElementById(id).appendChild(document.createElement('span'));
      const read = (v) => { p.style.color = `var(--${v})`; return getComputedStyle(p).color; };
      return [id, pairs.filter(([name, to]) => read(name) !== read(to)).map(([name]) => name)];
    })), named);
    const off = Object.entries(got).filter(([, names]) => names.length);
    t('a deprecated color token follows the theme of the section it is read in', !off.length, JSON.stringify(off));
    // With the system's more contrast, a section that asks for normal contrast keeps it, data-mode and all.
    await page.emulateMedia({ contrast: 'more' });
    await page.setContent(`<!doctype html><html><head><style>${tokensCss}</style></head><body>
      <section id="normal" data-mode="dark" data-contrast="normal"></section><section id="plain" data-theme="blue-dark" data-contrast="normal"></section></body></html>`);
    const track = await page.evaluate(() => ['normal', 'plain'].map((id) => {
      const p = document.getElementById(id).appendChild(document.createElement('span'));
      p.style.color = 'var(--fill)'; return getComputedStyle(p).color;
    }));
    t('data-contrast="normal" with data-mode keeps normal contrast under the system\'s more contrast', track[0] === track[1], JSON.stringify(track));
    await b.close();
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

done(report('serupa-brand', R));
