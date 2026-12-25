import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { DayPart, Holiday, Party, Streak } from '../types'
import { holidayOn, specOf } from './holidays'
import { languageNow } from './speech'
import { burning, dayAfter, joined, lengthOf, runsOf } from './streak'
import type { Burning } from './streak'

// Knows what day it is: which holiday, and how many days in a row it makes.

const NONE: Party = { isOn: true, hasFlame: true, birthday: '', own: '', gifts: [] }
const party = atom({ plugin: 'clawd-buddy', key: 'party' } as const, NONE, { shape: 'party-1' })
const trial = atom({ plugin: 'clawd-buddy', key: 'trial' } as const, '')
const streak = atom({ plugin: 'clawd-buddy', key: 'streak' } as const, { from: '', to: '' }, { shape: 'streak-1' })
const date = atom({ plugin: 'clawd-buddy', key: 'date' } as const, '')
const part = atom({ plugin: 'clawd-buddy', key: 'part' } as const, 'day')
const hour = atom({ plugin: 'clawd-buddy', key: 'hour' } as const, 12)
const usage = atom({ plugin: 'clawd-buddy', key: 'usage' } as const, { isLoading: false }, { shape: 'usage-1' })

const TRIAL_MS = 20_000
const DAY_MS = 86_400_000
const HOUR_MS = 3_600_000
// When each part of the day begins.
const PARTS: readonly (readonly [hour: number, part: DayPart])[] = [[0, 'night'], [5, 'morning'], [10, 'day'], [17, 'evening'], [21, 'night']]
let trials = 0
let isWatching = false

// The clock has no zone of its own. What the counter took for the local time
// tells how far they are apart, and so what day it is by now.
async function localNow($: EngineInterface): Promise<number | undefined> {
  const { data, at } = await read($, usage)
  if (data === undefined || at === undefined) return undefined
  const then = Date.parse(`${data.today}T${data.time}:00Z`)
  return Number.isNaN(then) ? undefined : then + (await $.clock.now()) - at
}

export async function todayNow($: EngineInterface): Promise<string | undefined> {
  const now = await localNow($)
  // Read for its own sake: whoever asks for the day is drawn again at midnight.
  const known = await read($, date)
  return now === undefined ? known || undefined : new Date(now).toISOString().slice(0, 10)
}

const hourAt = (now: number): number => Math.floor((now % DAY_MS) / HOUR_MS)
const partAt = (now: number): DayPart => PARTS.findLast(([from]) => now % DAY_MS >= from * HOUR_MS)?.[1] ?? 'day'

// What it is like outside, drawn anew as that changes.
export async function partNow($: EngineInterface): Promise<DayPart> {
  const known = await read($, part)
  const now = await localNow($)
  return now === undefined ? known : partAt(now)
}

export async function hourNow($: EngineInterface): Promise<number> {
  const known = await read($, hour)
  const now = await localNow($)
  return now === undefined ? known : hourAt(now)
}

async function watchDay($: EngineInterface): Promise<void> {
  const now = await localNow($)
  if (now === undefined) return
  await update($, date, () => new Date(now).toISOString().slice(0, 10))
  await update($, part, () => partAt(now))
  await update($, hour, () => hourAt(now))
  if (isWatching) return
  isWatching = true
  $.clock.after(HOUR_MS - (now % HOUR_MS) + 1000, () => {
    isWatching = false
    void watchDay($)
  })
}

export async function partyNow($: EngineInterface): Promise<Party> {
  return read($, party)
}

export async function startParty($: EngineInterface): Promise<void> {
  const stored = (await $.store.get('party')) as Partial<Party> | undefined
  if (stored !== undefined) await update($, party, () => ({ ...NONE, ...stored }))
  const kept = (await $.store.get('streak')) as Streak | undefined
  if (kept !== undefined) await update($, streak, () => kept)
}

