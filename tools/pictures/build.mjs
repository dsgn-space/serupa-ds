// Draws every picture the components, blocks, patterns and docs show, and writes each folder's into a <name>Pictures.ts
// next to the code that uses it, so a pattern an app copies brings its own, under a name no other pattern has. Run `npm run pictures` after changing a drawing
// or the lists below; tools/test/pictures.mjs fails while a file is out of step. How the pictures are drawn, and how
// to draw another in the same style: docs/foundations/IconsAndIllustration.mdx.
import fs from 'node:fs';
import path from 'node:path';
import { animals, people } from './faces.mjs';
import { beanie, checks, giftCard, headphones, kawung, pourOver, shirt, soup, tote } from './products.mjs';
import { field, hills, panorama, portrait, sea, steps, tower } from './scenes.mjs';
import { crowd, ownColors, principles, spots, text } from './spots.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const BANNER = '// Drawn by tools/pictures/build.mjs (npm run pictures): change the drawing there, not this file.\n';

const SHIRTS = {
  LINEN: () => shirt('#e8d5ae', '#dbeafe'),
  LINEN_BACK: () => shirt('#e8d5ae', '#dbeafe', { kind: 'back' }),
  LINEN_NAVY: () => shirt('#2f55a4', '#fef3c7'),
  OXFORD: () => shirt('#9db4e0', '#fef3c7'),
  BATIK: () => shirt('#8a4b22', '#fde6cf', { print: kawung('#f3d9a4', '#fbe9c4') }),
  FLANNEL: () => shirt('#dc3a3a', '#e4e4e7', { print: checks('#6d1420', '#ffe08a') }),
  DENIM: () => shirt('#3f66a0', '#ede9fe'),
  POLO: () => shirt('#12966a', '#fee2e2', { kind: 'polo' }),
};
const pick = (o, ...names) => Object.fromEntries(names.map((n) => [n, o[n]]));

