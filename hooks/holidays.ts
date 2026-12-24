import type { Holiday } from '../types'
import { sprite } from './sprites'
import type { Rect } from './wardrobe'
import type { Piece } from './words'

// The days he dresses up for, what stands beside him then, and what is in the air.

type Spec = {
  id: Holiday
  // What he has on: a hat or none at all, more, another color.
  hat?: Piece | ''
  extra?: Piece
  color?: string
  // What is in its present, once.
  gift?: Piece
  // What he calls instead of his greeting, in the letters of flags.ts.
  hello?: string
}
export const HOLIDAYS: readonly Spec[] = [
  { id: 'christmas', hat: 'santa', gift: 'antlers', hello: 'HOHO!' },
  { id: 'newyear', hat: 'party', gift: 'stars' },
  { id: 'valentine', hello: '♥♥♥' },
  { id: 'claude', hat: 'crown' },
  // One of the others, he says.
  { id: 'april', color: '#19A982' },
  { id: 'easter', hat: '', extra: 'ears', gift: 'ears' },
  { id: 'halloween', hat: 'wizard', gift: 'pumpkin', hello: 'BOO!' },
  { id: 'birthday', hat: 'party' },
]
export const specOf = (id: Holiday): Spec => HOLIDAYS.find(one => one.id === id) ?? { id }
export const giftOf = (piece: string): Holiday | undefined => HOLIDAYS.find(({ gift }) => gift === piece)?.id

const DAY = 86_400_000
const two = (n: number) => String(n).padStart(2, '0')
// Easter Sunday, by the Gregorian reckoning.
export const easterOf = (year: number): string => {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return `${year}-${two(Math.floor(n / 31))}-${two((n % 31) + 1)}`
}

// Its first and last day in a year; New Year's goes on into the next.
export const datesOf = (id: Holiday, year: number, birthday: string): readonly [from: string, to: string] | undefined => {
  const around = (day: string, before: number, after: number) =>
    [-before, after].map(by => new Date(Date.parse(`${day}T00:00:00Z`) + by * DAY).toISOString().slice(0, 10)) as [string, string]
  switch (id) {
    case 'christmas': return [`${year}-12-24`, `${year}-12-26`]
    case 'newyear': return [`${year}-12-31`, `${year + 1}-01-01`]
    case 'valentine': return [`${year}-02-14`, `${year}-02-14`]
    case 'claude': return [`${year}-03-14`, `${year}-03-14`]
    case 'april': return [`${year}-04-01`, `${year}-04-01`]
    case 'easter': return around(easterOf(year), 2, 1)
    case 'halloween': return [`${year}-10-29`, `${year}-10-31`]
    case 'birthday': return birthday === '' ? undefined : [`${year}-${birthday}`, `${year}-${birthday}`]
  }
}

// A person's own day comes before any other.
export const holidayOn = (today: string, birthday: string): Holiday | undefined => {
  if (birthday !== '' && today.slice(5) === birthday) return 'birthday'
  const year = Number(today.slice(0, 4))
  return HOLIDAYS.find(({ id }) => [year - 1, year].some(one => {
    const dates = datesOf(id, one, birthday)
    return dates !== undefined && dates[0] <= today && today <= dates[1]
  }))?.id
}

// As month and day. Which comes first is the language's, unless it cannot be.
export const birthdayOf = (text: string, isMonthFirst: boolean): string | undefined => {
  const parts = /^\s*(\d{1,2})\s*[./\- ]\s*(\d{1,2})\s*[./]?\s*$/.exec(text)
  if (parts === null) return undefined
  const one = Number(parts[1])
  const other = Number(parts[2])
  const [month, day] = (isMonthFirst && one <= 12) || other > 12 ? [one, other] : [other, one]
  const isDay = new Date(Date.UTC(2024, month - 1, day)).toISOString().slice(5, 10) === `${two(month)}-${two(day)}`
  return month >= 1 && month <= 12 && isDay ? `${two(month)}-${two(day)}` : undefined
}

