// The pixel pictures (tools/pictures/): every file they are written into matches its drawing, no page still carries a
// hand-drawn stand-in, and the pictures stay small.
//   node tools/test/pictures.mjs
import fs from 'node:fs';
import path from 'node:path';
import { PICTURES, files } from '../pictures/build.mjs';
import { PROJECT, done, report } from './lib.mjs';

const R = [];
const t = (name, ok, detail) => R.push({ name, ok: !!ok, detail });
const read = (f) => (fs.existsSync(path.join(PROJECT, f)) ? fs.readFileSync(path.join(PROJECT, f), 'utf8') : null);

const drawn = files(), stale = Object.entries(drawn).filter(([f, code]) => read(f) !== code).map(([f]) => f);
t('every pictures file matches its drawing (npm run pictures)', !stale.length, stale.join(', '));
const heavy = Object.entries(PICTURES).flatMap(([dir, set]) => Object.entries(set).map(([k, f]) => [`${dir} ${k}`, f().png(8).length])).filter(([, n]) => n > 6 * 1024);
t('each picture is at most 6 KB', !heavy.length, heavy.map(([k, n]) => `${k}: ${n}`).join(', '));
// Shapes a picture never needs: a stand-in photo, product or landscape is drawn in tools/pictures/, not as a loose SVG.
const loose = Object.keys(PICTURES).flatMap((dir) => fs.readdirSync(path.join(PROJECT, dir)).filter((f) => /\.(tsx|html)$/.test(f) && !/\.test\.tsx$/.test(f)).map((f) => `${dir}/${f}`)).filter((f) => read(f).includes('data:image/svg+xml'));
t('a folder with drawn pictures has no hand-made SVG picture beside them', !loose.length, loose.join(', '));


done(report('Pictures', R));
