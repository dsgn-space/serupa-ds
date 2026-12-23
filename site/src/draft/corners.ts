// Throwaway: the three corners of the roundness box, after Material's rounded_corner: a dotted square with one corner drawn.
import type { IconData } from '../../../src/material/types';

const DOTS = [[160, -760], [320, -760], [160, -600], [160, -440], [160, -280], [160, -120], [320, -120], [480, -120], [640, -120], [800, -120], [800, -280]].map(([x, y]) => `M${x! - 40} ${y}a40 40 0 1 0 80 0a40 40 0 1 0-80 0z`).join('');
/** The corner's line is 80 thick, and r is the radius down its middle. */
const corner = (name: string, r: number): IconData => { const out = r ? r + 40 : 0, inn = Math.max(0, r - 40); return { name, d: `${DOTS}M480-800H${840 - out}A${out} ${out} 0 0 1 840 ${out - 800}V-440a40 40 0 0 1-80 0V${inn - 720}A${inn} ${inn} 0 0 0 ${760 - inn}-720H480a40 40 0 0 1 0-80z` }; };
export const CORNERS = { sharp: corner('corner_sharp', 0), default: corner('corner_default', 140), round: corner('corner_round', 320) };
