import type { Slot } from '../types'
import type { Trophy } from './ranks'
import type { Piece } from './words'

// What he can wear, as the pixels of figure.ts: from the left edge and the top
// of his body, 16 wide. Each takes one color a person may change.

export type Rect = readonly [x: number, y: number, w: number, h: number, color: string]

// White enough on a dark chat, and still seen on a light one.
const PAPER = '#D6D2C4'
const GOLD = '#E5B94E'
const RED = '#C9453F'
const BLUE = '#6A9BCC'
const DENIM = '#4F7CAB'
const GREEN = '#5FA66A'
const PINK = '#E0647E'
const TEAL = '#3FA796'
const VIOLET = '#7A6BD1'
const BROWN = '#9C7A54'
// Black clothes would vanish on a dark chat.
const SLATE = '#5B5F73'

// The color, some way to black.
export const shade = (color: string, by = 0.6): string =>
  `#${[1, 3, 5].map(i => Math.round(Number.parseInt(color.slice(i, i + 2), 16) * by).toString(16).padStart(2, '0')).join('')}`

type Draw = (color: string) => Rect[]
// A few have to be won first.
export type Hat = { id: Piece; color: string; lock?: Trophy; draw: Draw }
export type Outfit = {
  id: Piece; color: string; lock?: Trophy; draw: Draw
  // How much of an arm's four pixels it covers, and in what color if not its own.
  sleeve: 0 | 2 | 3
  sleeveColor?: string
  // Drawn before the rest of him.
  behind?: Draw
}
export type Shoe = {
  id: Piece; color: string; lock?: Trophy
  // From a leg's left edge and its foot, and what a sitting one's sole shows.
  draw: Draw
  sole: string
  dot?: string
}

export const HATS: readonly Hat[] = [
  { id: 'top', color: SLATE, draw: c => [[4, -9, 8, 8, c], [4, -4, 8, 2, RED], [1, -2, 14, 2, c]] },
  { id: 'party', color: PINK, draw: c => [[7, -9, 2, 2, GOLD], [7, -7, 2, 2, c], [6, -5, 4, 2, GOLD], [5, -3, 6, 2, c], [4, -1, 8, 1, GOLD]] },
  { id: 'wizard', color: VIOLET, draw: c => [[10, -10, 2, 2, c], [7, -8, 4, 2, c], [6, -6, 5, 2, c], [5, -4, 7, 2, c], [5, -3, 7, 1, GOLD], [8, -7, 1, 1, GOLD], [1, -2, 14, 2, c]] },
  { id: 'crown', color: GOLD, draw: c => [[3, -3, 10, 3, c], [3, -6, 2, 3, c], [7, -6, 2, 3, c], [11, -6, 2, 3, c], [5, -4, 1, 1, c], [10, -4, 1, 1, c], [4, -2, 1, 1, RED], [7, -2, 2, 1, BLUE], [11, -2, 1, 1, RED]] },
  { id: 'cap', color: DENIM, draw: c => [[7, -6, 2, 1, PAPER], [4, -5, 8, 1, c], [3, -4, 10, 4, c], [5, -3, 3, 2, PAPER], [12, -2, 7, 2, shade(c, 0.75)]] },
  { id: 'beanie', color: TEAL, draw: c => [[6, -9, 4, 3, PAPER], [4, -6, 8, 1, c], [3, -5, 10, 2, c], [2, -3, 12, 3, shade(c, 0.75)], [4, -3, 1, 3, c], [7, -3, 1, 3, c], [10, -3, 1, 3, c]] },
  { id: 'santa', color: RED, draw: c => [[7, -8, 6, 1, c], [5, -7, 10, 2, c], [3, -5, 10, 1, c], [2, -4, 12, 2, c], [14, -6, 2, 1, c], [14, -5, 3, 3, PAPER], [1, -2, 14, 2, PAPER]] },
  { id: 'cowboy', color: BROWN, draw: c => [[4, -8, 3, 1, c], [9, -8, 3, 1, c], [3, -7, 10, 5, c], [3, -4, 10, 1, shade(c)], [-2, -3, 2, 1, c], [16, -3, 2, 1, c], [-1, -2, 18, 2, c]] },
  { id: 'helmet', color: '#C9CDD8', lock: 'ten', draw: c => [
    [11, -8, 2, 2, RED], [11, -6, 1, 2, c], [2, -4, 12, 2, c], [0, -3, 16, 3, c], [-2, -1, 3, 8, c], [15, -1, 3, 8, c], [0, 6, 16, 2, shade(c, 0.75)],
    [1, -1, 14, 1, '#5C86B8'], [12, 0, 2, 1, '#EAF6FF'], [13, 1, 1, 1, '#EAF6FF'], [-3, 2, 1, 3, RED], [18, 2, 1, 3, RED],
  ] },
]