// What stands beside him, 13 by 16, on the bottom edge.
export const DECO_WIDE = 13
export const DECO_TALL = 16
const LAMPS = ['#F2C230', '#E0647E', '#6AB7F0', '#F5F4EE'] as const
const INKS = {
  G: '#2F8F57', D: '#23724A', N: '#8A5F3C', Y: '#F2C230', R: '#D0443C', W: '#E9E6DC', P: '#E0647E', O: '#EE8434', K: '#4A2A12', B: '#5B8DE0', V: '#9A78E0', S: '#B9B5A8', L: '#7BC47F', C: '#D97757',
}
const PICTURES: Record<Holiday, readonly string[]> = {
  christmas: ['......Y......', '.....YYY.....', '......G......', '.....GGG.....', '....GGGGG....', '...DDGGGDD...', '.....GGG.....', '....GGGGG....', '...GGGGGGG...', '..DDGGGGGDD..', '....GGGGG....', '...GGGGGGG...', '..GGGGGGGGG..', '.DDDDGGGDDDD.', '.....NNN.....', '.....NNN.....'],
  newyear: ['...Y.........', '...Y.........', '...D.........', '..DDD........', '..DDD........', '..DDD........', '.DDDDD.......', '.DGDDD..YYYY.', '.WWWWW..YWYY.', '.WYYYW..YYYY.', '.WWWWW...YY..', '.DGDDD...S...', '.DGDDD...S...', '.DGDDD...S...', '.DGDDD...S...', '.DDDDD..SSSS.'],
  valentine: ['..PPP...PPP..', '.PPPPP.PPPPP.', '.PWWPPPPPPPP.', '.PWPPPPPPPPP.', '.PPPPPPPPPPP.', '..PPPPPPPPP..', '...PPPPPPP...', '....PPPPP....', '.....PPP.....', '......P......', '......S......', '.....S.......', '......S......', '.......S.....', '......S......', '.....SSS.....'],
  claude: ['...Y..Y..Y...', '...C..C..C...', '...W..W..W...', '..WWWWWWWWW..', '..WPWWPWWPW..', '..CCCCCCCCC..', '..CCCCCCCCC..', '.WWWWWWWWWWW.', '.WPWWPWWPWWP.', '.CCCCCCCCCCC.', '.CCCCCCCCCCC.', '.CCCCCCCCCCC.', 'SSSSSSSSSSSSS', '.....SSS.....', '.....SSS.....', '...SSSSSSS...'],
  april: ['.............', '.............', '.............', '.............', '.............', '.............', '......N......', '.....YYY.....', '.....YWY.....', '....YYWYY....', '...YYYWYYY...', '..YYYWWWYYY..', '.YYYYWYWYYYY.', 'YYY.YYWYY.YYY', 'YY..YYWYY..YY', 'N....YYY....N'],
  easter: ['.............', '.............', '.............', '.............', '.............', '......BB.....', '..PP.BBBB....', '.PPPPBBBB.VV.', '.PWPWWWWWVVVV', '.PPPPBBBBVYVY', '.WPWPWWWWVVVV', '.PPPPBBBBVVVV', 'LLNLLNLLNLLNL', 'NLNNLNNLNNLNN', '.NNNNNNNNNNN.', '..NNNNNNNNN..'],
  halloween: ['.............', '.............', '.............', '......G......', '......GG.....', '..OOO.G.OOO..', '.OOOOOOOOOOO.', 'OOOOOOOOOOOOO', 'OOKKOOOOOKKOO', 'OKYYKOOOKYYKO', 'OOOOOOKOOOOOO', 'OOKOOOOOOOKOO', 'OOKYKYKYKYKOO', '.OOKYKYKYKOO.', '.OOOOOOOOOOO.', '..OOO.O.OOO..'],
  birthday: ['...Y..Y..Y...', '...B..B..B...', '...W..W..W...', '..PPPPPPPPP..', '..PWPPWPPWP..', '..WWWWWWWWW..', '..WWWWWWWWW..', '.PPPPPPPPPPP.', '.PWPPWPPWPPW.', '.WWWWWWWWWWW.', '.WVWBWVWBWVW.', '.WWWWWWWWWWW.', 'SSSSSSSSSSSSS', '.....SSS.....', '.....SSS.....', '...SSSSSSS...'],
}
const drawn = Object.fromEntries(Object.entries(PICTURES).map(([id, rows]) => [id, sprite(rows, INKS)])) as Record<Holiday, Rect[]>

