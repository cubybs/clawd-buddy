import type { Range, UsageData } from '../types'
import { EN } from './words'
import type { Words } from './words'

// What the usage panel shows, worked out from the counter's sums by day.

export const RANGES: readonly Range[] = ['all', '30', '7']

// One hue a model, in this order: neighbors in a stack stay apart for color
// blind readers too. Past the last a model is gray.
export const PALETTE = [
  ['Blue', '#338CED'], ['Orange', '#E76624'], ['Teal', '#00A888'], ['Yellow', '#D28E05'],
  ['Pink', '#E24D8B'], ['Green', '#0AAC23'], ['Violet', '#9887EF'], ['Red', '#EB6263'],
] as const
const GRAY = '#8C8A80'
export const CLAY = '#D97757'

const DAY = 86_400_000
const timeOf = (day: string) => Date.parse(`${day}T00:00:00Z`)
const dayAt = (time: number) => new Date(time).toISOString().slice(0, 10)
const firstDay = (data: UsageData, range: Range) => (range === 'all' ? '' : dayAt(timeOf(data.today) - (Number(range) - 1) * DAY))
const sum = (list: readonly number[]) => list.reduce((total, n) => total + n, 0)

const monthName = (day: string, words: Words): string => words.months[Number(day.slice(5, 7)) - 1] ?? ''
export const dayName = (day: string, words = EN): string => words.day(Number(day.slice(8)), monthName(day, words))

// claude-opus-5-5 is Opus 5.5, claude-haiku-4-5-20251001 is Haiku 4.5.
export const modelName = (id: string): string => {
  const [family = id, ...version] = id.replace(/^.*claude-/, '').replace(/-\d{8}.*$/, '').replace(/\[.*$/, '').split('-')
  return [family.charAt(0).toUpperCase() + family.slice(1), version.join('.')].filter(Boolean).join(' ')
}

export const whole = (n: number, words = EN): string => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, words.group)

// 15289269091 is 15.3B.
export const short = (n: number, words = EN): string => {
  for (const [i, size] of [1e9, 1e6, 1e3].entries()) {
    if (n < size * 0.9995) continue
    const value = n / size
    return `${value.toFixed(value < 99.95 ? 1 : 0).replace(/\.0$/, '').replace('.', words.decimal)}${words.units[i] ?? ''}`
  }
  return String(Math.round(n))
}

export const percent = (n: number, words = EN): string => words.percent(n > 0 && n < 1 ? '<1' : String(Math.round(n)))

// Every model ever used, first used first, so that a new one takes the next
// color and none changes with the range.
export const modelIds = (data: UsageData): string[] => {
  const ids = new Set<string>()
  for (const day of Object.keys(data.days).sort()) {
    const tokens = data.days[day]?.tokens ?? {}
    Object.keys(tokens).sort().filter(id => sum(tokens[id] ?? []) > 0).forEach(id => ids.add(id))
  }
  return [...ids]
}

export type Colors = Record<string, string>

export const colorOf = (data: UsageData, colors: Colors, model: string): string =>
  colors[model] ?? PALETTE[modelIds(data).indexOf(model)]?.[1] ?? GRAY

export const hexOf = (text: string): string | undefined => {
  const hex = /^\s*#?([0-9a-f]{6})\s*$/i.exec(text)?.[1]
  return hex === undefined ? undefined : `#${hex.toUpperCase()}`
}

export type ModelShare = { id: string; name: string; tokens: number; percent: number; input: number; output: number; cache: number }

export type Figures = {
  sessions: number
  messages: number
  tokens: number
  activeDays: number
  peakHour: number | undefined
  models: ModelShare[]
}

export const figures = (data: UsageData, range: Range): Figures => {
  const from = firstDay(data, range)
  const sessions = new Set<number>()
  const hours = Array<number>(24).fill(0)
  const byModel = new Map<string, [number, number, number, number]>()
  let messages = 0
  let activeDays = 0

  for (const [day, sums] of Object.entries(data.days)) {
    if (day < from) continue
    messages += sums.messages
    if (sums.messages > 0) activeDays++
    sums.sessions.forEach(id => sessions.add(id))
    sums.hours.forEach((n, hour) => { hours[hour] = (hours[hour] ?? 0) + n })
    for (const [model, [input, output, written, read]] of Object.entries(sums.tokens)) {
      const [a, b, c, d] = byModel.get(model) ?? [0, 0, 0, 0]
      byModel.set(model, [a + input, b + output, c + written, d + read])
    }
  }

  const tokens = sum([...byModel.values()].flat())
  const models = [...byModel]
    .map(([id, [input, output, written, read]]): ModelShare => {
      const own = input + output + written + read
      return { id, name: modelName(id), tokens: own, percent: tokens > 0 ? (own / tokens) * 100 : 0, input, output, cache: written + read }
    })
    .filter(model => model.tokens > 0)
    .sort((a, b) => b.tokens - a.tokens)
  const most = Math.max(...hours)

  return { sessions: sessions.size, messages, tokens, activeDays, peakHour: most > 0 ? hours.indexOf(most) : undefined, models }
}