export const OUTFITS: readonly Outfit[] = [
  { id: 'tee', color: BLUE, sleeve: 2, draw: c => [[0, 7, 16, 5, c], [0, 11, 16, 1, shade(c, 0.8)]] },
  { id: 'sailor', color: DENIM, sleeve: 3, sleeveColor: PAPER, draw: c => [[0, 7, 16, 5, PAPER], [0, 8, 16, 1, c], [0, 10, 16, 1, c]] },
  { id: 'suit', color: SLATE, sleeve: 3, draw: c => [[0, 7, 16, 5, c], [5, 7, 6, 1, PAPER], [6, 8, 4, 2, PAPER], [7, 7, 2, 4, RED], [4, 7, 1, 3, shade(c, 0.75)], [11, 7, 1, 3, shade(c, 0.75)]] },
  { id: 'hoodie', color: GREEN, sleeve: 3, draw: c => [[0, 6, 16, 6, c], [4, 6, 8, 1, shade(c)], [6, 7, 1, 2, PAPER], [9, 7, 1, 2, PAPER], [4, 9, 8, 2, shade(c, 0.8)]] },
  { id: 'overalls', color: DENIM, sleeve: 2, sleeveColor: GOLD, draw: c => [[0, 7, 16, 3, GOLD], [3, 7, 2, 2, c], [11, 7, 2, 2, c], [3, 8, 10, 2, c], [0, 10, 16, 2, c], [3, 8, 1, 1, PAPER], [12, 8, 1, 1, PAPER], [6, 9, 4, 2, shade(c, 0.75)]] },
  { id: 'cape', color: RED, sleeve: 0, behind: c => [[-2, 5, 20, 5, c], [-3, 9, 22, 5, c], [-4, 13, 24, 3, c]], draw: c => [[0, 6, 16, 1, c], [7, 6, 2, 1, GOLD], [6, 8, 4, 1, GOLD], [5, 9, 6, 1, GOLD], [7, 10, 2, 1, GOLD]] },
  { id: 'scarf', color: TEAL, sleeve: 0, draw: c => [[-1, 6, 18, 2, c], [2, 6, 2, 2, PAPER], [7, 6, 2, 2, PAPER], [11, 8, 3, 4, c], [11, 10, 3, 1, PAPER]] },
  { id: 'sweater', color: RED, sleeve: 3, draw: c => [[0, 6, 16, 6, c], [0, 7, 16, 1, PAPER], ...Array.from({ length: 8 }, (_, i): Rect => [i * 2, i % 2 ? 9 : 10, 2, 1, PAPER]), [0, 11, 16, 1, GREEN]] },
  { id: 'space', color: '#C9CDD8', lock: 'hundred', sleeve: 3, draw: c => [
    [0, 7, 16, 5, c], [0, 7, 1, 5, shade(c, 0.75)], [15, 7, 1, 5, shade(c, 0.75)], [4, 8, 8, 3, SLATE], [5, 9, 1, 1, RED], [7, 9, 1, 1, GOLD], [9, 9, 2, 1, '#7FD6E8'], [0, 11, 16, 1, '#E8772E'],
  ] },
]

export const SHOES: readonly Shoe[] = [
  { id: 'sneakers', color: RED, sole: PAPER, draw: c => [[0, -3, 2, 1, c], [0, -2, 3, 1, c], [0, -1, 3, 1, PAPER]] },
  { id: 'boots', color: BROWN, sole: '#5E4A33', draw: c => [[0, -4, 2, 2, c], [0, -2, 3, 1, c], [0, -1, 3, 1, shade(c)]] },
  { id: 'rain', color: GOLD, sole: '#A8822F', draw: c => [[0, -4, 2, 1, PAPER], [0, -3, 2, 1, c], [0, -2, 3, 2, c]] },
  { id: 'dress', color: SLATE, sole: '#A8A69C', draw: c => [[0, -3, 2, 1, PAPER], [0, -2, 3, 2, c]] },
  { id: 'slippers', color: PINK, sole: '#A8485C', dot: PAPER, draw: c => [[0, -2, 3, 2, c], [2, -3, 1, 1, PAPER]] },
  { id: 'skates', color: BLUE, sole: PAPER, dot: GOLD, draw: c => [[0, -4, 2, 2, PAPER], [0, -3, 2, 1, c], [0, -2, 3, 1, c], [0, -1, 1, 1, GOLD], [2, -1, 1, 1, GOLD]] },
  { id: 'socks', color: GREEN, sole: PAPER, draw: c => [[0, -4, 2, 1, PAPER], [0, -3, 2, 1, c], [0, -2, 2, 1, PAPER], [0, -1, 3, 1, c]] },
  { id: 'elf', color: TEAL, sole: '#2B7367', dot: GOLD, draw: c => [[0, -3, 2, 1, GOLD], [0, -2, 3, 2, c], [3, -3, 1, 2, c]] },
  { id: 'golden', color: '#F0B92C', lock: 'week', sole: '#FFF0B5', dot: PAPER, draw: c => [[-1, -5, 1, 2, PAPER], [-1, -4, 2, 1, PAPER], [0, -3, 2, 1, c], [0, -2, 3, 1, c], [0, -1, 3, 1, '#FFF0B5']] },
]

// The bow is one more, which `/bow` puts on too.
export const EXTRAS = ['glasses', 'shades', 'mustache', 'antlers', 'stars', 'ears', 'pumpkin'] as const
// They cover his eyes: one at a time.
export const EYEWEAR: readonly string[] = ['glasses', 'shades', 'stars']

export const PIECES: Record<Slot, readonly { id: Piece; color: string; lock?: Trophy }[]> = { hat: HATS, outfit: OUTFITS, shoes: SHOES }