/** The pictures of each folder, by the name its code imports: a PNG of the drawing as a data URI. */
export const PICTURES = {
  'src/patterns/ProductPage': { ...pick(SHIRTS, 'LINEN', 'LINEN_BACK', 'LINEN_NAVY'), ANA: people.ana, CHEN: people.mei },
  'src/patterns/SavedItems': { LINEN: SHIRTS.LINEN, TOTE: () => tote('#e6cf9c', '#dbeafe'), POUR_OVER: () => pourOver('#f1f5f9', '#d1fae5'), BEANIE: () => beanie('#dc2626', '#e4e4e7') },
  'src/patterns/WriteReview': pick(SHIRTS, 'LINEN'),
  'src/patterns/Recipe': { SOUP: soup },
  'src/patterns/ProductCompare': { CALM_300: () => headphones('#3f3f46', '#52525b', '#dbeafe'), CALM_200: () => headphones('#a1a1aa', '#d4d4d8', '#fef3c7'), STREET_ONE: () => headphones('#1e40af', '#2563eb', '#fee2e2') },
  'src/patterns/GiftCard': { CONFETTI: () => giftCard('confetti'), LEAVES: () => giftCard('leaves'), PLAIN: () => giftCard('plain') },
  'src/patterns/OrderHistory': { ...pick(SHIRTS, 'LINEN', 'OXFORD', 'FLANNEL', 'DENIM'), TOTE: () => tote('#e6cf9c', '#dbeafe'), POUR_OVER: () => pourOver('#f1f5f9', '#d1fae5'), BEANIE: () => beanie('#dc2626', '#e4e4e7'), HEADPHONES: () => headphones('#3f3f46', '#52525b', '#dbeafe') },
  'src/patterns/Notifications': { ANA: people.ana, BUDI: people.budi },
  'src/patterns/Approvals': { DEWI: people.siti, KOFI: people.kofi, LENA: people.lena },
  'src/patterns/OrderStatus': { LINEN: SHIRTS.LINEN, TOTE: () => tote('#e6cf9c', '#dbeafe') },
  'src/patterns/Checkout': { TOTE: () => tote('#e6cf9c', '#dbeafe'), BEANIE: () => beanie('#dc2626', '#e4e4e7') },
  'src/patterns/Dashboard': { ANA: people.ana, BUDI: people.budi, CHEN: people.mei, DEWI: people.siti },
  'src/patterns/TeamMembers': { ANA: people.ana, BUDI: people.budi, CHEN: people.mei, DEWI: people.siti },
  'src/patterns/ActivityLog': { ANA: people.ana, BUDI: people.budi, CHEN: people.mei, DEWI: people.siti },
  'src/patterns/Messages': { ANA: people.ana, BUDI: people.budi, CHEN: people.mei, DEWI: people.siti, LENA: people.lena },
  'src/patterns/ListSearch': { ANA: people.ana, BUDI: people.budi, CHEN: people.mei, DEWI: people.siti },
  'src/patterns/ListDetail': { ANA: people.ana, BUDI: people.budi, CHEN: people.mei, DEWI: people.siti },
  'src/patterns/DetailPage': { ANA: people.ana, BUDI: people.budi, CHEN: people.mei },
  'src/patterns/TaskBoard': { ANA: people.ana, BUDI: people.budi, CHEN: people.mei },
  'src/patterns/Profile': { ANA: people.ana },
  'src/patterns/SendMoney': { DEWI: people.siti, CHEN: people.mei, LENA: people.lena },
  'src/patterns/Leaderboard': { ANA: people.ana, DEWI: people.siti, CHEN: people.mei, SARA: people.grace, KOFI: people.kofi, LENA: people.lena },
  'src/patterns/CourseOverview': { LENA: people.lena },
  'src/blocks/Workspace': { ANA: people.ana },
  'src/blocks/SiteHeader': { ANA: people.ana },
  'src/blocks/AuthLayout': { DUSK: () => hills('dusk', 120, 130), DEWI: people.siti },
  'src/patterns/Landing': { HILLS: () => hills('dusk', 200, 90), ANA: people.ana, BUDI: people.budi, CHEN: people.mei, DEWI: people.siti, KOFI: people.kofi },
  'src/patterns/ShareDialog': { ANA: people.ana, BUDI: people.budi, CHEN: people.mei },
  'src/patterns/PermissionRequest': { ANA: people.ana, BUDI: people.budi, CHEN: people.mei, DEWI: people.siti },
  'src/patterns/PageShell': { ADA: people.ada, ANA: people.ana, BUDI: people.budi, CHEN: people.mei, DEWI: people.siti },
  'src/patterns/Reviews': { ANA: people.ana, CHEN: people.mei, SARA: people.grace, KOFI: people.kofi, LENA: people.lena },
  'src/patterns/ReturnRequest': { LINEN: SHIRTS.LINEN, TOTE: () => tote('#e6cf9c', '#dbeafe'), BEANIE: () => beanie('#a1a1aa', '#ede9fe') },
  'src/patterns/Booking': { SEA: () => sea(160, 100), SUNSET: () => hills('sunset', 100, 63), NOON: () => hills('noon', 100, 63) },
  'src/patterns/EventRegistration': { COVER: () => hills('dusk', 200, 75), ANA: people.ana, CHEN: people.mei, DEWI: people.siti, KOFI: people.kofi },
  'src/patterns/Article': { COVER: () => hills('noon', 200, 75), VIEWS: () => hills('sunset', 100, 50), OFFLINE: () => sea(100, 50), ANA: people.ana },
  'src/patterns/Appointment': { SARI: people.grace },
  'src/patterns/Agenda': { ANA: people.ana, CHEN: people.mei, DEWI: people.siti, EKO: people.budi, KOFI: people.kofi, LENA: people.lena, SARA: people.grace, TOMAS: people.ken },
  'src/patterns/SupportTicket': { ANA: people.ana, RINA: people.siti },
  'src/patterns/AcceptInvite': { DEWI: people.siti, CHEN: people.mei, EKO: people.budi, SARA: people.grace },
  'src/blocks/CartSummary': pick(SHIRTS, 'LINEN', 'OXFORD', 'BATIK'),
  'src/blocks/ProductGrid': pick(SHIRTS, 'LINEN', 'OXFORD', 'BATIK', 'FLANNEL', 'DENIM', 'POLO'),
  'src/components/Avatar': { ADA: people.ada, ATLAS: animals.bear, DESIGN: animals.cat },
  'src/components/AvatarGroup': { ADA: people.ada, GRACE: people.grace, ALAN: people.ken, KATHERINE: people.mei },
  'src/components/Button': { DUSK: () => hills('dusk', 120, 40), NOON: () => hills('noon', 120, 40) },
  'src/components/Carousel': { DUSK: () => hills('dusk'), NOON: () => hills('noon'), SUNSET: () => hills('sunset'), NIGHT: () => hills('night') },
  'src/components/Image': { DUSK: () => hills('dusk', 100, 63) },
  'src/components/ImageCropper': { PHOTO: portrait, STRIP: panorama },
  'src/components/Lightbox': { DUSK: () => hills('dusk', 100, 63), SEA: sea, TOWER: tower, FIELD: field },
  'src/components/Prose': { STEPS: steps },
};
/** Real photos, for the patterns where a drawing can't do the job: for each folder, the files of photos/ it uses. Who took
    each one, and its license, is in photos/README.md. */
