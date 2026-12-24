import type { Streak, UsageData } from '../types'
import { sprite } from './sprites'
import type { Rect } from './wardrobe'

// How many days in a row he was asked something, and the flame that shows it.

const DAY = 86_400_000
const timeOf = (day: string) => Date.parse(`${day}T00:00:00Z`)
export const dayAfter = (day: string, by = 1): string => new Date(timeOf(day) + by * DAY).toISOString().slice(0, 10)
export const lengthOf = ({ from, to }: Streak): number => (from === '' ? 0 : Math.round((timeOf(to) - timeOf(from)) / DAY) + 1)

// Every unbroken run of days with a message, the oldest first.
export const runsOf = (data: UsageData): Streak[] => {
  const runs: Streak[] = []
  for (const day of Object.keys(data.days).sort()) {
    if ((data.days[day]?.messages ?? 0) === 0) continue
    const last = runs.at(-1)
    if (last && dayAfter(last.to) === day) last.to = day
    else runs.push({ from: day, to: day })
  }
  return runs
}

// Old logs may be gone by now: what was known of the same run is kept.
export const joined = (known: Streak, found: Streak | undefined): Streak => {
  if (found === undefined) return known
  if (known.from === '') return found
  const isOne = known.from <= dayAfter(found.to) && found.from <= dayAfter(known.to)
  if (!isOne) return known.to > found.to ? known : found
  return { from: known.from < found.from ? known.from : found.from, to: known.to > found.to ? known.to : found.to }
}

// It burns once today counts, waits for that while yesterday did, and is out after.
export type Burning = { days: number; isLit: boolean }
export const burning = (streak: Streak, today: string): Burning | undefined => {
  const isLit = streak.to >= today
  return streak.from !== '' && (isLit || dayAfter(streak.to) === today) ? { days: lengthOf(streak), isLit } : undefined
}

export const FLAME_WIDE = 13
const SHAPE = [
  '......A......', '......AA.....', '.....AAA.....', '.....AAAA....', '..A.AAAAA....', '..AAAAAAAA...', '.AAAABBAAAA..',
  '.AAABBBBAAAA.', 'AAABBBBBBAAA.', 'AAABBCCBBAAA.', 'AAABCCCCBAAA.', '.AAABCCCBAA..', '..AAABCBAA...', '....AAAAA....',
]
// From orange over violet, past a month, to blue, past a hundred days.
const HUES = [[100, '#3F8FE8', '#7CC4F5', '#EAF7FF'], [30, '#8B5BE0', '#D77BE8', '#FBE3FF'], [0, '#E8622A', '#F2A72E', '#FFF0B5']] as const
export const STAGES = HUES.map(([from]) => Math.max(1, from)).reverse()
const ASH = ['#8C8A8099', '#A8A69C99', '#C4C2B899'] as const

const DIGITS = ['###|# #|# #|# #|###', ' # |## | # | # |###', '###|  #|###|#  |###', '###|  #|###|  #|###', '# #|# #|###|  #|  #', '###|#  |###|  #|###', '###|#  |###|# #|###', '###|  #|  #|  #|  #', '###|# #|###|# #|###', '###|# #|###|  #|###']
const numberAt = (n: number, color: string): Rect[] => {
  const said = String(Math.min(999, n))
  const left = Math.floor((FLAME_WIDE - (said.length * 4 - 1)) / 2)
  return [...said].flatMap((digit, i) => (DIGITS[Number(digit)] ?? '').split('|').flatMap((row, y) =>
    [...row.matchAll(/#+/g)].map((run): Rect => [left + i * 4 + (run.index ?? 0), y, run[0].length, 1, color])))
}

// The flame alone, 13 by 14, its tip astir.
export const flame = ({ days, isLit }: Burning, t: number): Rect[] => {
  const [, outer, middle, inner] = HUES.find(([from]) => days >= from) ?? HUES[2]
  const [A, B, C] = isLit ? [outer, middle, inner] : ASH
  const lean = isLit ? [0, 1, 0, -1][Math.floor(t / 2) % 4] ?? 0 : 0
  return sprite(SHAPE, { A, B, C }).map(([x, y, w, h, c]): Rect => [y < 2 ? x + lean : y < 4 ? x + (lean > 0 ? 1 : 0) : x, y, w, h, c])
}
// With its number below, 13 by 21.
export const FLAME_TALL = 21
export const flameAt = (burn: Burning, t: number): Rect[] => {
  const [, outer] = HUES.find(([from]) => burn.days >= from) ?? HUES[2]
  return [...flame(burn, t), ...numberAt(burn.days, burn.isLit ? outer : '#8C8A80').map(([x, y, w, h, c]): Rect => [x, y + 16, w, h, c])]
}
