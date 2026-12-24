import type { Frame } from './figure'
import type { Rank, Trophy } from './ranks'
import { shade } from './wardrobe'
import type { Rect } from './wardrobe'

// The trophies' pictures, 11 by 11, a letter a pixel, and the ranks' badges.

const INKS: Record<string, string> = {
  Y: '#E9B93A', O: '#E8772E', R: '#D0443C', P: '#E46A9B', V: '#8F6BE0', B: '#4E93E0', T: '#3FA796', G: '#4FA85E',
  W: '#E3DFD2', S: '#9A978C', K: '#55534C', N: '#9C7A54', C: '#D97757',
}

export const sprite = (rows: readonly string[]): Rect[] =>
  rows.flatMap((row, y) => [...row.matchAll(/([A-Z])\1*/g)].map((run): Rect => [run.index ?? 0, y, run[0].length, 1, INKS[run[1] ?? ''] ?? '#808080']))

const FLAME = ['.....O.....', '....OO.....', '....OOO.O..', '..O.OOOOO..', '..OOOOOOOO.', '.OOOYYOOOO.', '.OOYYYYOOO.', '.OOYYWYYOO.', '.OOYWWWYOO.', '..OOYWYOO..', '...OOOOO...']

export const ICONS: Record<Trophy | 'secret', readonly string[]> = {
  first: ['...........', '..GG...GG..', '.GGGG.GGGG.', '..GGGGGGG..', '.....G.....', '.....G.....', '.NNNNNNNNN.', '.NNNNNNNNN.', '..OOOOOOO..', '..OOOOOOO..', '...OOOOO...'],
  week: FLAME,
  month: FLAME.map(row => row.replace(/O/g, 'V').replace(/Y/g, 'P')),
  regular: ['..K.....K..', '.RRRRRRRRR.', '.RRRRRRRRR.', '.WWWWWWWWW.', '.WWWWWWWGW.', '.WWWWWWGGW.', '.WGWWWGGWW.', '.WGGWGGWWW.', '.WWGGGWWWW.', '.WWWGWWWWW.', '.WWWWWWWWW.'],
  hundred: ['...........', 'RRRRRRRRRRR', '...........', '.Y.YYY.YYY.', 'YY.Y.Y.Y.Y.', '.Y.Y.Y.Y.Y.', '.Y.Y.Y.Y.Y.', '.Y.YYY.YYY.', '...........', 'RRRRRRRRRRR', '...........'],
  billion: ['...YYYYY...', '..YYYYYYY..', '.YYOOOOOYY.', '.YYYYOYYYY.', 'YYYYYOYYYYY', 'YYYYYOYYYYY', 'YYYYYOYYYYY', '.YYYYOYYYY.', '.YYYYOYYYY.', '..YYYYYYY..', '...YYYYY...'],
  ten: ['...WWWWW...', '..WWWWWWW..', '.WWSSWWWWW.', '.WWSSWWWSW.', 'WWWWWWWWWWW', 'WWWWWWSSWWW', 'WSWWWSSSSWW', '.WWWWWSSWW.', '.WWSWWWWWW.', '..WWWWWWW..', '...WWWWW...'],
  bigday: ['.....R.....', '....RRR....', '....WWW....', '...WWWWW...', '...WBBBW...', '...WBBBW...', '...WWWWW...', '..RWWWWWR..', '.RRWWWWWRR.', '.R..OYO..R.', '.....O.....'],
  talk: ['...........', '.WWWWWWWWW.', 'WWWWWWWWWWW', 'WWWWWWWWWWW', 'WWKWWKWWKWW', 'WWWWWWWWWWW', 'WWWWWWWWWWW', '.WWWWWWWWW.', '..WWW......', '..WW.......', '..W........'],
  talker: ['BBBBBBBB...', 'BBBBBBBB...', 'BWBWBWBB...', 'BBBBBBBB...', 'BBBGGGGGGGG', 'BB.GGGGGGGG', 'B..GGWGWGWG', '...GGGGGGGG', '...GGGGGGGG', '........GG.', '.........G.'],
  owl: ['...YYYY....', '..YYY......', '.YYY.....W.', '.YYY....WWW', 'YYYY.....W.', 'YYYY.......', 'YYYY.......', '.YYYY......', '.YYYYY...Y.', '..YYYYYYYY.', '....YYYY...'],
  bird: ['.....Y.....', '.Y...Y...Y.', '..Y.....Y..', '....OOO....', '...OOOOO...', '..OOOOOOO..', 'Y.OOOOOOO.Y', '..OOOOOOO..', 'BBBBBBBBBBB', '.BBBBBBBBB.', '...BBBBB...'],
  weekend: ['....RRR....', '..RRWWWRR..', '.RRWWWWWRR.', 'RRRWWWWWRRR', 'R..R.N.R..R', '.....N.....', '.....N.....', '.....N.....', '.....N.....', '..YYYYYYY..', 'YYYYYYYYYYY'],
  models: ['.....R.....', '.....S.....', '.SSSSSSSSS.', '.SSSSSSSSS.', '.STTSSSTTS.', '.STTSSSTTS.', '.SSSSSSSSS.', '.SSWWWWWSS.', '.SSSSSSSSS.', '...S...S...', '..SS...SS..'],
  style: ['...........', 'VV.......VV', 'VVVV...VVVV', 'VVVVVVVVVVV', 'VVVVPPPVVVV', 'VVVVPPPVVVV', 'VVVVPPPVVVV', 'VVVVVVVVVVV', 'VVVV...VVVV', 'VV.......VV', '...........'],
  friend: ['...PP.PP...', '...PP.PP...', '...PP.PP...', 'PP.......PP', 'PP.PPPPP.PP', 'PP.PPPPP.PP', '..PPPPPPP..', '.PPPPPPPPP.', '.PPPPPPPPP.', '.PPPPPPPPP.', '..PPP.PPP..'],
  dizzy: ['...VVVVV...', '..VV...VV..', '.VV.VVV.VV.', '.V.VV.VV.V.', '.V.V...V.V.', '.V.V.V.V.V.', '.V.V.VVV.V.', '.V.VV...VV.', '.VV.VVVVV..', '..VV.......', '...VVVVVV..'],
  rain: ['.YY.....YY.', 'YYYY...YYYY', 'YYYY...YYYY', '.YY..YY.YY.', '....YYYY...', '....YYYY...', '.....YY....', 'N.........N', 'NNNNNNNNNNN', '.NNNNNNNNN.', '..NNNNNNN..'],
  duel: ['BB..BB.....', '.BBBB......', '..BB.......', '.BBBB......', 'BB..BB.....', '......CCC..', '.....CC.CC.', '.....C...C.', '.....C...C.', '.....CC.CC.', '......CCC..'],
  master: ['.YYYYYYYYY.', 'YYYYYYYYYYY', 'Y.YWYYYYY.Y', 'Y.YWYYYYY.Y', 'YYYWYYYYYYY', '..YYYYYYY..', '...YYYYY...', '.....Y.....', '.....Y.....', '...NNNNN...', '..NNNNNNN..'],
  secret: ['...SSSSS...', '..SS...SS..', '..SS...SS..', '.......SS..', '.....SSS...', '.....SS....', '.....SS....', '...........', '.....SS....', '.....SS....', '...........'],
}
// The shape alone, of what is still to come.
export const faded = (rects: readonly Rect[]): Rect[] => rects.map(([x, y, w, h]): Rect => [x, y, w, h, '#80808066'])

