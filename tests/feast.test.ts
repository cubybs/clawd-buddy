import { describe, expect, mock, test } from 'claude-code/testing'

import { DECO_TALL, DECO_WIDE, HOLIDAYS, airOf, birthdayOf, datesOf, decoAt, easterOf, giftAt, holidayOn } from '../hooks/holidays'
import { FLAME_TALL, FLAME_WIDE, burning, dayAfter, flameAt, joined, lengthOf, runsOf } from '../hooks/streak'
import { EXTRAS } from '../hooks/wardrobe'
import { LANGUAGES } from '../hooks/words'
import { NOVEL, yearOf, yearOn } from '../hooks/year'
import type { UsageData } from '../types'

const hours = (at: Record<number, number>) => Array.from({ length: 24 }, (_, hour) => at[hour] ?? 0)
const day = (messages: number, tokens: number, at = 10, model = 'claude-opus-5-6', session = 0) =>
  ({ messages, hours: hours({ [at]: messages }), tokens: { [model]: [0, 0, 0, tokens] as [number, number, number, number] }, sessions: [session] })

// Three days in a row up to the evening before Christmas Eve, and a long one in summer.
const DATA: UsageData = {
  today: '2026-12-23',
  time: '23:41',
  days: {
    '2025-12-30': day(5, 900),
    '2026-07-01': day(10, 1_000_000, 2), '2026-07-02': day(10, 1_000_000, 2), '2026-07-03': day(10, 1_000_000, 2), '2026-07-04': day(10, 1_000_000, 2),
    '2026-12-21': day(20, 2_000_000), '2026-12-22': day(20, 14_000_000, 10, 'claude-sonnet-5-5', 1), '2026-12-23': day(20, 1_000_000),
  },
}

