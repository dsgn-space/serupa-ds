import { BATHROOM, GARDEN, PAVILION, POOL, PORCH, REEF, SEA, SEA_BED, SUITE, TERRACE } from './stayPagePhotos';
import type { StayPlace } from './stayRates';

/* A demo villa: its photos, prices and words. Pass your own as `place`. */

const seaBed = { src: SEA_BED, alt: 'A white bed under a white net tied back at the sides, on a wooden floor', credit: 'Geneva Vanderzeil' };
const fourPoster = { src: SUITE, alt: 'A four-poster bed with sheer white curtains, two lamps and a flower on the blanket', credit: 'Annie Mole' };
const gardenBed = { src: GARDEN, alt: 'A low bed with white sheets and folded robes, by a sliding screen to a red bathroom', credit: 'Brian Snelson' };

export const demoPlace: StayPlace = {
  name: 'Villa Tirta Pagi',
  line: 'A whole villa in Amed, Bali',
  photos: [
    { src: POOL, alt: 'Two sun loungers and a white umbrella on a wooden deck, with the pool and palms behind', credit: 'w00kie' },
    seaBed,
    { src: PAVILION, alt: 'The garden pool, with a small wooden pavilion under tall trees', credit: 'Shura' },
    { src: REEF, alt: 'Striped bannerfish over the coral', credit: 'Ilse Reijs and Jan-Noud Hutten' },
    { src: SEA, alt: 'Palms reflected in the pool, with the sea just past its edge', credit: 'closari' },
    { src: TERRACE, alt: 'A covered terrace with sofas and a wooden table, open to the water', credit: 'Banzai Hiroaki' },
    { src: PORCH, alt: 'A yellow porch with two hammocks, half hidden by palms', credit: 'kristin klein' },
    fourPoster, gardenBed,
    { src: BATHROOM, alt: 'A white bathroom with a long stone sink and wooden shutters', credit: 'Tjeerd Wiersma' },
  ],
  score: 4.9, count: 212, sleeps: 6, price: 2_900_000, weekendPrice: 3_400_000,
  taken: ['2026-03-20', '2026-03-21', '2026-03-22', '2026-03-28'],
  highlights: [
    { icon: 'scuba_diving', title: 'The reef is ten steps away', text: 'Masks and fins are in the shed. Go early, when the turtles are feeding.' },
    { icon: 'free_breakfast', title: 'Breakfast is made for you', text: 'Wayan comes at eight. Tell them what you like the night before.' },
    { icon: 'sunny', title: 'Sunrise from bed', text: 'Amed faces east, with Mount Agung behind it.' },
  ],
  bedrooms: [
    { name: 'Sea bedroom', beds: 'King bed', photo: seaBed },
    { name: 'Four-poster bedroom', beds: 'King bed', photo: fourPoster },
    { name: 'Garden bedroom', beds: 'Queen bed, own bathroom', photo: gardenBed },
  ],
  offers: [
    { icon: 'pool', text: 'Two pools, both yours' }, { icon: 'ac_unit', text: 'Air conditioning in every bedroom' }, { icon: 'wifi', text: 'Wifi, 95 Mbps' }, { icon: 'restaurant', text: 'Kitchen for eight' },
    { icon: 'two_wheeler', text: 'Two scooters' }, { icon: 'local_laundry_service', text: 'Washing machine' }, { icon: 'local_parking', text: 'Parking for two cars' }, { icon: 'child_care', text: 'Cot and high chair' },
  ],
  scores: [{ label: 'Clean', score: 4.9 }, { label: 'As described', score: 5 }, { label: 'Location', score: 4.8 }, { label: 'Worth the price', score: 4.7 }],
  reviews: [
    { name: 'Maya Lindqvist', when: 'February 2026', stars: 5, text: 'We swam with a turtle before breakfast, ten steps from the gate. Then there were banana pancakes.' },
    { name: 'Rizky Pratama', when: 'February 2026', stars: 5, text: 'The price on the page was the price we paid. Six of us, and nobody fought over a bedroom.' },
    { name: 'Claire Dubois', when: 'January 2026', stars: 4, text: 'Beautiful, and Wayan is so kind. The road gets loud around seven, so take the sea side if you sleep late.' },
    { name: 'Kenji Mori', when: 'January 2026', stars: 5, text: 'They kept our bags all day and lent us a room to shower in before the late flight.' },
  ],
  where: 'On the coast road in Amed, East Bali. The airport is two and a half hours away, and we can send a car.',
  near: [
    { icon: 'scuba_diving', name: 'House reef', away: '10 steps', x: 47, y: 26 },
    { icon: 'beach_access', name: 'Jemeluk Bay', away: '5 minutes on foot', x: 21, y: 32 },
    { icon: 'restaurant', name: 'Warung Enak', away: '8 minutes on foot', x: 73, y: 58 },
    { icon: 'landscape', name: 'Lempuyang Temple', away: '35 minutes by car', x: 86, y: 84 },
  ],
  rules: [
    { title: 'Arrive and leave', lines: ['Arrive from 2:00 PM', 'Leave by 12:00 PM', 'We keep your bags before and after'] },
    { title: 'At the villa', lines: ['No parties', 'Smoking outside only', 'The pool has no fence'] },
    { title: 'Getting around', lines: ['The garden bedroom has no steps', 'The other two are up one flight', 'There’s no lift'] },
  ],
};