// A padlock in the lower right corner of a picture, sized to it.
const LOCK: readonly Rect[] = [[1, 0, 3, 1, '#A8A59A'], [1, 1, 1, 2, '#A8A59A'], [3, 1, 1, 2, '#A8A59A'], [0, 3, 5, 4, '#A8A59A'], [2, 4, 1, 2, '#3A3934']]
export const lockOn = ([x, y, w, h]: Frame): Rect[] => {
  const size = h / 16
  return LOCK.map(([left, top, wide, tall, color]): Rect => [x + w + (left - 6) * size, y + h + (top - 8) * size, wide * size, tall * size, color])
}

// What he lifts when he has won one, as large as his envelope.
export const CUP: readonly Rect[] = [
  [20, 0, 12, 2, '#E9B93A'], [21, 2, 10, 3, '#E9B93A'], [23, 5, 6, 1, '#E9B93A'], [22, 1, 2, 3, '#FBE7A6'],
  [18, 1, 2, 1, '#C2922A'], [18, 2, 1, 2, '#C2922A'], [19, 4, 2, 1, '#C2922A'], [32, 1, 2, 1, '#C2922A'], [33, 2, 1, 2, '#C2922A'], [31, 4, 2, 1, '#C2922A'],
  [25, 6, 2, 1, '#C2922A'], [22, 7, 8, 2, '#8A5F3C'],
]