const BAND = {
  plugin: 'clawd-buddy', component: 'AbovePrompt', surface: 'desktop', viewport: { columns: 100, rows: 40 },
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 30, bodyColumns: 100, scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const
const CELL = {
  plugin: 'clawd-buddy', component: 'BesidePrompt', surface: 'desktop', props: { maxColumns: 0, floatRows: 20, floatColumns: 80, isWorking: false, view: {} },
} as const

describe('a streak', () => {
  test('is every unbroken run of days with a message', () => {
    expect(runsOf(DATA).map(lengthOf)).toEqual([1, 4, 3])
    expect(runsOf(DATA).at(-1)).toEqual({ from: '2026-12-21', to: '2026-12-23' })
    expect(lengthOf({ from: '', to: '' })).toBe(0)
    // Over the change of the year, a leap day and that of the clocks.
    expect([dayAfter('2026-12-31'), dayAfter('2028-02-28'), dayAfter('2026-03-29'), dayAfter('2026-10-25')]).toEqual(['2027-01-01', '2028-02-29', '2026-03-30', '2026-10-26'])
  })

  test('is not cut short by logs that are gone', () => {
    const known = { from: '2026-11-01', to: '2026-12-22' }
    expect(joined(known, { from: '2026-12-10', to: '2026-12-23' })).toEqual({ from: '2026-11-01', to: '2026-12-23' })
    expect(joined({ from: '2026-10-01', to: '2026-10-05' }, { from: '2026-12-10', to: '2026-12-23' })).toEqual({ from: '2026-12-10', to: '2026-12-23' })
    // Today is known before it is counted.
    expect(joined({ from: '2026-12-24', to: '2026-12-24' }, { from: '2026-12-10', to: '2026-12-20' }).to).toBe('2026-12-24')
    expect(joined(known, undefined)).toEqual(known)
  })

  test('burns today, waits for a day, and is out after that', () => {
    const run = { from: '2026-12-21', to: '2026-12-23' }
    expect(burning(run, '2026-12-23')).toEqual({ days: 3, isLit: true })
    expect(burning(run, '2026-12-24')).toEqual({ days: 3, isLit: false })
    expect(burning(run, '2026-12-25')).toBe(undefined)
    expect(burning({ from: '', to: '' }, '2026-12-25')).toBe(undefined)
  })
})

describe('the holidays', () => {
  test('are on their days, and only then', () => {
    expect([2024, 2025, 2026, 2027, 2038].map(easterOf)).toEqual(['2024-03-31', '2025-04-20', '2026-04-05', '2027-03-28', '2038-04-25'])
    const on = (day: string, birthday = '') => holidayOn(day, birthday)
    expect([on('2026-12-23'), on('2026-12-24'), on('2026-12-26'), on('2026-12-27')]).toEqual([undefined, 'christmas', 'christmas', undefined])
    expect([on('2026-12-31'), on('2027-01-01'), on('2027-01-02')]).toEqual(['newyear', 'newyear', undefined])
    expect([on('2026-04-03'), on('2026-04-06'), on('2026-04-07'), on('2026-10-31')]).toEqual(['easter', 'easter', undefined, 'halloween'])
    // One's own comes first, a leap day's on the 28th of other years.
    expect([on('2026-12-24', '12-24'), on('2026-06-05', '06-05'), on('2026-06-05', '06-06')]).toEqual(['birthday', 'birthday', undefined])
    expect(datesOf('birthday', 2026, '')).toBe(undefined)
  })

  test('a birthday is read the way it is written there', () => {
    expect([birthdayOf('12/24', true), birthdayOf('24.12.', false), birthdayOf('24/12', false), birthdayOf(' 5. 6. ', false)]).toEqual(['12-24', '12-24', '12-24', '06-05'])
    expect([birthdayOf('soon', false), birthdayOf('31.2.', false), birthdayOf('0/4', true), birthdayOf('', true)]).toEqual([undefined, undefined, undefined, undefined])
  })
})

test('flame, trees, presents and what is in the air stay in their place', () => {
  const inside = (rects: readonly (readonly [number, number, number, number, string])[], wide: number, tall: number, what: string, up = 0) => {
    if (rects.length === 0) throw new Error(`${what}: nothing`)
    for (const [x, y, w, h, color] of rects) {
      if (!(x >= 0 && y >= -up && w > 0 && h > 0 && x + w <= wide && y + h <= tall)) throw new Error(`${what}: ${[x, y, w, h]}`)
      if (!/^#[0-9A-F]{6}([0-9A-F]{2})?$/i.test(color)) throw new Error(`${what}: ${color}`)
    }
  }
  for (let t = 0; t < 60; t++) {
    for (const days of [1, 9, 20, 45, 120, 1234]) for (const isLit of [true, false]) inside(flameAt({ days, isLit }, t), FLAME_WIDE, FLAME_TALL, `flame ${days}`)
    for (const { id, gift } of HOLIDAYS) {
      inside(decoAt(id, t), DECO_WIDE, DECO_TALL, `${id} ${t}`, 1)
      if (gift !== undefined) inside(giftAt(id, t), DECO_WIDE, DECO_TALL, `${id}'s present ${t}`, 1)
      for (const [, , w, h, color] of airOf(id, t, 90, 50, 20, '5C')) if (!(w > 0 && h > 0 && /^#[0-9A-F]{8}$/i.test(color))) throw new Error(`${id}: ${[w, h, color]}`)
    }
  }
  // Each present holds a piece there is.
  const gifts = HOLIDAYS.flatMap(({ gift }) => gift ?? [])
  expect(gifts.filter(gift => (EXTRAS as readonly string[]).includes(gift)).length).toBe(4)
})

test('all of it has words in every language', () => {
  const long = (value: unknown): string[] => (typeof value === 'string' ? [value] : typeof value === 'function' ? [String(value('3', '4'))] : Object.values(value as object).flatMap(long))
  const count = long(LANGUAGES[0]?.words.feast).length
  for (const { id, words } of LANGUAGES) {
    const said = long(words.feast)
    expect(said.length).toBe(count)
    if (said.some(text => text.trim() === '' || /undefined|\$\{/.test(text))) throw new Error(`${id}: ${said.filter(text => text.trim() === '')}`)
    expect(birthdayOf(words.feast.askBirthday.replace(/^\D+/, ''), words.feast.isMonthFirst)).toBe('12-24')
  }
})

describe('a year', () => {
  test('is told by its own days alone', () => {
    const year = yearOf(DATA, 2026)
    expect(year && [year.from, year.tokens, year.messages, year.sessions, year.activeDays]).toEqual(['2026-07-01', 21_000_000, 100, 2, 7])
    expect(year?.best).toEqual({ day: '2026-12-22', tokens: 14_000_000, times: 14 / 3 })
    expect(year?.streak).toEqual({ from: '2026-07-01', to: '2026-07-04', days: 4 })
    expect(year?.months.map(({ month, tokens }) => [month, tokens])).toEqual([[6, 4e6], [7, 0], [8, 0], [9, 0], [10, 0], [11, 17e6]])
    expect([year?.peakHour, year?.models[0]?.name]).toEqual([10, 'Sonnet 5.5'])
    // Two in five messages came at night.
    expect(year?.type).toBe('owl')
    expect(NOVEL > 100_000).toBe(true)
  })

  test('is still the last one in January, and none without any use', () => {
    expect(yearOn(DATA)).toBe(2026)
    expect(yearOn({ ...DATA, today: '2027-01-09' })).toBe(2026)
    expect(yearOn({ ...DATA, today: '2027-02-01' })).toBe(2027)
    expect(yearOn({ ...DATA, today: '2027-01-09', days: {} })).toBe(2027)
    expect(yearOf(DATA, 2024)).toBe(undefined)
  })
})

const world = (on: Parameters<typeof mock.clock>[0], data: UsageData = DATA, stored: Record<string, unknown> = {}) => {
  const toasts: string[] = []
  const clock = mock.clock(on)
  const saved: Record<string, unknown> = { ...stored }
  on('store.get', (_, e) => ({ value: saved[e.key] }) as never)
  on('store.set', (_, e) => {
    saved[e.key] = e.value
    return { value: undefined } as never
  })
  on('ui.toast', (_, e) => {
    toasts.push(e.text)
    return { value: undefined } as never
  })
  on('command.register', () => ({ value: { command: 'x' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.surfaces', () => ({ value: ['desktop'] }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('process.run', () => ({ value: { exitCode: 0, stdout: JSON.stringify(data), stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }))
  return { clock, saved, toasts }
}
const START = { cwd: '/', surface: null, isInteractive: false } as const
const HOUR = 3_600_000

test('the flame burns beside him, and the first question of a day lights it', async ($, on) => {
  const { clock, saved, toasts } = world(on, DATA, { isFoldedSmall: true })
  await $.session.start(START)
  await clock.advance(3000)
  const him = await $.ui.mount(CELL)
  const props = async () => (await him.find({ type: 'Client', key: 'buddy' }))?.props.props as { flame: { days: number; isLit: boolean; said: string } | null; feast: unknown }
  expect((await props()).flame).toEqual({ days: 3, isLit: true, said: '3 days in a row' })
  expect(saved.streak).toEqual({ from: '2026-12-21', to: '2026-12-23' })

  // Past midnight it waits, and is lit without a new count.
  await clock.advance(HOUR)
  expect((await props()).flame).toEqual({ days: 3, isLit: false, said: '3 days in a row\nnot today yet' })
  await $.turn.start({ turnId: 'one', prompt: 'hi' } as never)
  expect((await props()).flame).toEqual({ days: 4, isLit: true, said: '4 days in a row' })
  expect(toasts.filter(text => text.includes('🔥'))).toEqual(['🔥 4 days in a row'])
  // It is greeted, too, and then he gets down to it.
  const mode = async () => ((await him.find({ type: 'Client', key: 'buddy' }))?.props.props as { mode: string }).mode
  expect(await mode()).toBe('hello')
  await clock.advance(2_600)
  expect(await mode()).toBe('think')
  await $.turn.start({ turnId: 'two', prompt: 'again' } as never)
  expect(toasts.filter(text => text.includes('🔥')).length).toBe(1)

  // A click on it goes to the fire it burns in, where the days are that it counts.
  const ui = await $.ui.mount(BAND)
  await him.pointer({ type: 'down', x: 5, y: 1, button: 'left', in: 'buddy' })
  const texts = (await ui.findAll({ type: 'Text' })).map(found => found.text)
  for (const text of ['Streak', '4 days in a row', 'Longest streak: 4 days in a row', 'Dec 24']) expect(texts).toContain(text)
  expect(((await ui.find({ type: 'Client', key: 'room' }))?.props.props as { at: string }).at).toBe('streak')
})

test('on Christmas Eve he is dressed up, and there is a present to open', async ($, on) => {
  const { clock, saved, toasts } = world(on, { ...DATA, today: '2026-12-24', time: '10:00' }, { isFoldedSmall: true })
  await $.session.start(START)
  await clock.advance(3000)
  const him = await $.ui.mount(CELL)
  const ui = await $.ui.mount(BAND)
  type Props = { feast: { id: string; isGift: boolean; said: string } | null; hello: string; wear: { hat?: { id: string }; extras: string[] } }
  const props = async () => ((await him.find({ type: 'Client', key: 'buddy' })) ?? (await ui.find({ type: 'Client', key: 'room' })))?.props.props as Props
  expect((await props()).feast).toEqual({ id: 'christmas', isGift: true, said: 'A present! Click it' })
  expect([(await props()).hello, (await props()).wear.hat?.id]).toEqual(['HOHO!', 'santa'])

  // The present is the leftmost of what stands beside him.
  await him.pointer({ type: 'down', x: 1, y: 1, button: 'left', in: 'buddy' })
  expect(toasts.at(-1)).toBe('In the present: Antlers')
  expect([(await props()).feast?.isGift, (await props()).feast?.said, (await props()).wear.extras]).toEqual([false, 'Christmas', ['antlers']])
  expect((saved.party as { gifts: string[] }).gifts).toEqual(['antlers'])
  await him.pointer({ type: 'down', x: 1, y: 1, button: 'left', in: 'buddy' })
  expect((await props()).wear.extras).toEqual(['antlers'])

  // A hat picked by hand stays, for the whole holiday.
  await ui.press({ key: 'usage-toggle' })
  await ui.press({ key: 'spot-wardrobe' })
  await ui.press({ key: 'closet-mascot' })
  await ui.press({ key: 'hat-top' })
  expect((await props()).wear.hat?.id).toBe('top')
  // What the other presents hold stays locked until then.
  await ui.press({ key: 'extra-pumpkin' })
  expect([toasts.at(-1), (await props()).wear.extras]).toEqual(['Locked: in his present for Halloween', ['antlers']])

  // None of it, if not wanted.
  await ui.press({ key: 'room-back' })
  await ui.press({ key: 'spot-usage' })
  await ui.press({ key: 'chart-feasts' })
  await ui.press({ key: 'feasts-on' })
  await ui.press({ key: 'room-back' })
  await ui.press({ key: 'spot-streak' })
  await ui.press({ key: 'flame-on' })
  expect([(await props()).feast, (await props()).hello]).toEqual([null, 'HI!'])
  expect(((await props()) as unknown as { flame: unknown }).flame).toBe(null)
})

for (const [today, festive] of [['2026-12-24', 'HOHO!'], ['2026-12-31', '2027!'], ['2026-02-14', '♥♥♥'], ['2026-10-31', 'BOO!']] as const) test(`on ${today} he still greets in the language that is picked`, async ($, on) => {
  const { clock } = world(on, { ...DATA, today, time: '10:00' })
  await $.session.start(START)
  await clock.advance(9000)
  const ui = await $.ui.mount(BAND)
  const says = async () => {
    const { mode, hello } = (await ui.find({ type: 'Client', key: 'room' }))?.props.props as { mode: string; hello: string }
    return [mode, hello]
  }
  await ui.press({ key: 'usage-toggle' })
  expect(await says()).toEqual(['idle', festive])
  await ui.press({ key: 'spot-language' })
  for (const [id, hello] of [['de', 'HALLO!'], ['es', '¡HOLA!'], ['en', 'HI!']] as const) {
    await ui.press({ key: `language-${id}` })
    expect(await says()).toEqual(['hello', hello])
  }
  // He says it to the end, also if the page is left meanwhile; then it is the holiday's again.
  await ui.press({ key: 'room-back' })
  expect(await says()).toEqual(['hello', 'HI!'])
  await clock.advance(3000)
  expect(await says()).toEqual(['idle', festive])
})

test('a holiday is tried out for a while, and a birthday is kept', async ($, on) => {
  const { clock, saved, toasts } = world(on, { ...DATA, today: '2026-11-11', time: '10:00' })
  await $.session.start(START)
  await clock.advance(3000)
  const ui = await $.ui.mount(BAND)
  const feast = async () => ((await ui.find({ type: 'Client', key: 'room' }))?.props.props as { feast: { id: string; isGift: boolean } | null }).feast
  await ui.press({ key: 'usage-toggle' })
  await ui.press({ key: 'spot-usage' })
  await ui.press({ key: 'chart-feasts' })
  expect(await feast()).toBe(null)
  await ui.press({ key: 'feast-halloween' })
  // Its present waits for the day itself.
  expect([(await feast())?.id, (await feast())?.isGift]).toEqual(['halloween', false])
  await ui.press({ key: 'feast-halloween' })
  expect(await feast()).toBe(null)
  await ui.press({ key: 'feast-easter' })
  await clock.advance(21_000)
  expect(await feast()).toBe(null)

  await ui.input({ key: 'birthday', text: 'soon' })
  expect(toasts.at(-1)).toBe('Type a date like 12/24.')
  await ui.input({ key: 'birthday', text: '11/11' })
  expect((await feast())?.id).toBe('birthday')
  expect((saved.party as { birthday: string }).birthday).toBe('11-11')
  await ui.input({ key: 'birthday', text: '' })
  expect(await feast()).toBe(null)
})

test('in the evening the strip tells how long the flame has left', async ($, on) => {
  const { clock } = world(on, { ...DATA, today: '2026-12-24', time: '16:30' })
  on('session.state', (_, e) => ({ status: e.status }))
  await $.session.start(START)
  await clock.advance(3000)
  const ui = await $.ui.mount(BAND)
  const says = async () => (await ui.findAll({ type: 'Text' })).map(({ text }) => text)
  expect((await says()).some(text => text.includes('left'))).toBe(false)
  await clock.advance(6 * HOUR)
  expect(await says()).toEqual(['2 hours left', 'Then your streak of 3 days ends'])
  await clock.advance(HOUR)
  expect(await says()).toContain('1 hour left')
  // A question is all it takes; then he has something else to tell.
  await $.turn.start({ turnId: 'one', prompt: 'hi' } as never)
  expect((await says()).some(text => text.includes('left'))).toBe(false)
  // The present is opened from there, and the flame leads to its fire.
  type Strip = { props: { places: { flame: number; feast: number }; feast: { isGift: boolean } }; width: number }
  await $.session.state({ status: 'idle' })
  const strip = async () => (await ui.find({ type: 'Client', key: 'strip' }))?.props as Strip
  const { props: { places }, width } = await strip()
  const click = (x: number) => ui.pointer({ type: 'down', x: Math.round(((x + 6) * 90) / 36 / 8.4), y: 3, button: 'left', in: 'strip' })
  expect(width > 40).toBe(true)
  await click(places.feast)
  expect((await strip()).props.feast.isGift).toBe(false)
  await click((await strip()).props.places.flame)
  expect(((await ui.find({ type: 'Client', key: 'room' }))?.props.props as { at: string }).at).toBe('streak')
  await ui.unmount()
})

test('the year is shown card by card', async ($, on) => {
  const { clock } = world(on)
  await $.session.start(START)
  await clock.advance(3000)
  const ui = await $.ui.mount(BAND)
  await ui.press({ key: 'usage-toggle' })
  await ui.press({ key: 'spot-year' })
  const says = async () => (await ui.findAll({ type: 'Text', in: 'story' })).map(text => String(text.text)).join(' | ')
  const click = (x: number) => ui.pointer({ type: 'down', x, y: 5, button: 'left', in: 'story' })
  expect(await says()).toContain('Your year with Claude')
  await click(70)
  expect(await says()).toContain('As much text as 162 novels')
  await click(5)
  expect(await says()).toContain('Your year with Claude')

  // By itself, too, up to the last one, which stays.
  await ui.advance(8000)
  expect(await says()).toContain('You and Claude got through')
  for (const text of ['You were here on', 'Your biggest day', 'Your longest streak', 'Your favorite hour', 'Your top models', 'The night owl', 'My year with Claude · 2026']) {
    await ui.key({ key: 'right', in: 'story' })
    expect(await says()).toContain(text)
  }
  await ui.advance(12_000)
  expect(await says()).toContain('4 days')
  await ui.key({ key: 'left', in: 'story' })
  expect(await says()).toContain('The night owl')

  await ui.press({ key: 'room-back' })
  expect(await ui.find({ type: 'Client', key: 'story' })).toBe(undefined)
})
