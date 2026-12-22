// The changelog a release ships (tools/changelog.mjs forRelease, which tools/publish.mjs writes into the prebuilt
// commit): the file's opening, the sections of the release's major only, their links, and a link to the whole file.
//   node tools/test/changelog.mjs
import fs from 'node:fs';
import path from 'node:path';
import { report, done, PROJECT } from './lib.mjs';
import { forRelease, withLinks } from '../changelog.mjs';

const R = [];
const t = (name, ok, detail = '') => R.push({ name, ok: !!ok, detail });
const repo = 'https://github.com/o/r';
const log = withLinks(['# Changelog', '', 'Intro.', '', '## [Unreleased]', '', '## [17.1.0] - 2026-12-01', '', '- b', '',
  '## [17.0.0] - 2026-11-30', '', '- a', '', '## [16.1.0] - 2026-11-16', '', '- old', '', '## 1.0.0', '', '- first'].join('\n'), repo);
const out = forRelease(log, '17.1.0', repo);
t('keeps the opening', out.startsWith('# Changelog\n\nIntro.'), out.slice(0, 40));
t('keeps the release\'s major', out.includes('## [17.1.0]') && out.includes('## [17.0.0]') && out.includes('- a'));
t('leaves out earlier majors and Unreleased', !out.includes('## [16.1.0]') && !out.includes('## 1.0.0') && !out.includes('Unreleased'), out);
t('links its versions', out.includes(`[17.0.0]: ${repo}/compare/v16.1.0...v17.0.0`) && out.includes(`[17.1.0]: ${repo}/compare/v17.0.0...v17.1.0`), out);
t('links the whole changelog', out.includes(`${repo}/blob/main/CHANGELOG.md`));
const real = fs.readFileSync(path.join(PROJECT, 'CHANGELOG.md'), 'utf8');
const version = JSON.parse(fs.readFileSync(path.join(PROJECT, 'package.json'), 'utf8')).version;
const shipped = forRelease(real, version, repo);
t(`the ${version} release ships under a fifth of the whole file`, shipped.length < real.length / 5 && shipped.includes(`## [${version}]`), `${shipped.length} of ${real.length} bytes`);
done(report('Changelog', R));
