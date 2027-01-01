// What the Icons and illustration page (docs/foundations/IconsAndIllustration.mdx) draws: the pictures themselves,
// from the same files the components, patterns and stories take them from.
import * as React from 'react';
import { Illustration, type IllustrationName } from '../src/components/Illustration/Illustration';
import { Dots } from '../src/internal/dots';
import { ADA, ATLAS, DESIGN } from '../src/components/Avatar/avatarPictures';
import { ALAN, GRACE, KATHERINE } from '../src/components/AvatarGroup/avatarGroupPictures';
import { DUSK, NIGHT, NOON, SUNSET } from '../src/components/Carousel/carouselPictures';
import { BATIK, FLANNEL, LINEN, POLO } from '../src/blocks/ProductGrid/productGridPictures';
import { BEANIE, POUR_OVER, TOTE } from '../src/patterns/SavedItems/savedItemsPictures';
import { STREET_ONE } from '../src/patterns/ProductCompare/productComparePictures';

const panel: React.CSSProperties = { display: 'grid', placeItems: 'center', padding: 'var(--spacing-6)', border: 'var(--border-width-1) solid var(--border-subtle)', borderRadius: 'var(--radius-container)', background: 'var(--bg-raised)' };
const grid = (min: string): React.CSSProperties => ({ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${min}), 1fr))`, gap: 'var(--spacing-4)' });

const SPOTS: [IllustrationName, string][] = [['empty', 'Nothing here yet'], ['search', 'No results'], ['error', 'Something broke'], ['offline', 'No connection'], ['no-access', 'Not allowed in'], ['success', 'Done']];
/** The Illustration component's six pictures, each with its name and what it says. */
export const IllustrationGallery = () => <ul role="list" className="sb-unstyled" style={{ ...grid('13rem'), padding: 0, listStyle: 'none' }}>
  {SPOTS.map(([n, says]) => <li key={n} style={{ ...panel, gap: 'var(--spacing-2)', textAlign: 'center', fontSize: 'var(--text-sm)' }}><Illustration name={n} /><code>{n}</code><span style={{ color: 'var(--fg-secondary)' }}>{says}</span></li>)}
</ul>;

const TONES: [string, string][] = [['ink', 'Outline'], ['deep', 'Shadow'], ['main', 'Color'], ['soft', 'Light'], ['light', 'Highlight']];
/** The five tones of one color, and how two of them meet. */
export const IllustrationTones = () => <div className="sb-unstyled" style={panel}>
  <svg viewBox="0 0 80 24" role="img" aria-label="Five squares of one color from dark to light, with a checkerboard where each meets the next" className="srp-illustration srp-illustration--lg">
    <Dots rows={Array.from({ length: 16 }, () => 'a13aB4b12bC4c12cD4d12dE4e15').join('/')} />
  </svg>
  <span style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', inlineSize: '15rem', fontSize: 'var(--text-xs)', textAlign: 'center' }}>{TONES.map(([t, name]) => <span key={t}>{name}</span>)}</span>
</div>;

type Shown = [src: string, alt: string][];
const Pictures = ({ list, min, rounded = 'var(--radius-container)' }: { list: Shown; min: string; rounded?: string }) => <ul role="list" className="sb-unstyled" style={{ ...grid(min), padding: 0, listStyle: 'none' }}>
  {list.map(([src, alt]) => <li key={alt}><img src={src} alt={alt} style={{ display: 'block', inlineSize: '100%', blockSize: 'auto', borderRadius: rounded }} /></li>)}
</ul>;
export const FaceSamples = () => <Pictures min="5rem" rounded="var(--radius-pill)" list={[[ADA, 'A person with long brown hair'], [GRACE, 'A person with curly dark hair'], [ALAN, 'A person with a red beard'], [KATHERINE, 'A person with a bun and glasses'], [ATLAS, 'A bear'], [DESIGN, 'An orange cat']]} />;
export const ProductSamples = () => <Pictures min="9rem" list={[[LINEN, 'A sand linen shirt'], [BATIK, 'A brown batik shirt'], [FLANNEL, 'A red check shirt'], [POLO, 'A green polo shirt'], [TOTE, 'A canvas tote bag'], [POUR_OVER, 'A coffee pour-over set'], [BEANIE, 'A red wool beanie'], [STREET_ONE, 'Blue headphones']]} />;
export const SceneSamples = () => <Pictures min="14rem" list={[[NOON, 'Hills and a lake at noon'], [DUSK, 'The same hills at dusk'], [SUNSET, 'A desert at sunset'], [NIGHT, 'The hills at night']]} />;