export type DayUse = { day: string; tokens: number; models: (readonly [id: string, tokens: number])[] }

// The tokens of each day. A picked range shows its empty days; all time leaves
// them out, or months of nothing would squeeze the days that count.
export const daily = (data: UsageData, range: Range): DayUse[] => {
  const order = modelIds(data)
  const use = (day: string): DayUse => {
    const tokens = data.days[day]?.tokens ?? {}
    const models = order.map(id => [id, sum(tokens[id] ?? [])] as const).filter(([, n]) => n > 0)
    return { day, tokens: sum(models.map(([, n]) => n)), models }
  }
  if (range === 'all') return Object.keys(data.days).sort().map(use).filter(day => day.tokens > 0)
  const end = timeOf(data.today)
  return Array.from({ length: Number(range) }, (_, i) => use(dayAt(end - (Number(range) - 1 - i) * DAY)))
}

// Round steps from zero to the first at or above the most.
export const ticks = (most: number): number[] => {
  if (most <= 0) return [0]
  const size = 10 ** Math.floor(Math.log10(most / 2))
  const step = [1, 2, 2.5, 5, 10].map(n => n * size).find(n => n * 3 >= most) ?? size * 10
  return Array.from({ length: Math.ceil(most / step) + 1 }, (_, i) => i * step)
}

// The largest shares, the rest as one, so that they fit.
export const topModels = (models: readonly ModelShare[], most: number, words = EN): ModelShare[] => {
  if (models.length <= most) return [...models]
  const rest = models.slice(most - 1)
  const all = (pick: (model: ModelShare) => number) => sum(rest.map(pick))
  return [...models.slice(0, most - 1), {
    id: '', name: words.others(rest.length), tokens: all(m => m.tokens), percent: all(m => m.percent), input: all(m => m.input), output: all(m => m.output), cache: all(m => m.cache),
  }]
}

// Steps by rank, so that one huge day does not leave all others pale: 0 for none,
// then 1 to 4. Every day of the last weeks, from a Monday on.
const START = (today: number, weeks: number) => today - ((new Date(today).getUTCDay() + 6) % 7 + (weeks - 1) * 7) * DAY
const ranked = (counts: readonly number[]): number[] => {
  const busy = counts.filter(n => n > 0).sort((a, b) => a - b)
  return counts.map(n => (n === 0 ? 0 : 1 + Math.min(3, Math.floor((busy.indexOf(n) / busy.length) * 4))))
}
const countsOf = (data: UsageData, weeks: number): number[] => {
  const counts: number[] = []
  const end = timeOf(data.today)
  for (let time = START(end, weeks); time <= end; time += DAY) counts.push(data.days[dayAt(time)]?.messages ?? 0)
  return counts
}
export const levelsOf = (data: UsageData, weeks: number): number[] => ranked(countsOf(data, weeks))

// A square a day, a column a week from Monday, the running week last; with
// room for it, the months above and what the shades mean below.
export const calendar = (data: UsageData, weeks: number, color: string, isLabeled: boolean, words = EN): { source: string; alt: string } => {
  const start = START(timeOf(data.today), weeks)
  const levels = levelsOf(data, weeks)
  const SHADES = [0.34, 0.55, 0.77, 1]
  const fill = (shade: number | undefined) => (shade === undefined ? 'fill="#808080" fill-opacity="0.2"' : `fill="${color}" fill-opacity="${shade}"`)
  const square = (x: number, y: number, shade: number | undefined) => `<rect x="${x}" y="${y}" width="11" height="11" rx="2.5" ${fill(shade)}/>`
  const text = (x: number, y: number, said: string, anchor = 'start') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="system-ui, sans-serif" font-size="11" fill="#8C8A80">${said}</text>`

  const top = isLabeled ? 17 : 0
  const width = weeks * 14 - 3
  const height = top + 7 * 14 - 3 + (isLabeled ? 21 : 0)
  const parts = levels.map((level, i) => square(Math.floor(i / 7) * 14, top + (i % 7) * 14, SHADES[level - 1]))
  if (isLabeled) {
    // A month is named over the week that holds its first day, if it has room.
    for (let week = 0; week < weeks - 1; week++) {
      const last = dayAt(start + (week * 7 + 6) * DAY)
      if (Number(last.slice(8)) <= 7) parts.push(text(week * 14, 11, monthName(last, words)))
    }
    const foot = height - 11
    // About what the last word takes.
    const more = Math.max(26, words.more.length * 6.5)
    parts.push(text(width - 5 * 14 - 8 - more, foot + 8, words.less, 'end'), text(width, foot + 8, words.more, 'end'))
    ;[undefined, ...SHADES].forEach((shade, i) => parts.push(square(width - 5 * 14 - 3 - more + i * 14, foot, shade)))
  }
  return {
    source: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${parts.join('')}</svg>`,
    alt: words.activity(weeks, levels.filter(level => level > 0).length),
  }
}
