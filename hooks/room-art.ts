import type { DayPart, Holiday, Place } from '../types'
import type { Frame } from './figure'
import { decoAt } from './holidays'
import type { Rank, Trophy } from './ranks'
import { ICONS, sprite } from './sprites'
import type { Rect } from './wardrobe'

// His room, drawn on a grid 246 wide whose floor ends at 107. Walls and floor go
// on past that, so that a part of any shape can be looked at.

export const ROOM_WIDE = 246
export const ROOM_TALL = 107
// Where his feet are, and where he stands by himself, by his middle.
export const FEET = 99
export const HOME = 116

type Light = { wall: string; stripe: string; low: string; trim: string; floor: string; seam: string; sky: readonly [string, string, string, string]; city: string; sun: readonly [x: number, y: number, color: string]; isDark?: true }
const LIGHTS: Record<DayPart, Light> = {
  morning: { wall: '#6FA8A0', stripe: '#629A93', low: '#588D87', trim: '#EFE3CC', floor: '#C08C5C', seam: '#AC7A4D', sky: ['#A9D8EC', '#C4E5EE', '#F3E6C4', '#F9D59A'], city: '#8FB9C4', sun: [26, 30, '#FFF1B8'] },
  day: { wall: '#4F938E', stripe: '#458681', low: '#3D7974', trim: '#EFE3CC', floor: '#B17E51', seam: '#9D6D43', sky: ['#6FC0E8', '#8FD0EE', '#B4E0F2', '#D2ECF4'], city: '#7FA9BC', sun: [38, 16, '#FFF6CF'] },
  evening: { wall: '#2C6066', stripe: '#27575D', low: '#214C52', trim: '#D8C49A', floor: '#91603D', seam: '#7D5133', sky: ['#4B4A7E', '#A5536F', '#EC8259', '#F8C06A'], city: '#3A3358', sun: [24, 34, '#FFE6A3'] },
  night: { wall: '#1D444C', stripe: '#1A3D45', low: '#16353C', trim: '#A3967A', floor: '#6B472F', seam: '#5B3B27', sky: ['#0B1230', '#101A40', '#172453', '#1F2F66'], city: '#0A0F24', sun: [37, 16, '#F4F0D8'], isDark: true },
}
const SPACE = { wall: '#2C3158', stripe: '#262B4E', low: '#202444', trim: '#E8C46A', floor: '#454A78', seam: '#3A3F69', sky: ['#05060F', '#080A1A', '#0B0E24', '#0F132E'] } as const
const FIERY = { wall: '#5A1F22', stripe: '#4C191C', low: '#431619', trim: '#8A3A2C', floor: '#3A1614', seam: '#2C100F' } as const

const mixed = (one: string, other: string, share: number): string =>
  `#${[1, 3, 5].map(i => Math.round(Number.parseInt(one.slice(i, i + 2), 16) * (1 - share) + Number.parseInt(other.slice(i, i + 2), 16) * share).toString(16).padStart(2, '0')).join('')}`