// From what is kept: another session may have opened a present meanwhile.
export async function plan($: EngineInterface, change: (was: Party) => Party): Promise<void> {
  const now = change({ ...(await read($, party)), ...((await $.store.get('party')) as Partial<Party> | undefined) })
  await update($, party, () => now)
  await $.store.set('party', now)
}

// `isNew`: the year has only just begun.
export type Festive = { id: Holiday; isTrial: boolean; year: number; isNew: boolean }
export async function festiveNow($: EngineInterface): Promise<Festive | undefined> {
  const today = await todayNow($)
  const tried = await read($, trial)
  const year = Number((today ?? '2026').slice(0, 4))
  const isNew = today?.slice(5) === '01-01'
  if (tried !== '') return { id: tried, isTrial: true, year, isNew }
  const { isOn, birthday } = await read($, party)
  const id = isOn && today !== undefined ? holidayOn(today, birthday) : undefined
  return id && { id, isTrial: false, year, isNew }
}

const keyOf = ({ id, year }: Festive) => `${id}-${year}`

// What he puts on for the day, unless a person has picked something else since.
export async function costumeNow($: EngineInterface): Promise<Holiday | undefined> {
  const festive = await festiveNow($)
  if (festive === undefined) return undefined
  return festive.isTrial || (await read($, party)).own !== keyOf(festive) ? festive.id : undefined
}

export async function dressMyself($: EngineInterface): Promise<void> {
  await update($, trial, () => '' as const)
  const festive = await festiveNow($)
  if (festive !== undefined && (await read($, party)).own !== keyOf(festive)) await plan($, was => ({ ...was, own: keyOf(festive) }))
}

// A second click ends it, and after a while it ends by itself.
export async function tryOut($: EngineInterface, id: Holiday): Promise<void> {
  const mine = ++trials
  const isOver = (await read($, trial)) === id
  await update($, trial, () => (isOver ? '' : id))
  if (isOver) return
  $.clock.after(TRIAL_MS, () => {
    if (mine === trials) void update($, trial, () => '' as const)
  })
}

export async function giftsNow($: EngineInterface): Promise<readonly string[]> {
  return (await read($, party)).gifts
}

// The present that still stands beside him, on the day itself.
export async function giftNow($: EngineInterface): Promise<string | undefined> {
  const festive = await festiveNow($)
  if (festive === undefined || festive.isTrial) return undefined
  const { gift } = specOf(festive.id)
  return gift !== undefined && !(await read($, party)).gifts.includes(gift) ? gift : undefined
}

export async function runNow($: EngineInterface): Promise<Burning | undefined> {
  const today = await todayNow($)
  return today === undefined ? undefined : burning(await read($, streak), today)
}
// The same, for his flame: none if it is not wanted.
export async function streakNow($: EngineInterface): Promise<Burning | undefined> {
  return (await read($, party)).hasFlame ? runNow($) : undefined
}

async function latest($: EngineInterface): Promise<Streak> {
  return joined(await read($, streak), (await $.store.get('streak')) as Streak | undefined)
}

async function keep($: EngineInterface, was: Streak, now: Streak): Promise<void> {
  await update($, streak, () => now)
  if (was.from !== now.from || was.to !== now.to) await $.store.set('streak', now)
}

// Once the logs are counted.
export async function checkStreak($: EngineInterface): Promise<void> {
  const { data } = await read($, usage)
  if (data === undefined) return
  const was = await latest($)
  await keep($, was, joined(was, runsOf(data).at(-1)))
  await watchDay($)
}

// The first question of a day lights it, without waiting for the count, and is
// what this tells.
export async function lightUp($: EngineInterface): Promise<boolean> {
  const today = await todayNow($)
  if (today === undefined) return false
  const was = await latest($)
  if (was.to >= today) return false
  const now = dayAfter(was.to === '' ? today : was.to) === today ? { from: was.from, to: today } : { from: today, to: today }
  await keep($, was, now)
  const days = lengthOf(now)
  if (days > 1 && (await read($, party)).hasFlame) $.ui.toast(`🔥 ${(await languageNow($)).words.feast.streak(days)}`)
  return true
}
