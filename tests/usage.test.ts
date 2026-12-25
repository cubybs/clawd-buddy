import { describe, expect, mock, test } from 'claude-code/testing'

import { WHEEL, hexOfHsv, hsvOf } from '../hooks/color'
import { PALETTE, calendar, colorOf, daily, dayName, figures, hexOf, modelName, percent, short, ticks, topModels, whole } from '../hooks/usage'
import { EN } from '../hooks/words'
import type { UsageData } from '../types'

const hours = (at: Record<number, number>) => Array.from({ length: 24 }, (_, hour) => at[hour] ?? 0)

const DATA: UsageData = {
  today: '2026-12-23',
  time: '23:41',
  days: {
    '2026-08-18': { messages: 40, hours: hours({ 16: 40 }), tokens: { 'claude-opus-5': [0, 0, 0, 3_000_000_000] }, sessions: [0] },
    // Nobody at the prompt, a subagent alone: tokens and no active day.
    '2026-12-01': { messages: 0, hours: hours({}), tokens: { 'claude-haiku-4-5-20251001': [0, 1000, 0, 0] }, sessions: [] },
    '2026-12-17': { messages: 12_000, hours: hours({ 9: 12_000 }), tokens: { 'claude-opus-5-6': [1000, 2000, 3000, 994_000] }, sessions: [0, 1] },
    '2026-12-23': { messages: 13, hours: hours({ 22: 13 }), tokens: { 'claude-opus-5-6': [0, 0, 0, 250_000], 'claude-sonnet-5-5': [0, 0, 0, 500_000] }, sessions: [2] },
  },
}