const lights = (t: number): Rect[] =>
  [[5, 4], [8, 5], [4, 8], [7, 9], [9, 12], [3, 13], [6, 12]].map(([x = 0, y = 0], i): Rect => [x, y, 1, 1, LAMPS[(i + Math.floor(t / 5)) % LAMPS.length] ?? '#F2C230'])
const flickers = (t: number): Rect[] => [3, 6, 9].map((x, i): Rect => [x, (t + i * 2) % 6 < 3 ? 0 : -1, 1, 1, '#FFF0B5'])

export const decoAt = (id: Holiday, t: number): Rect[] => [
  ...drawn[id],
  ...(id === 'christmas' ? lights(t) : id === 'claude' || id === 'birthday' ? flickers(t) : []),
  // Something moves in there.
  ...(id === 'halloween' && t % 9 < 3 ? [[3, 9, 2, 1, '#FFF0B5'], [9, 9, 2, 1, '#FFF0B5']] as Rect[] : []),
  ...(id === 'newyear' ? [0, 1, 2].map((i): Rect => [9 + ((i + Math.floor(t / 3)) % 3), 9 - ((Math.floor(t / 2) + i * 2) % 6), 1, 1, '#FFF7D6']) : []),
]

// Its present, in its colors, that will not keep still.
const WRAPS: Partial<Record<Holiday, readonly [paper: string, ribbon: string]>> = { christmas: ['#D0443C', '#F2C230'], newyear: ['#5B4FC4', '#F2C230'], easter: ['#8FC7E8', '#F2A7C0'], halloween: ['#EE8434', '#6B4FA0'] }
export const giftAt = (id: Holiday, t: number): Rect[] => {
  const [paper, ribbon] = WRAPS[id] ?? ['#D0443C', '#F2C230']
  const hops = t % 24
  const up = hops < 2 ? 1 : hops < 4 ? 2 : hops < 6 ? 1 : 0
  const lean = hops < 6 ? (hops % 2 ? 1 : -1) : 0
  return ([
    [3, 3, 3, 2, ribbon], [7, 3, 3, 2, ribbon], [5, 4, 3, 2, ribbon],
    [1, 6, 11, 3, paper], [2, 9, 9, 7, paper], [1, 8, 11, 1, '#00000033'], [5, 6, 3, 10, ribbon],
  ] as const).map(([x, y, w, h, c]): Rect => [x + (y < 9 ? lean : 0), y - (y < 9 ? up : 0), w, h, c])
}

const around = (n: number, size: number) => ((n % size) + size) % size
const CONFETTI = ['#F2C230', '#E0647E', '#5B8DE0', '#4FA85E', '#9A78E0', '#E8622A']
const PASTEL = ['#F2A7C0', '#A9D3F2', '#C9B8F0', '#F0D98A', '#A8DDB5']

