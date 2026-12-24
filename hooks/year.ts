import type { UsageData } from '../types'
import { lengthOf, runsOf } from './streak'
import type { Streak } from '../types'
import { figures } from './usage'
import type { ModelShare } from './usage'

// A year in numbers, for the show of story.tsx.

export type YearType = 'owl' | 'bird' | 'weekend' | 'marathon' | 'sprinter' | 'explorer' | 'regular'
export type Year = {
  year: number
  // The first day it knows of.
  from: string
  tokens: number
  messages: number
  sessions: number
  activeDays: number
  best: { day: string; tokens: number; times: number }
  streak: Streak & { days: number }
  hours: number[]
  peakHour: number
  // By month, from the first with any use to the last.
  months: { month: number; tokens: number }[]
  models: ModelShare[]
  type: YearType
}

const total = (list: readonly number[]) => list.reduce((sum, n) => sum + n, 0)

// In January it is still about the year before.
export const yearOn = (data: UsageData): number => {
  const year = Number(data.today.slice(0, 4))
  const isJanuary = data.today.slice(5, 7) === '01'
  return isJanuary && Object.keys(data.days).some(day => day.startsWith(`${year - 1}-`) && (data.days[day]?.messages ?? 0) > 0) ? year - 1 : year
}

// About as many tokens as a novel of 100,000 words.
export const NOVEL = 130_000

export const yearOf = (data: UsageData, year: number): Year | undefined => {
  const days = Object.fromEntries(Object.entries(data.days).filter(([day]) => day.startsWith(`${year}-`)).sort(([a], [b]) => (a < b ? -1 : 1)))
  const own: UsageData = { ...data, days }
  const sum = figures(own, 'all')
  const runs = runsOf(own)
  const first = runs[0]
  if (first === undefined || sum.tokens === 0) return undefined

  const spent = Object.entries(days).map(([day, one]) => ({ day, tokens: total(Object.values(one.tokens).flat()), messages: one.messages, hours: one.hours })).filter(({ tokens }) => tokens > 0)
  const top = spent.reduce((most, one) => (one.tokens > most.tokens ? one : most))
  const run = runs.reduce((most, one) => (lengthOf(one) > lengthOf(most) ? one : most))
  const hours = Array.from({ length: 24 }, (_, hour) => total(Object.values(days).map(one => one.hours[hour] ?? 0)))
  const byMonth = Array<number>(12).fill(0)
  for (const { day, tokens } of spent) byMonth[Number(day.slice(5, 7)) - 1] = (byMonth[Number(day.slice(5, 7)) - 1] ?? 0) + tokens
  const known = byMonth.map((tokens, i) => ({ month: i, tokens }))
  const months = known.slice(known.findIndex(({ tokens }) => tokens > 0), known.findLastIndex(({ tokens }) => tokens > 0) + 1)
  const times = (top.tokens * spent.length) / sum.tokens

  // Each by how far it is past what is usual; the furthest is the one.
  const share = (n: number) => n / Math.max(1, sum.messages)
  const isWeekend = (day: string) => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay())
  const signs: readonly (readonly [YearType, number])[] = [
    ['owl', share(total(hours.slice(0, 5))) / 0.15],
    ['bird', share(total(hours.slice(5, 8))) / 0.15],
    ['weekend', share(total(Object.entries(days).filter(([day]) => isWeekend(day)).map(([, one]) => one.messages))) / 0.42],
    ['marathon', lengthOf(run) / 14],
    ['sprinter', times / 6],
    ['explorer', sum.models.length / 6],
  ]
  const [type, how] = signs.reduce((most, one) => (one[1] > most[1] ? one : most))

  return {
    year, from: first.from, tokens: sum.tokens, messages: sum.messages, sessions: sum.sessions, activeDays: sum.activeDays,
    best: { day: top.day, tokens: top.tokens, times }, streak: { ...run, days: lengthOf(run) },
    hours, peakHour: sum.peakHour ?? 0, months, models: sum.models, type: how >= 1 ? type : 'regular',
  }
}