export const PHOTOS = {
  'src/patterns/StayPage': ['POOL', 'SEA_BED', 'PAVILION', 'REEF', 'SEA', 'TERRACE', 'PORCH', 'SUITE', 'GARDEN', 'BATHROOM'],
  'src/patterns/RoomPicker': ['BATHROOM', 'GARDEN', 'PORCH', 'SEA', 'SEA_BED', 'SUITE', 'TERRACE'],
  'src/patterns/StayCheckout': ['SEA_BED'],
};
const photo = (name) => fs.readFileSync(path.join(import.meta.dirname, 'photos', `${name}.avif`)).toString('base64');
const uri = (p, scale) => 'data:image/png;base64,' + p.png(scale).toString('base64');
const quoted = (k) => (/^\w+$/.test(k) ? k : `'${k}'`);
const drawings = (set) => Object.entries(set).map(([k, f]) => `  ${quoted(k)}: '${text(f())}',\n`).join('');

/** Every file this writes, by its path from the repository, with its text. */
export function files() {
  const own = ownColors(crowd());
  const out = {
    'src/components/Illustration/pictures.ts': `${BANNER}// Each drawing as rows of dots, which src/internal/dots.tsx reads.\nexport const PICTURES = {\n${drawings(spots)}} as const;\n`,
    'docs/principlePictures.ts': `${BANNER}// One for each design principle, as rows of dots, which src/internal/dots.tsx reads.\nexport const PRINCIPLE_PICTURES: Record<string, string> = {\n${drawings(principles)}};\n// Inclusion's people, drawn over it in their own colors.\nexport const PEOPLE = {\n  colors: ['${own.colors.join("', '")}'],\n  rows: '${own.rows}',\n};\n`,
  };
  for (const [dir, set] of Object.entries(PICTURES))
    out[`${dir}/${path.basename(dir).replace(/^./, (c) => c.toLowerCase())}Pictures.ts`] = `${BANNER}// The demo's pictures, inside the code so it loads nothing from another server.\n` + Object.entries(set).map(([k, f]) => `export const ${k} = '${uri(f(), 8)}';\n`).join('');
  for (const [dir, names] of Object.entries(PHOTOS))
    out[`${dir}/${path.basename(dir).replace(/^./, (c) => c.toLowerCase())}Photos.ts`] = '// Written by tools/pictures/build.mjs (npm run pictures) from tools/pictures/photos/: change the files there, not this one.\n// The demo\'s photos, inside the code so it loads nothing from another server. Each is CC BY 2.0: keep its credit.\n' + names.map((n) => `export const ${n} = 'data:image/avif;base64,${photo(n)}';\n`).join('');
  // A preview page is one plain HTML file, so its pictures go in it: every data URI marked with its picture's name.
  for (const [dir, set] of Object.entries(PICTURES)) {
    const file = `${dir}/preview.html`;
    if (!fs.existsSync(path.join(ROOT, file))) continue;
    const html = fs.readFileSync(path.join(ROOT, file), 'utf8'), next = html.replace(/\/\* picture:(\w+) \*\/ '[^']*'/g, (_, k) => `/* picture:${k} */ '${uri(set[k](), 8)}'`);
    if (next.includes('/* picture:')) out[file] = next;
  }
  return out;
}

if (process.argv[1] === import.meta.filename) {
  let n = 0;
  for (const [file, code] of Object.entries(files())) {
    const to = path.join(ROOT, file);
    if (fs.existsSync(to) && fs.readFileSync(to, 'utf8') === code) continue;
    fs.writeFileSync(to, code); n++;
  }
  console.log(`Pictures drawn: ${n} file${n === 1 ? '' : 's'} changed`);
}