const BAND = {
  plugin: 'clawd-buddy',
  component: 'AbovePrompt',
  surface: 'desktop',
  viewport: { columns: 100, rows: 40 },
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 30, bodyColumns: 100, scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const
const CELL = {
  plugin: 'clawd-buddy',
  component: 'BesidePrompt',
  surface: 'desktop',
  props: { maxColumns: 0, floatRows: 20, floatColumns: 80, isWorking: false, view: {} },
} as const

describe('the figures', () => {
  test('are summed over the picked range, today included', () => {
    const all = figures(DATA, 'all')
    expect([all.sessions, all.messages, all.activeDays, all.peakHour]).toEqual([3, 12_053, 3, 9])
    expect(all.models.map(model => model.name)).toEqual(['Opus 5', 'Opus 5.6', 'Sonnet 5.5', 'Haiku 4.5'])
    // Seven days end today: the 17th is the first of them.
    expect(figures(DATA, '7').messages).toBe(12_013)
    expect(figures(DATA, '30').tokens).toBe(1_751_000)
  })

  test('are none where nothing was used', () => {
    const none = { ...DATA, days: {} }
    expect(figures(none, 'all').peakHour).toBe(undefined)
    expect(daily(none, 'all')).toEqual([])
    expect(daily(none, '7').length).toBe(7)
    expect(calendar(none, 12, '#338CED', true).alt).toContain('0 active days')
  })

  test('are given by day: a picked range with its empty days, all time without', () => {
    expect(daily(DATA, 'all').map(day => day.day)).toEqual(['2026-08-18', '2026-12-01', '2026-12-17', '2026-12-23'])
    const week = daily(DATA, '7')
    expect(week.map(day => day.tokens)).toEqual([1_000_000, 0, 0, 0, 0, 0, 750_000])
    expect(week.at(-1)?.models).toEqual([['claude-opus-5-6', 250_000], ['claude-sonnet-5-5', 500_000]])
  })

  test('of the smallest models are added up where not all fit', () => {
    const all = figures(DATA, 'all').models
    expect(topModels(all, 4)).toEqual(all)
    const few = topModels(all, 3)
    expect(few.map(model => model.name)).toEqual(['Opus 5', 'Opus 5.6', '2 others'])
    expect(few.reduce((sum, model) => sum + model.tokens, 0)).toBe(figures(DATA, 'all').tokens)
  })

  test('are written short', () => {
    expect([whole(4), whole(12_253), whole(1_234_567)]).toEqual(['4', '12,253', '1,234,567'])
    expect([short(950), short(15_289_269_091), short(4e9), short(323_399_121), short(999_960)]).toEqual(['950', '15.3B', '4B', '323M', '1M'])
    expect([percent(0.2), percent(74.4)]).toEqual(['<1%', '74%'])
    expect([EN.hour(0), EN.hour(12), EN.hour(22), dayName('2026-08-04')]).toEqual(['12 AM', '12 PM', '10 PM', 'Aug 4'])
    expect([modelName('claude-opus-5-5'), modelName('us.anthropic.claude-haiku-4-5-20251001-v1:0'), modelName('claude-fable-5')]).toEqual(['Opus 5.5', 'Haiku 4.5', 'Fable 5'])
  })

  test('the scale is round and holds the most', () => {
    expect(ticks(1_100_000_000)).toEqual([0, 500_000_000, 1_000_000_000, 1_500_000_000])
    for (const most of [1, 7, 99, 1234, 87_000_000]) {
      const scale = ticks(most)
      expect((scale.at(-1) ?? 0) >= most && scale.length <= 4).toBe(true)
    }
  })
})

test('a model keeps its color, unless one is picked', () => {
  expect(colorOf(DATA, {}, 'claude-opus-5')).toBe('#338CED')
  expect(colorOf(DATA, {}, 'claude-opus-5-6')).toBe('#00A888')
  expect(colorOf(DATA, { 'claude-opus-5-6': '#123456' }, 'claude-opus-5-6')).toBe('#123456')
  expect([hexOf('#a1b2c3'), hexOf(' A1B2C3 '), hexOf('red'), hexOf('#12345')]).toEqual(['#A1B2C3', '#A1B2C3', undefined, undefined])
})

test('a color comes back from the wheel as it went in', () => {
  for (const [, color] of [...PALETTE, ['', '#000000'], ['', '#FFFFFF'], ['', '#808080'], ['', '#FF0000'], ['', '#D97757']]) expect(hexOfHsv(hsvOf(color ?? ''))).toBe(color)
  expect(hsvOf('#00FF00')).toEqual([120, 1, 1])
  expect(WHEEL.length < 131_072).toBe(true)
})

const world = (on: Parameters<typeof mock.clock>[0], { stored = {}, isFailing = false, surfaces = ['desktop'] }: { stored?: Record<string, unknown>; isFailing?: boolean; surfaces?: readonly ('desktop' | 'vscode')[] } = {}) => {
  const ran: string[][] = []
  const commands: string[] = []
  const saved: Record<string, unknown> = { ...stored }
  const toasts: string[] = []
  const clock = mock.clock(on)
  on('store.get', (_, e) => ({ value: saved[e.key] }) as never)
  on('store.set', (_, e) => {
    saved[e.key] = e.value
    return { value: undefined } as never
  })
  on('command.register', (_, e) => {
    commands.push(e.name)
    return { value: { command: e.name } }
  })
  on('ui.toast', (_, e) => {
    toasts.push(e.text)
    return { value: undefined } as never
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.surfaces', () => ({ value: surfaces }))
  on('session.attach', (_, e) => ({ clientId: e.clientId }))
  on('process.run', (_, e) => {
    ran.push([...e.argv])
    return { value: { exitCode: isFailing ? 1 : 0, stdout: isFailing ? '' : JSON.stringify(DATA), stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  return { ran, commands, saved, toasts, clock }
}
// As the desktop app starts one: nothing draws yet.
const START = { cwd: '/', surface: null, isInteractive: false } as const

test('the room starts folded, opens, and its calendar holds the usage', async ($, on) => {
  const { ran, saved, commands, clock } = world(on)
  await $.session.start(START)
  await clock.advance(10)
  expect(commands).toEqual(['bow', 'buddy-usage'])
  expect(ran[0]?.[1]).toMatch(/scripts\/usage\.mjs$/)

  const ui = await $.ui.mount(BAND)
  const texts = async () => (await ui.findAll({ type: 'Text' })).map(found => found.text)
  expect(await texts()).toEqual(['Today 750K', '7 days 1.8M'])

  await ui.press({ key: 'usage-toggle' })
  expect(saved.isUsageOpen).toBe(true)
  await ui.press({ key: 'spot-usage' })
  for (const text of ['Sessions', '12,053', 'Total tokens', '3B', '9 AM', 'Favorite model', 'Opus 5']) expect(await texts()).toContain(text)

  await ui.press({ key: 'range-7' })
  expect(await texts()).toContain('12,013')
  await ui.press({ key: 'chart-models' })
  expect(await texts()).toContain('1.3M · 71%')

  await ui.press({ key: 'usage-toggle' })
  expect((await texts()).length).toBe(2)
  expect(saved.isUsageOpen).toBe(false)
  await ui.unmount()
})

test('pointing at a day tells its tokens by model', async ($, on) => {
  const { clock } = world(on, { stored: { isUsageOpen: true } })
  await $.session.start(START)
  await clock.advance(10)
  const ui = await $.ui.mount(BAND)
  await ui.press({ key: 'spot-usage' })
  await ui.press({ key: 'chart-days' })
  await ui.press({ key: 'range-7' })
  const says = async () => (await ui.findAll({ type: 'Text', in: 'days' })).map(found => found.text)
  expect(await says()).toContain('Dec 23')
  expect((await says()).some(text => text.includes(':'))).toBe(false)

  await ui.pointer({ type: 'move', x: 98, y: 3, in: 'days' })
  for (const text of ['Dec 23: 750K', 'Opus 5.6: 250K', 'Sonnet 5.5: 500K']) expect(await says()).toContain(text)
  // Fewer days than the pointed one's place: nothing is told, and nothing breaks.
  await ui.press({ key: 'range-all' })
  expect((await says()).some(text => text.includes(':'))).toBe(false)
  await ui.pointer({ type: 'move', x: 10, y: 3, in: 'days' })
  expect(await says()).toContain('Aug 18: 3B')
  await ui.pointer({ type: 'leave', x: 10, y: 3, in: 'days' })
  expect((await says()).some(text => text.includes(':'))).toBe(false)
  await ui.unmount()
})

test('whatever is opened, it is as tall as what is seen of it without scrolling', { timeoutMs: 20_000 }, async ($, on) => {
  const { clock } = world(on, { stored: { isUsageOpen: true } })
  await $.session.start(START)
  await clock.advance(10)
  type Node = { type: string; props: { key?: string; height?: number; gap?: number; flexDirection?: string; position?: string }; children: Node[] }
  // A large window shows 16 rows, a low one fewer. Until it is measured the app says 1.
  for (const [columns, bodyRows, seen] of [[40, 16, 16], [60, 14, 14], [74, 13, 13], [90, 16, 16], [90, 12, 12], [120, 30, 16], [90, 1, 16]] as const) {
    const ui = await $.ui.mount({ ...BAND, viewport: { columns, rows: 40 }, props: { ...BAND.props, bodyColumns: columns, scroll: { offset: 0, bodyRows } } })
    // Without the header, and the 8 px beneath it.
    const most = seen - 1.5 - 0.4
    const tall = async (what: string) => {
      const root = (await ui.findAll({ type: 'Box' }))[0] as unknown as Node
      const [header, body, ...more] = root.children
      expect([root.props.gap, header?.props.height, more.length]).toEqual([0.8, 1.5, 0])
      // Either the whole of it is a column of that height, or its last column is.
      const column = body?.props.flexDirection === 'column' ? body : body?.children.at(-1)
      if (column?.props.height !== most) throw new Error(`${what} at ${columns}: ${column?.props.height}`)
      const rows = column.children.filter(child => child.type === 'Box').map(({ props }) => props.height ?? 1.5)
      const used = rows.reduce((sum, row) => sum + row, 0)
      if (used > most) throw new Error(`${what} at ${columns}: ${rows.join(' + ')} in ${most}`)
    }
    await tall('the room')
    for (const [place, ...pills] of [
      ['usage', 'chart-overview', 'chart-days', 'chart-models', 'chart-feasts'], ['wardrobe', 'closet-looks', 'closet-mascot', 'closet-colors'], ['games', 'game-duel', 'game-run'],
      ['desk'], ['year'], ['trophies'], ['streak'], ['language'], ['pet'],
    ]) {
      await ui.press({ key: `spot-${place}` })
      await tall(place ?? '')
      for (const key of pills) {
        await ui.press({ key })
        await tall(key)
      }
      await ui.press({ key: 'room-back' })
    }
    // Where names do not fit into the picture, they are buttons under it.
    expect((await ui.find({ type: 'Button', key: 'name-usage' })) !== undefined).toBe(columns < 80)
    expect((await ui.find({ type: 'Button', key: 'names' })) !== undefined).toBe(columns >= 80)
    await ui.unmount()
  }
})

test('colors are picked, typed, kept and reset', async ($, on) => {
  const { saved, toasts, clock } = world(on, { stored: { isUsageOpen: true, colors: { calendar: '#D28E05' } } })
  await $.session.start(START)
  await clock.advance(10)
  const ui = await $.ui.mount(BAND)
  const look = async () => ((await ui.find({ type: 'Client', key: 'room' }))?.props as { props: { color: string } }).props
  // On the wall, and on its page.
  await ui.press({ key: 'spot-usage' })
  expect((await ui.findAll({ type: 'Svg' })).filter(({ props }) => String(props.source).includes('#D28E05')).length).toBe(2)
  expect((await look()).color).toBe('#D97757')

  // The mascot is what is colored at first.
  await ui.press({ key: 'room-back' })
  await ui.press({ key: 'spot-wardrobe' })
  await ui.press({ key: 'closet-colors' })
  await ui.press({ key: 'swatch-#338CED' })
  expect((await look()).color).toBe('#338CED')
  await ui.input({ key: 'hex', text: 'blue' })
  expect(toasts.at(-1)).toBe('Type a color like #338CED.')

  await ui.press({ key: 'paint-claude-opus-5' })
  await ui.input({ key: 'hex', text: 'abcdef' })
  expect(saved.colors).toEqual({ calendar: '#D28E05', mascot: '#338CED', 'claude-opus-5': '#ABCDEF' })
  await ui.press({ key: 'color-default' })
  expect(saved.colors).toEqual({ calendar: '#D28E05', mascot: '#338CED' })
  await ui.press({ key: 'colors-reset' })
  expect(saved.colors).toEqual({})
  expect((await look()).color).toBe('#D97757')
  await ui.unmount()
})

test('the wheel is dragged: he changes at once, and it is kept at the end', async ($, on) => {
  const { saved, clock } = world(on, { stored: { isUsageOpen: true } })
  await $.session.start(START)
  await clock.advance(10)
  const ui = await $.ui.mount(BAND)
  const color = async () => ((await ui.find({ type: 'Client', key: 'room' }))?.props as { props: { color: string } }).props.color
  const hsv = async () => hsvOf(await color())
  await ui.press({ key: 'spot-wardrobe' })
  await ui.press({ key: 'closet-colors' })
  const before = await hsv()

  // Beside the wheel nothing is picked, nor by passing over it.
  await ui.pointer({ type: 'down', x: 0, y: 0, button: 'left', in: 'wheel' })
  await ui.pointer({ type: 'up', x: 0, y: 0, button: 'left', in: 'wheel' })
  await ui.pointer({ type: 'move', x: 9, y: 3, in: 'wheel' })
  expect(await color()).toBe('#D97757')

  // From the right edge, a red, down and out past the edge: a full green yellow.
  await ui.pointer({ type: 'down', x: 16, y: 3, button: 'left', in: 'wheel' })
  const [hue, strength, brightness] = await hsv()
  expect(hue > 340 || hue < 10).toBe(true)
  expect(strength > 0.85).toBe(true)
  expect(Math.abs(brightness - before[2]) < 0.01).toBe(true)
  expect(saved.colors).toBe(undefined)
  await ui.pointer({ type: 'move', x: 8, y: 12, button: 'left', in: 'wheel' })
  expect(Math.abs((await hsv())[0] - 90) < 6 && (await hsv())[1] > 0.99).toBe(true)
  await ui.pointer({ type: 'up', x: 8, y: 12, button: 'left', in: 'wheel' })
  expect(saved.colors).toEqual({ mascot: await color() })

  // All the way down the bar is black, and the hue is still there on the way back.
  await ui.pointer({ type: 'down', x: 0, y: 9, button: 'left', in: 'wheel' })
  await ui.pointer({ type: 'move', x: -3, y: 9, button: 'left', in: 'wheel' })
  await ui.pointer({ type: 'up', x: -3, y: 9, button: 'left', in: 'wheel' })
  expect(saved.colors).toEqual({ mascot: '#000000' })
  await ui.pointer({ type: 'down', x: 17, y: 9, button: 'left', in: 'wheel' })
  await ui.pointer({ type: 'up', x: 19, y: 9, button: 'left', in: 'wheel' })
  expect(Math.abs((await hsv())[0] - 90) < 6 && (await hsv())[2] === 1).toBe(true)
  await ui.unmount()
})

test('a click on him opens his room, and there he is until it is folded', async ($, on) => {
  const { saved, clock } = world(on, { stored: { isFoldedSmall: true } })
  await $.session.start(START)
  await clock.advance(10)
  const him = await $.ui.mount(CELL)
  const ui = await $.ui.mount(BAND)
  const where = async () => [await him.find({ type: 'Client', key: 'buddy' }) !== undefined, await ui.find({ type: 'Client', key: 'room' }) !== undefined]
  expect(await where()).toEqual([true, false])
  await him.pointer({ type: 'down', x: 5, y: 2, button: 'left' })
  expect([await where(), saved.isUsageOpen]).toEqual([[false, true], true])

  // In it a click has him say hey, and the room stays as it is.
  const mode = async () => ((await ui.find({ type: 'Client', key: 'room' }))?.props as { props: { mode: string } }).props.mode
  await clock.advance(4_000)
  expect(await mode()).toBe('idle')
  await ui.pointer({ type: 'down', x: 47, y: 12, button: 'left', in: 'room' })
  expect([await mode(), await where()]).toEqual(['poke', [false, true]])
  await clock.advance(1_000)
  expect(await mode()).toBe('idle')
  await ui.press({ key: 'usage-toggle' })
  expect([await where(), saved.isUsageOpen]).toEqual([[true, false], false])
  await him.unmount()
  await ui.unmount()
})

test('folded he is in the strip, or beside the prompt if it is to be one line', async ($, on) => {
  const { saved, clock } = world(on)
  await $.session.start(START)
  await clock.advance(10)
  const him = await $.ui.mount(CELL)
  const ui = await $.ui.mount(BAND)
  const where = async () => [await him.find({ type: 'Client', key: 'buddy' }), await ui.find({ type: 'Client', key: 'strip' }), await ui.find({ type: 'Client', key: 'room' })].map(one => one !== undefined)
  expect(await where()).toEqual([false, true, false])
  await ui.press({ key: 'folded-small' })
  expect([await where(), saved.isFoldedSmall]).toEqual([[true, false, false], true])
  expect((await ui.findAll({ type: 'Text' })).map(({ text }) => text)).toContain('Today 750K · 7 days 1.8M')
  await ui.press({ key: 'folded-large' })
  expect([await where(), saved.isFoldedSmall]).toEqual([[false, true, false], false])
  // Wherever it is clicked, but on what has a page of its own, it opens his room.
  await ui.pointer({ type: 'down', x: 48, y: 1, button: 'left', in: 'strip' })
  expect([await where(), saved.isUsageOpen]).toEqual([[false, false, true], true])
  await ui.press({ key: 'usage-toggle' })
  expect(await where()).toEqual([false, true, false])
  await him.unmount()
  await ui.unmount()
})

test('nothing is counted before the desktop app joins, and once when it does', async ($, on) => {
  const { ran, clock } = world(on, { surfaces: [] })
  await $.session.start(START)
  await $.session.attach({ surface: 'vscode', clientId: 'v' })
  await clock.advance(10)
  expect(ran.length).toBe(0)
  await $.session.attach({ surface: 'desktop', clientId: 'd' })
  await $.session.attach({ surface: 'desktop', clientId: 'd2' })
  await clock.advance(10)
  expect(ran.length).toBe(1)
})

test('a failed count says so', async ($, on) => {
  const { clock } = world(on, { isFailing: true })
  await $.session.start(START)
  await clock.advance(10)
  const ui = await $.ui.mount(BAND)
  expect(await ui.find({ type: 'Text', text: /Could not count/ })).toBeDefined()
  await ui.unmount()
})
