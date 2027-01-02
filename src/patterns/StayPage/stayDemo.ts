import { BATHROOM, GARDEN, PAVILION, POOL, PORCH, REEF, SEA, SEA_BED, SUITE, TERRACE } from './stayPagePhotos';
import { AcUnit, BeachAccess, ChildCare, FreeBreakfast, Landscape, LocalLaundryService, LocalParking, Pool, Restaurant, ScubaDiving, Sunny, TwoWheeler, Wifi } from '../../material/outlined';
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
    { icon: ScubaDiving, title: 'Beachfront', text: 'House reef 10 steps from the villa, snorkel gear included.' },
    { icon: FreeBreakfast, title: 'Breakfast included', text: 'Cooked fresh at the villa every morning.' },
    { icon: Sunny, title: 'Sunrise views', text: 'East-facing bedrooms with views of Lombok Strait.' },
  ],
  bedrooms: [
    { name: 'Sea bedroom', beds: 'King bed', photo: seaBed },
    { name: 'Four-poster bedroom', beds: 'King bed', photo: fourPoster },
    { name: 'Garden bedroom', beds: 'Queen bed, own bathroom', photo: gardenBed },
  ],
  offers: [
    { icon: Pool, text: '2 private pools' }, { icon: AcUnit, text: 'Air conditioning in every bedroom' }, { icon: Wifi, text: 'Wifi, 95 Mbps' }, { icon: Restaurant, text: 'Full kitchen' },
    { icon: TwoWheeler, text: '2 scooters' }, { icon: LocalLaundryService, text: 'Washing machine' }, { icon: LocalParking, text: 'Free parking for 2 cars' }, { icon: ChildCare, text: 'Cot and high chair' },
  ],
  scores: [{ label: 'Clean', score: 4.9 }, { label: 'Accuracy', score: 5 }, { label: 'Location', score: 4.8 }, { label: 'Value', score: 4.7 }],
  reviews: [
    { name: 'Maya Lindqvist', when: 'February 2026', stars: 5, text: 'We went snorkeling with turtles before breakfast. The reef really is right outside the gate.' },
    { name: 'Rizky Pratama', when: 'February 2026', stars: 5, text: 'Plenty of space for six of us, and no hidden fees at checkout.' },
    { name: 'Claire Dubois', when: 'January 2026', stars: 4, text: 'Beautiful villa and a very kind host. The road gets busy from 7 AM, so choose the sea-side bedroom.' },
    { name: 'Kenji Mori', when: 'January 2026', stars: 5, text: 'They stored our bags and let us shower before a late flight.' },
  ],
  where: 'Amed, East Bali. 2.5 hours from the airport, with transfers available.',
  near: [
    { icon: ScubaDiving, name: 'House reef', away: '10 steps' },
    { icon: BeachAccess, name: 'Jemeluk Bay', away: '5 minutes on foot' },
    { icon: Restaurant, name: 'Warung Enak', away: '8 minutes on foot' },
    { icon: Landscape, name: 'Lempuyang Temple', away: '35 minutes by car' },
  ],
  rules: [
    { title: 'Check-in and checkout', lines: ['Check-in after 2:00 PM', 'Checkout before 12:00 PM', 'Free luggage storage'] },
    { title: 'House rules', lines: ['No parties', 'No smoking indoors', 'Unfenced pool'] },
    { title: 'Accessibility', lines: ['Step-free garden bedroom', 'Two bedrooms upstairs', 'No elevator'] },
  ],
};