// It grows with the rank: bare walls at first, then a home, then gold, and at last
// a station out in space. Every thing that can be opened is there from the start.
type Style = { isBare?: true; isSparse?: true; isGold?: true; isSpace?: true; rug: readonly [string, string, string] }
const MUSTARD = ['#D9A441', '#C08A2C', '#F1E8D4'] as const
const STYLES: Record<Rank, Style> = {
  rookie: { isBare: true, isSparse: true, rug: ['#9A958A', '#86817A', '#C9C4B6'] },
  bronze: { isBare: true, isSparse: true, rug: ['#B4825A', '#996B47', '#E8D5BC'] },
  silver: { isSparse: true, rug: ['#7FA9BC', '#5F8CA1', '#F1E8D4'] },
  gold: { rug: MUSTARD }, platinum: { rug: MUSTARD }, emerald: { rug: MUSTARD },
  diamond: { isGold: true, rug: ['#4F7FC0', '#3A66A3', '#F2D98A'] },
  master: { isGold: true, rug: ['#7F5BD6', '#6546B4', '#F2D98A'] },
  grandmaster: { isGold: true, rug: ['#B23A5C', '#8F2C49', '#F2D98A'] },
  legend: { isGold: true, isSpace: true, rug: ['#E8C46A', '#C79A3E', '#2C3158'] },
}
// The light of a part of the day in the room of a rank.
export const lightIn = (part: DayPart, rank: Rank): Light => lightOf(part, STYLES[rank], false)
const lightOf = (part: DayPart, { isBare, isSpace }: Style, isFiery: boolean): Light => {
  const light = LIGHTS[part]
  if (isFiery) return { ...light, ...FIERY }
  if (isSpace) return { ...light, ...SPACE }
  if (!isBare) return light
  const plain = (color: string) => mixed(color, light.isDark ? '#3A3F40' : '#8A8D88', 0.55)
  return { ...light, wall: plain(light.wall), stripe: plain(light.stripe), low: plain(light.low), trim: plain(light.trim), floor: plain(light.floor), seam: plain(light.seam) }
}

const each = <T,>(n: number, of: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => of(i))
const put = (rects: readonly Rect[], dx: number, dy: number, by = 1): Rect[] => rects.map(([x, y, w, h, c]): Rect => [x * by + dx, y * by + dy, w * by, h * by, c])

