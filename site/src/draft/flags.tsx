// Throwaway: the flags on the language choices, as pixels. A flag's colors are its own, whatever the theme.
import * as React from 'react';

type Bar = [x: number, y: number, w: number, h: number, color: string];
const RED = '#c8202f', WHITE = '#ffffff', BLUE = '#2f3c7e', BLACK = '#17171a', GOLD = '#d9a520';
const FLAGS: Record<string, Bar[]> = {
  en: [[0, 0, 26, 18, WHITE], ...[0, 4, 8, 12, 16].map((y): Bar => [0, y, 26, 2, RED]), [0, 0, 12, 10, BLUE], ...[1, 3, 5, 7].flatMap((y, r) => [1, 4, 7, 10].map((x): Bar => [x - (r % 2 && x > 1 ? 1 : 0), y + 1, 1, 1, WHITE]))],
  id: [[0, 0, 26, 9, '#dc2a35'], [0, 9, 26, 9, WHITE]],
  ja: [[0, 0, 26, 18, WHITE], [11, 4, 4, 10, RED], [9, 5, 8, 8, RED], [8, 7, 10, 4, RED]],
  ar: [[0, 0, 26, 6, RED], [0, 6, 26, 6, WHITE], [0, 12, 26, 6, BLACK], [12, 7, 2, 4, GOLD], [11, 7, 4, 2, GOLD]],
};
export const Flag = ({ of }: { of: string }) => <svg className="dj-flag" viewBox="0 0 26 18" shapeRendering="crispEdges" aria-hidden="true">{FLAGS[of]!.map(([x, y, width, height, fill], i) => <rect key={i} {...{ x, y, width, height, fill }} />)}</svg>;
