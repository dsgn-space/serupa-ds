import { BATHROOM, GARDEN, PORCH, SEA, SEA_BED, SUITE, TERRACE } from './roomPickerPhotos';
import { Bed, KingBed, SquareFoot, Sunny, Waves, Yard } from '../../material/outlined';
import type { RoomType } from './roomRates';

/* A demo hotel's rooms. Pass your own as `rooms`. */

const bathroom = { src: BATHROOM, alt: 'A white bathroom with a long stone sink and wooden shutters', credit: 'Tjeerd Wiersma' };

export const demoRooms: RoomType[] = [
  { id: 'garden', name: 'Garden room', description: 'Ground-floor room with a private porch and hammock.', sleeps: 2,
    photos: [{ src: GARDEN, alt: 'A low bed with white sheets and folded robes, by a sliding screen to a red bathroom', credit: 'Brian Snelson' }, { src: PORCH, alt: 'A yellow porch with two hammocks, half hidden by palms', credit: 'kristin klein' }, bathroom],
    facts: [{ icon: Bed, text: 'Queen bed' }, { icon: SquareFoot, text: '22 m²' }, { icon: Yard, text: 'Garden view' }], price: 650_000, weekendPrice: 800_000, full: ['2026-03-21', '2026-03-22'] },
  { id: 'sea', name: 'Sea room', description: 'Upper-floor room with a balcony overlooking the sea.', sleeps: 3,
    photos: [{ src: SEA_BED, alt: 'A white bed under a white net tied back at the sides, on a wooden floor', credit: 'Geneva Vanderzeil' }, { src: SEA, alt: 'Palms reflected in the pool, with the sea just past its edge', credit: 'closari' }, bathroom],
    facts: [{ icon: KingBed, text: 'King bed' }, { icon: SquareFoot, text: '28 m²' }, { icon: Waves, text: 'Sea view' }], price: 950_000, weekendPrice: 1_150_000, full: ['2026-03-14', '2026-03-21'] },
  { id: 'suite', name: 'Sunrise suite', description: 'Corner suite with a private terrace and a sofa bed.', sleeps: 4,
    photos: [{ src: SUITE, alt: 'A four-poster bed with sheer white curtains, two lamps and a flower on the blanket', credit: 'Annie Mole' }, { src: TERRACE, alt: 'A covered terrace with sofas and a wooden table, open to the water', credit: 'Banzai Hiroaki' }, bathroom],
    facts: [{ icon: KingBed, text: 'King and sofa bed' }, { icon: SquareFoot, text: '46 m²' }, { icon: Sunny, text: 'Sunrise terrace' }], price: 1_750_000, weekendPrice: 2_050_000, full: ['2026-03-21'] },
];