const DIGITS = ['###|# #|# #|# #|###', ' # |## | # | # |###', '###|  #|###|#  |###', '###|  #|###|  #|###', '# #|# #|###|  #|  #', '###|#  |###|  #|###', '###|#  |###|# #|###', '###|  #|  #|  #|  #', '###|# #|###|# #|###', '###|# #|###|  #|###']
const digits = (n: number, middle: number, y: number, color: string, by = 1): Rect[] => {
  const said = String(Math.max(0, Math.round(n)))
  const left = middle - ((said.length * 4 - 1) * by) / 2
  return [...said].flatMap((digit, i) => (DIGITS[Number(digit)] ?? '').split('|').flatMap((row, down) =>
    [...row.matchAll(/#+/g)].map((run): Rect => [left + (i * 4 + (run.index ?? 0)) * by, y + down * by, run[0].length * by, by, color])))
}

// In a low and wide window much of the wall beside it shows.
const LEFT = -186
const WIDE = 618
const TOP = -120
const shell = (t: Light): Rect[] => [
  [LEFT, TOP, WIDE, 79 - TOP, t.wall],
  ...each(52, (i): Rect => [-187 + i * 12, TOP, 1, 58 - TOP, t.stripe]),
  [LEFT, 58, WIDE, 18, t.low], [LEFT, 57, WIDE, 1.5, t.trim],
  ...each(30, (i): Rect => [-185 + i * 21, 62, 17, 11, t.stripe]),
  [LEFT, 76, WIDE, 3, t.trim],
  [LEFT, 79, WIDE, 70, t.floor],
  ...each(7, (i): Rect => [LEFT, 86 + i * 8, WIDE, 1, t.seam]),
  ...[[20, 79], [74, 79], [131, 79], [196, 79], [-22, 87], [48, 87], [108, 87], [170, 87], [228, 87], [14, 95], [86, 95], [150, 95], [206, 95], [266, 95], [40, 103], [120, 103], [188, 103]].map(([x = 0, y = 0]): Rect => [x, y, 1, 7, t.seam]),
]
const FRAME = '#EADFC8'
// Through it one sees what time it is.
const PANE = [11, 13, 39, 33] as const
const windowOf = (t: Light, isSpace: boolean): Rect[] => {
  const [x, , w] = PANE
  const [sunX, sunY, sun] = t.sun
  return [
    [x - 2, 11, w + 4, 37, FRAME],
    ...t.sky.map((color, i): Rect => [x, 13 + i * 8.25, w, 8.3, color]),
    ...(isSpace || t.isDark ? ([[15, 17], [22, 22], [30, 16], [20, 30], [44, 26], [42, 18], [34, 31]] as const).map(([a, b]): Rect => [a, b, 1, 1, '#F4F0D8']) : []),
    ...(isSpace ? [
      [32, 24, 14, 14, '#3F7FC4'], [30, 26, 18, 10, '#3F7FC4'], [33, 26, 6, 4, '#59A869'], [38, 31, 7, 4, '#59A869'], [32, 33, 4, 2, '#59A869'], [44, 25, 2, 12, '#2F63A0'], [46, 27, 2, 8, '#2F63A0'],
      [15, 34, 5, 5, '#D9B06A'], [12, 36, 11, 1, '#EAD9A8'],
    ] as Rect[] : [
      [sunX - 3, sunY - 4, 6, 8, sun], [sunX - 4, sunY - 3, 8, 6, sun],
      ...([[11, 34, 6, 12], [17, 38, 5, 8], [22, 31, 5, 15], [27, 37, 7, 9], [34, 33, 4, 13], [38, 39, 6, 7], [44, 35, 6, 11]] as const).map(([a, b, c, d]): Rect => [a, b, c, d, t.city]),
      ...(t.isDark ? ([[24, 34], [24, 38], [36, 36], [13, 37], [46, 38], [46, 42], [30, 40]] as const).map(([a, b]): Rect => [a, b, 1, 1.5, '#F2C76B']) : []),
    ] as Rect[]),
    [x + w / 2 - 1, 13, 2, 33, FRAME], [x, 28, w, 1.5, FRAME], [x - 5, 48, w + 10, 3, FRAME], [x - 5, 51, w + 10, 1, '#0000002E'],
  ]
}
const curtains: readonly Rect[] = [[3, 7, 55, 2, '#5A3820'], [5, 9, 7, 40, '#D98E3A'], [7, 9, 1.5, 40, '#BF7829'], [49, 9, 7, 40, '#D98E3A'], [52, 9, 1.5, 40, '#BF7829']]
const plant: readonly Rect[] = [[38, 42, 7, 6, '#C4573F'], [37, 41, 9, 2, '#D76B50'], [40, 33, 3, 8, '#4E9A5B'], [36, 35, 4, 3, '#4E9A5B'], [43, 34, 4, 3, '#6BB673'], [38, 31, 3, 4, '#6BB673']]
const globe: readonly Rect[] = [
  [6, 80, 17, 2.5, '#5A3820'], [13, 71, 3, 9, '#8A5A33'], [8, 59, 13, 9, '#3F7FC4'], [10, 57, 9, 13, '#3F7FC4'], [11, 58, 5, 4, '#6BB673'], [9, 62, 5, 4, '#6BB673'], [15, 63, 5, 5, '#6BB673'],
  [19, 59, 2, 9, '#2F63A0'], [6, 56, 2, 9, '#E8C46A'], [21, 62, 2, 8, '#E8C46A'], [8, 70, 13, 1.5, '#E8C46A'],
]
// Before there is a wardrobe, his things live in a moving box.
const crates: readonly Rect[] = [
  [57, 82, 34, 1.5, '#00000040'], [59, 63, 31, 19, '#B9895A'], [74, 63, 1.5, 19, '#8F6740'], [56, 61, 17, 3.5, '#D2A474'], [76, 61, 17, 3.5, '#D2A474'], [62, 72, 6, 4, '#8F6740'], [80, 68, 6, 1.5, '#8F6740'],
  [63, 54, 5, 7, '#4A5A8A'], [69, 51, 5, 10, '#7A5BD0'], [71, 51, 1, 10, '#9B80E6'], [79, 55, 6, 6, '#D0483C'], [81, 57, 2, 1.5, '#F1E8D4'],
]
const wardrobe: readonly Rect[] = [
  [57, 82, 34, 1.5, '#00000040'], [58, 24, 32, 58, '#7A4E2C'], [56, 21, 36, 4, '#96643A'], [56, 24, 36, 1, '#5E3A1F'], [62, 28, 24, 33, '#2E1C12'], [62, 30, 24, 1.5, '#C9A27A'],
  [63, 32, 5, 19, '#4A5A8A'], [65, 32, 1, 19, '#6A7CB0'], [69, 32, 5, 23, '#7A5BD0'], [71, 32, 1, 23, '#9B80E6'], [75, 32, 5, 18, '#D3D8DF'], [77, 37, 1.5, 6, '#4AA3DF'], [81, 32, 4, 24, '#D0483C'], [82, 38, 2, 1.5, '#F1E8D4'], [82, 46, 2, 1.5, '#F1E8D4'],
  [61, 63, 26, 8, '#96643A'], [61, 72, 26, 8, '#96643A'], [72, 66, 4, 1.5, '#E8C46A'], [72, 75, 4, 1.5, '#E8C46A'],
  [62, 14, 11, 7, '#3E4056'], [60, 19, 15, 2, '#3E4056'], [62, 17, 11, 2, '#D0483C'], [79, 11, 3, 3, '#E8C46A'], [78, 14, 5, 3, '#7A5BD0'], [76, 17, 9, 2, '#7A5BD0'], [74, 19, 13, 2, '#6448B8'],
]
export const CALENDAR_WEEKS = 11
// A square a day, as in the overview: his own last weeks hang there.
const SHADES = ['', '59', '8C', 'C4', 'FF'] as const
const calendar = (levels: readonly number[], color: string): Rect[] => [
  [97, 10, 40, 29, '#00000033'], [95, 8, 40, 29, '#F4EDDC'], [95, 8, 40, 5, '#D0483C'], [102, 6, 2, 4, '#3A3A38'], [126, 6, 2, 4, '#3A3A38'],
  ...each(CALENDAR_WEEKS * 7, (i): Rect => {
    const level = levels[i] ?? 0
    return [98.5 + Math.floor(i / 7) * 3.1, 15 + (i % 7) * 3, 2.2, 2.2, level === 0 ? '#DDD3BD' : `${color}${SHADES[level] ?? 'FF'}`]
  }).slice(0, levels.length || undefined),
]
const desk = (isOn: boolean): Rect[] => [
  [93, 82, 50, 1.5, '#00000040'], [95, 61, 3, 21, '#7A4E2C'], [137, 61, 3, 21, '#7A4E2C'], [119, 61, 18, 10, '#8A5A33'], [126, 65, 4, 1.5, '#E8C46A'], [92, 58, 51, 3, '#B57A45'], [92, 61, 51, 1, '#6B4428'],
  [103, 40, 26, 16, '#2B2B2A'], [105, 42, 22, 11, isOn ? '#123B3A' : '#1B2A2A'],
  ...(isOn ? [[107, 44, 8, 1.2, '#F2C230'], [107, 46.5, 13, 1.2, '#7FD6C2'], [110, 49, 9, 1.2, '#D97757'], [121, 49, 4, 1.2, '#7FD6C2']] as Rect[] : [[107, 44, 5, 1.2, '#4B6A66'], [107, 46.5, 9, 1.2, '#4B6A66']] as Rect[]),
  [114, 56, 4, 2, '#3A3A38'], [135, 52, 5, 6, '#F1E8D4'], [140, 53, 1.5, 3, '#F1E8D4'], [135, 54, 5, 1.5, '#D97757'], [96, 55, 6, 3, '#4A93E0'], [95, 52, 7, 3, '#D0483C'],
]
// While he sits at it: broad enough to hide his legs, with the screen aside.
const mannedDesk: readonly Rect[] = [
  [90, 84, 56, 1.5, '#00000040'], [93, 64, 50, 20, '#8A5A33'], [93, 64, 50, 1, '#6B4428'], [91, 61, 54, 3, '#B57A45'], [97, 68, 19, 9, '#7A4E2C'], [121, 68, 19, 9, '#7A4E2C'], [105, 72, 4, 1.5, '#E8C46A'], [129, 72, 4, 1.5, '#E8C46A'],
  [124, 45, 19, 13, '#2B2B2A'], [125.5, 46.5, 16, 10, '#123B3A'], [131, 58, 5, 3, '#3A3A38'], [93, 55, 5, 6, '#F1E8D4'], [92, 56, 1.5, 3, '#F1E8D4'], [93, 57, 5, 1.5, '#D97757'],
]
const poster = (year: number): Rect[] => [
  [151, 5, 38, 23, '#00000033'], [149, 3, 38, 23, '#3B2F86'], [149, 3, 38, 2, '#5747B5'], ...digits(year, 168, 9, '#F2C230', 2), [152, 6, 1.5, 1.5, '#F1E8D4'], [182, 22, 1.5, 1.5, '#F1E8D4'], [156, 22, 1.5, 1.5, '#E86A8A'],
]
const fireplace = (isGold: boolean): Rect[] => {
  const [brick, joint] = isGold ? ['#C79A3E', '#A67E2E'] : ['#9A5040', '#7F3F32']
  return [
    [146, 82, 46, 1.5, '#00000040'], [148, 45, 42, 37, brick],
    ...[50, 55, 60, 65, 70, 75].flatMap((y, i): Rect[] => [[148, y, 42, 0.8, joint], ...each(5, (k): Rect => [150 + k * 9 + (i % 2) * 4, y + 0.8, 0.8, 4.2, joint]).filter(([x, , w]) => x + w <= 190)]),
    [144, 41, 50, 4, isGold ? '#F0D48A' : '#D3AE82'], [144, 44, 50, 1, '#00000033'], [157, 55, 24, 27, '#1C1210'], [160, 79, 18, 3, '#5A3820'],
  ]
}
// Before there is a chimney: a bowl of fire, and a plank for what he wins.
const fireBowl: readonly Rect[] = [[156, 82, 26, 1.5, '#00000040'], [159, 73, 20, 3, '#5E5E5B'], [161, 76, 16, 1, '#3A3A38'], [160, 77, 1.5, 5, '#3A3A38'], [176.5, 77, 1.5, 5, '#3A3A38'], [145, 42, 48, 2, '#B57A45'], [149, 44, 2, 3, '#6B4428'], [187, 44, 2, 3, '#6B4428']]
// The latest he has won stand on the mantel, four at most.
export const MANTEL = 4
const mantel = (won: readonly Trophy[]): Rect[] => won.slice(0, MANTEL).flatMap((id, i) => put(sprite(ICONS[id]), 145.5 + i * 12, 30))
const arcade = (best: number): Rect[] => [
  [198, 82, 27, 1.5, '#00000040'], [200, 30, 23, 52, '#35478F'], [200, 30, 2, 52, '#2A3975'], [200, 29, 23, 8, '#F2C230'], ...digits(Math.min(99_999, best), 211.5, 30.5, '#7A3B1E'),
  [203, 39, 17, 14, '#0F1D1F'], [203, 51, 17, 2, '#24484A'], [206, 46, 4, 3.5, '#D97757'], [207, 49, 1, 1.5, '#D97757'], [209, 49, 1, 1.5, '#D97757'], [214, 48, 3, 3, '#5B7CF0'], [216, 42, 2, 2, '#F2C230'],
  [198, 54, 27, 5, '#D0483C'], [202, 52, 1.5, 3, '#F1E8D4'], [201, 51, 3.5, 2, '#1C1C1B'], [212, 55, 2.5, 2, '#F2C230'], [216.5, 55, 2.5, 2, '#7FD6C2'], [205, 63, 13, 14, '#2A3975'], [208, 66, 2, 4, '#F2C230'], [213, 66, 2, 4, '#F2C230'],
]
const redButton = (isDown: boolean): Rect[] => [
  [226, 82, 20, 1.5, '#00000040'], [228, 66, 16, 16, '#2F2F2D'], ...each(4, (i): Rect => [228 + i * 4, 72, 2, 4, '#F2C230']), [226, 63, 20, 3, '#4A4A47'],
  ...(isDown ? [[231, 61.5, 10, 1.5, '#FF6B57']] as Rect[] : [[231, 59, 10, 4, '#E03A2E'], [231, 58, 10, 1.5, '#FF6B57']] as Rect[]),
  // Its glass cover, up once it has been pressed.
  ...(isDown ? [[229, 48, 14, 1, '#CFEDEFCC'], [228, 48, 1, 6, '#CFEDEF99']] as Rect[] : [[228, 52, 1, 11, '#CFEDEF99'], [243, 52, 1, 11, '#CFEDEF99'], [229, 51, 14, 1, '#CFEDEFCC'], [231, 53, 1.5, 4, '#FFFFFF88']] as Rect[]),
]
// What Claude has to do hangs over the arcade.
export const LIST = [194, 1, 51, 27] as const
const sheet = (isDark: boolean): Rect[] => {
  const [x, y, w, tall] = LIST
  return [
    [x + 1.5, y + 1.5, w, tall, '#00000033'], [x, y, w, tall, '#F4EDDC'], [x, y, w, 1.5, '#B57A45'], [x, y + tall - 1.5, w, 1.5, '#B57A45'],
    ...(isDark ? [[x, y, w, tall, '#07122A2E'] as Rect] : []),
  ]
}
// Where his helpers sit on the floor, each at a little desk of its own: in the open
// room, where the first two leave room for him and for a present, and by his desk.
export const STATIONS = { room: [156, 66, 100], desk: [134, 102] } as const
const SCREENS = ['#7FD6C2', '#F2C230', '#E0647E'] as const
const stations = (at: readonly number[]): Rect[] => at.flatMap((x, i): Rect[] => [
  [x - 12, 99, 23, 1, '#00000033'], [x - 11, 88, 9, 7.5, '#1C1C1B'], [x - 10, 89, 7, 5, SCREENS[i] ?? '#7FD6C2'], [x - 12, 95.5, 11, 1.3, '#B57A45'], [x - 11, 96.8, 1.2, 2.4, '#6B4428'], [x - 3.5, 96.8, 1.2, 2.4, '#6B4428'],
])
const rug = ([middle, edge, dots]: Style['rug']): Rect[] => [[82, 89, 60, 14, edge], [76, 91, 72, 10, edge], [84, 90, 56, 12, middle], [78, 92, 68, 8, middle], ...each(9, (i): Rect => [83 + i * 6.6, 95, 3, 2, dots])]
const basket: readonly Rect[] = [[20, 100, 30, 1.5, '#00000033'], [22, 92, 26, 8, '#A9713F'], [20, 91, 30, 3, '#C28A52'], [24, 95, 22, 1, '#8A5A33'], [24, 98, 22, 1, '#8A5A33']]
const lamp: readonly Rect[] = [[122, TOP, 1, 100, '#1B1B1A'], [118, -20, 9, 2, '#D98E3A'], [115, -18, 15, 5, '#D98E3A'], [119, -13, 7, 2, '#FFE9B8']]
// What the fire throws on the floor, and the sun.
const glow: readonly Rect[] = [[153, 82, 32, 3, '#FFC27A55'], [149, 85, 40, 4, '#FFC27A38'], [143, 89, 52, 5, '#FFC27A20']]
const shaft: readonly Rect[] = [[14, 80, 30, 6, '#FFE9B826'], [20, 86, 34, 8, '#FFE9B81F'], [27, 94, 36, 8, '#FFE9B818']]

const BULBS = ['#E8607A', '#F2C230', '#7FD6C2', '#4A93E0'] as const
const garland: readonly Rect[] = each(99, (i): Rect => [LEFT + 3 + i * 6.2, 3 + ([0, 1.5, 2.2, 1.5][i % 4] ?? 0), 2, 2.4, BULBS[i % 4] ?? '#F2C230'])
const bunting: readonly Rect[] = each(56, (i): Rect[] => {
  const color = BULBS[i % 4] ?? '#F2C230'
  const x = LEFT + 2 + i * 11
  return [[x, 1, 8, 2, color], [x + 1, 3, 6, 1.5, color], [x + 2, 4.5, 4, 1.5, color], [x + 3, 6, 2, 1, color]]
}).flat()
// What stands by the arcade on a holiday, larger than beside the prompt.
const DECO = { x: 195, y: 67, by: 2.2 } as const
// Strung along the top of the wall.
export const strungFor = (id: Holiday | ''): readonly Rect[] => (id === 'christmas' ? garland : /^(newyear|claude|birthday)$/.test(id) ? bunting : [])
const festive = (id: Holiday): Rect[] => [
  ...strungFor(id),
  ...put(decoAt(id, 4), DECO.x, DECO.y, DECO.by),
]

export type RoomLook = {
  part: DayPart
  rank: Rank
  year: number
  best: number
  // Of the last weeks by day, 0 to 4.
  levels: readonly number[]
  color: string
  won: readonly Trophy[]
  isWorking: boolean
  // He sits at his desk, his helpers have theirs there, and a list hangs on the wall.
  isManned?: boolean
  helpers?: readonly number[]
  hasList?: boolean
  hasFire: boolean
  feast: Holiday | ''
  isUltra: boolean
}
export const roomOf = ({ part, rank, year, best, levels, color, won, isWorking, isManned = false, helpers = [], hasList = false, hasFire, feast, isUltra }: RoomLook): Rect[] => {
  const style = STYLES[rank]
  const light = lightOf(part, style, isUltra)
  const isDark = light.isDark === true
  const view = windowOf(light, style.isSpace === true)
  const drapes = style.isBare ? [] : curtains
  return [
    ...shell(light), ...lamp,
    ...(isDark ? [] : [...view, ...drapes, ...(style.isBare ? [] : plant), ...shaft]),
    ...globe, ...(style.isSparse ? crates : wardrobe), ...calendar(levels, color), ...(isManned ? mannedDesk : desk(isWorking)), ...poster(year), ...(style.isSparse ? fireBowl : fireplace(style.isGold === true)), ...mantel(won), ...arcade(best), ...redButton(isUltra), ...rug(style.rug), ...basket, ...stations(helpers),
    // At night only the window and the fire are bright.
    ...(isDark ? [[LEFT, TOP, WIDE, 270, '#07122A66'] as Rect, ...view, ...drapes] : []),
    ...(feast === '' ? [] : festive(feast)),
    ...(hasList ? sheet(isDark) : []),
    ...(hasFire ? glow : []),
  ]
}

// The boss's own: torches all along a red wall.
export const arenaOf = (): Rect[] => [
  ...shell({ ...LIGHTS.evening, ...FIERY }),
  ...each(17, (i): Rect[] => {
    const up = (i * 7) % 9
    return [[-58 + i * 21, 68 - up, 9, 11 + up, i % 2 ? '#E8622C' : '#F2A03A'], [-56 + i * 21, 72 - up / 2, 5, 7 + up / 2, '#FFD98A']]
  }).flat(),
]

// Where each thing is, with the room its name takes, and at which end that is.
export type Spot = { id: Place; at: Frame; isTop?: true }
export const SPOTS: readonly Spot[] = [
  { id: 'language', at: [2, 55, 25, 35] },
  { id: 'pet', at: [27, 81, 25, 26] },
  { id: 'wardrobe', at: [56, 11, 36, 79] },
  { id: 'usage', at: [95, 6, 40, 33], isTop: true },
  { id: 'desk', at: [92, 40, 51, 29] },
  { id: 'year', at: [149, 3, 38, 25.5] },
  { id: 'trophies', at: [145, 29, 49, 19] },
  { id: 'streak', at: [148, 48, 42, 42] },
  { id: 'games', at: [198, 28, 27, 62] },
  { id: 'ultra', at: [226, 50, 20, 40] },
]
export const GIFT = [178, 90, 15, 17] as const
// In the open chimney; and the pet's place in its basket.
export const FIRE = [162.5, 59.5] as const
export const BED = [28, 82] as const
// At his desk one sees of him what is above it; and here he sleeps, by the fire.
export const SEAT = { at: 110, ground: 68, top: 61 } as const
export const SCREEN = [126.5, 48] as const
export const FIRESIDE = 134
export const SKY = PANE

// All of the room, whatever shape it is given: more wall above, or beside.
export const wholeOf = (wide: number, tall: number): Frame => {
  const by = Math.min(wide / ROOM_WIDE, tall / ROOM_TALL)
  const w = wide / by
  const h = tall / by
  return [(ROOM_WIDE - w) / 2, (ROOM_TALL - h) * 0.8, w, h]
}
// How far he reaches to both sides of his middle with all he may have with him: a
// helper on his left; on his right his flag, his greeting, a tool, a cup.
export const REACH = [20, 28] as const
// The boss is so much larger than he, as far as that goes in there.
export const BOSS_CLOSE = 1.25
// A close-up, down to the floor before his feet: the thing from its left to its
// right, how tall a part of the room is on show at least, and where he stands.
type Close = { from: number; to: number; tall: number; stand: number }
const CLOSE: Partial<Record<Place, Close>> = {
  usage: { from: 95, to: 135, tall: 106, stand: 104 },
  wardrobe: { from: 56, to: 92, tall: 102, stand: 97 },
  desk: { from: 91, to: 145, tall: 74, stand: 110 },
  trophies: { from: 145, to: 194, tall: 84, stand: 152 },
  streak: { from: 145, to: 194, tall: 70, stand: 148 },
  language: { from: 2, to: 27, tall: 90, stand: 54 },
  pet: { from: 27, to: 52, tall: 70, stand: 60 },
}
// Farther away than this it is too small.
const FARTHEST = 118
const EDGE = 1
export const isCloseTo = (id: Place): boolean => CLOSE[id] !== undefined
// Nothing of the thing is cut, nor of him: for both it goes farther away, and if
// that is not enough, he steps in front of the thing.
export const closeOf = (id: Place, wide: number, tall: number): Frame => {
  const { from, to, tall: least, stand } = CLOSE[id] ?? { from: 0, to: ROOM_WIDE, tall: ROOM_TALL, stand: HOME }
  const first = Math.min(from, stand - REACH[0]) - EDGE
  const last = Math.max(to, stand + REACH[1]) + EDGE
  const h = Math.min(FARTHEST, Math.max(least, ((last - first) * tall) / wide))
  const w = (h * wide) / tall
  const x = w >= last - first ? (first + last - w) / 2 : stand > (from + to) / 2 ? from : to - w
  return [x, ROOM_TALL - h, w, h]
}
// Where he goes for it, not out of the picture; what has a page of its own width
// he comes back from, too.
const STANDS: Partial<Record<Place, number>> = { games: 194, year: 150, ultra: 208 }
export const standOf = (id: Place | '', [x, , w]: Frame): number =>
  Math.max(x + REACH[0], Math.min(x + w - REACH[1], id === '' ? HOME : CLOSE[id]?.stand ?? STANDS[id] ?? HOME))