const light = (color: string, by: number): string =>
  `#${[1, 3, 5].map(i => Math.round(255 - (255 - Number.parseInt(color.slice(i, i + 2), 16)) * by).toString(16).padStart(2, '0')).join('')}`
const GOLD = '#E9B93A'
const PALE = '#F3EFE2'

const chevrons = (n: number): Rect[] => Array.from({ length: n }, (_, i): Rect[] => {
  const y = 14 - n * 2 + i * 4 - 3
  return [[11, y + 3, 2, 2, PALE], [9, y + 2, 2, 2, PALE], [13, y + 2, 2, 2, PALE], [7, y + 1, 2, 2, PALE], [15, y + 1, 2, 2, PALE]]
}).flat()
const star: Rect[] = [[11, 4, 2, 3, PALE], [10, 6, 4, 2, PALE], [6, 8, 12, 2, PALE], [8, 10, 8, 2, PALE], [8, 12, 3, 2, PALE], [13, 12, 3, 2, PALE], [7, 14, 2, 1, PALE], [15, 14, 2, 1, PALE]]
const gem: Rect[] = [[8, 5, 8, 2, '#D8F1FF'], [6, 7, 12, 2, '#A9DCFA'], [7, 9, 10, 2, '#D8F1FF'], [8, 11, 8, 2, '#A9DCFA'], [9, 13, 6, 2, '#D8F1FF'], [11, 15, 2, 2, '#A9DCFA'], [10, 7, 4, 2, '#FFFFFF']]
const egg: Rect[] = [[10, 5, 4, 1, PALE], [9, 6, 6, 2, PALE], [8, 8, 8, 6, PALE], [9, 14, 6, 1, PALE], [10, 8, 2, 2, '#D97757'], [13, 10, 2, 2, '#D97757'], [9, 12, 2, 1, '#D97757']]
const face: Rect[] = [[4, 9, 16, 3, '#D97757'], [6, 5, 12, 9, '#D97757'], [8, 7, 2, 2, '#141413'], [14, 7, 2, 2, '#141413'], [7, 14, 1, 2, '#D97757'], [9, 14, 1, 2, '#D97757'], [14, 14, 1, 2, '#D97757'], [16, 14, 1, 2, '#D97757']]
const crown: Rect[] = [[7, -3, 10, 3, GOLD], [7, -6, 2, 3, GOLD], [11, -6, 2, 3, GOLD], [15, -6, 2, 3, GOLD], [11, -2, 2, 1, '#D0443C']]
const wings: Rect[] = [[0, 3, 8, 2], [1, 5, 7, 2], [2, 7, 6, 2], [4, 9, 4, 2]].flatMap(([x = 0, y = 0, w = 0, h = 0]): Rect[] => [[x - 6, y, w, h, y % 4 === 3 ? '#E3DFD2' : '#BDB9AC'], [30 - x - w, y, w, h, y % 4 === 3 ? '#E3DFD2' : '#BDB9AC']])

const EMBLEMS: Record<Rank, readonly [color: string, before: readonly Rect[], on: readonly Rect[]]> = {
  rookie: ['#8C8A80', [], egg],
  bronze: ['#B4713A', [], chevrons(1)],
  silver: ['#8F98A8', [], chevrons(2)],
  gold: ['#D9A021', [], chevrons(3)],
  platinum: ['#4BA3A6', [], star],
  emerald: ['#2B9A62', [], gem],
  diamond: ['#3F86DB', wings, gem],
  master: ['#7F5BD6', crown, gem],
  grandmaster: ['#C43C62', [...wings, ...crown], gem],
  legend: ['#2E3148', [...wings, ...crown], face],
}
export const rankColor = (rank: Rank): string => (rank === 'legend' ? GOLD : EMBLEMS[rank][0])

// Where a badge lies, with room for wings and a crown.
export const BADGE = [-6, -6, 36, 31] as const
export const badge = (rank: Rank): Rect[] => {
  const [color, before, on] = EMBLEMS[rank]
  const edge = rank === 'legend' ? GOLD : shade(color, 0.62)
  return [
    ...before,
    [2, 0, 20, 16, edge], [3, 16, 18, 3, edge], [5, 19, 14, 2, edge], [7, 21, 10, 2, edge], [10, 23, 4, 2, edge],
    [4, 2, 16, 14, color], [5, 16, 14, 2, color], [7, 18, 10, 2, color], [9, 20, 6, 2, color], [11, 22, 2, 1, color],
    [4, 2, 2, 12, light(color, 0.6)], [6, 2, 12, 1, light(color, 0.6)],
    ...on,
  ]
}