// `many` things in a room this wide and tall, a tint for how strong they are.
export const airOf = (id: Holiday, t: number, wide: number, tall: number, many: number, tint = ''): Rect[] => {
  const each = <T,>(n: number, of: (i: number) => T) => Array.from({ length: n }, (_, i) => of(i))
  // The same place for the same one, and yet no pattern to see.
  const at = (i: number, size: number, salt: number) => ((Math.sin(i * 12.9898 + salt * 78.233) * 43_758.5453) % 1 + 1) % 1 * size
  switch (id) {
    case 'christmas':
      return each(many, (i): Rect => {
        const size = i % 4 === 0 ? 2 : 1
        return [around(at(i, wide, 1) + Math.sin(t / 9 + i) * 2, wide), around(at(i, tall, 2) + t * (0.18 + at(i, 0.2, 3)), tall + 3) - 3, size, size, `#A9C6E4${tint}`]
      })
    case 'newyear': {
      const bursts = Math.max(1, Math.round(many / 9))
      return each(bursts, (i): Rect[] => {
        const beat = t + i * 17
        const round = Math.floor(beat / 34)
        const p = (beat % 34) / 34
        const x = 4 + at(i + round * 7, wide - 8, 4)
        const y = 3 + at(i + round * 5, tall * 0.5, 5)
        const color = `${CONFETTI[(i + round) % CONFETTI.length] ?? '#F2C230'}${tint}`
        if (p < 0.3) return [[x, tall - ((tall - y) * p) / 0.3, 1, 2, color]]
        const far = (p - 0.3) * Math.min(26, tall * 0.55)
        return [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]].flatMap(([dx = 0, dy = 0], n): Rect[] => (p > 0.85 && n % 2 ? [] : [[x + dx * far, y + dy * far * 0.8 + p * 3, 1, 1, color]]))
      }).flat()
    }
    case 'valentine':
      return each(Math.ceil(many / 2), (i): Rect[] => {
        const x = around(at(i, wide, 1) + Math.sin(t / 8 + i) * 2, wide)
        const y = tall - around(at(i, tall, 2) + t * (0.2 + at(i, 0.15, 3)), tall + 6)
        const c = `${i % 3 ? '#E0647E' : '#F08BA5'}${tint}`
        return [[x, y, 2, 1, c], [x + 3, y, 2, 1, c], [x, y + 1, 5, 1, c], [x + 1, y + 2, 3, 1, c], [x + 2, y + 3, 1, 1, c]]
      }).flat()
    case 'halloween':
      return each(Math.max(1, Math.ceil(many / 5)), (i): Rect[] => {
        const x = around(at(i, wide, 1) + t * (0.5 + at(i, 0.5, 3)), wide + 14) - 9
        const y = 1 + at(i, tall * 0.7, 2) + Math.sin(t / 5 + i) * 1.5
        const c = `#8B6BC4${tint}`
        const isUp = Math.floor(t / 2 + i) % 2 === 0
        return [[x + 3, y, 3, 2, c], [x + 1, y + (isUp ? -1 : 1), 2, 1, c], [x + 6, y + (isUp ? -1 : 1), 2, 1, c], [x, y + (isUp ? -2 : 2), 1, 1, c], [x + 8, y + (isUp ? -2 : 2), 1, 1, c]]
      }).flat()
    case 'april':
      return each(Math.ceil(many / 3), (i): Rect[] => {
        const x = at(i, wide - 4, 1)
        const y = tall - around(at(i, tall, 2) + t * 0.2, tall + 7)
        const c = `#19A982${tint}`
        return [[x, y, 3, 1, c], [x + 2, y + 1, 1, 1, c], [x + 1, y + 2, 2, 1, c], [x + 1, y + 4, 1, 1, c]]
      }).flat()
    default: {
      const hues = id === 'easter' ? PASTEL : CONFETTI
      return each(many, (i): Rect => {
        const isFlat = Math.floor(t / 3 + i) % 2 === 0
        return [around(at(i, wide, 1) + Math.sin(t / 7 + i) * 2, wide), around(at(i, tall, 2) + t * (0.3 + at(i, 0.3, 3)), tall + 3) - 3, isFlat ? 2 : 1, isFlat ? 1 : 2, `${hues[i % hues.length] ?? '#F2C230'}${tint}`]
      })
    }
  }
}
