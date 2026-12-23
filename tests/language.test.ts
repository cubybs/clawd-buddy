import { describe, expect, mock, test } from 'claude-code/testing'

import { body } from '../hooks/figure'
import type { Look } from '../hooks/figure'
import { FLAGS, bubble, canSay, waving } from '../hooks/flags'
import { calendar, dayName, percent, short, whole } from '../hooks/usage'
import { LANGUAGES, languageOf } from '../hooks/words'
import type { Mode } from '../types'

const inside = (rects: readonly (readonly [number, number, number, number, string])[], w: number, h: number, what: string) => {
  for (const [x, y, wide, tall, color] of rects) {
    if (!(x >= 0 && y >= 0 && wide > 0 && tall > 0 && x + wide <= w && y + tall <= h)) throw new Error(`${what}: ${[x, y, wide, tall]}`)
    if (!/^#[0-9A-F]{6}$/i.test(color)) throw new Error(`${what}: ${color}`)
  }
}

describe('every language', () => {
  test('has all its words, a greeting he can say, and flags', () => {
    expect(new Set(LANGUAGES.map(({ id }) => id)).size).toBe(LANGUAGES.length)
    const empty = (value: unknown): boolean =>
      typeof value === 'string' ? value === '' : typeof value === 'object' && value !== null && Object.values(value).some(empty)
    for (const { id, hello, flags, words } of LANGUAGES) {
      if (empty(words) || words.months.length !== 12) throw new Error(`${id} lacks words`)
      if (!canSay(hello)) throw new Error(`${id}: no letters for ${hello}`)
      inside(bubble(hello, '#FFFFFF', '#000000'), 48, 11, id)
      if (flags.length === 0 || flags.some(flag => !(flag in FLAGS))) throw new Error(`${id} lacks a flag`)
    }
    expect(languageOf('gone').id).toBe('en')
  })

  test('writes numbers and dates its own way', () => {
    const say = (id: string) => {
      const { words } = languageOf(id)
      return [short(15_289_269_091, words), short(323_000_000, words), whole(12_253, words), percent(74, words), dayName('2026-12-04', words), words.hour(22)]
        .map(text => text.replace(/[\u00A0\u202F]/g, ' '))
    }
    expect(say('en')).toEqual(['15.3B', '323M', '12,253', '74%', 'Dec 4', '10 PM'])
    expect(say('de')).toEqual(['15,3 Mrd.', '323 Mio.', '12.253', '74 %', '4. Dez.', '22 Uhr'])
    expect(say('es')).toEqual(['15,3 mil M', '323 M', '12.253', '74 %', '4 dic', '22:00'])
    expect(say('fr')).toEqual(['15,3 Md', '323 M', '12 253', '74 %', '4 déc.', '22 h'])
    expect(say('tr')).toEqual(['15,3 Mr', '323 Mn', '12.253', '%74', '4 Ara', '22.00'])
    const months = calendar({ today: '2026-12-23', time: '', days: {} }, 50, '#338CED', true, languageOf('de').words).source
    for (const text of ['März', 'Juni', 'Weniger', 'Mehr']) expect(months).toContain(`>${text}<`)
  })
})

test('every flag fits in his hand, in every pose', () => {
  const look: Look = { hasBow: false, color: '#D97757', isSitting: false, flag: '', wear: { extras: [] } }
  const modes: readonly Mode[] = ['idle', 'sleep', 'hello', 'poke']
  for (const [id, flag] of Object.entries(FLAGS)) {
    inside(flag.rects, flag.w, flag.h, id)
    for (let t = 0; t < 16; t++) inside(waving(flag, t), flag.w, flag.h + 1, id)
    for (const mode of modes) for (const isSitting of [false, true]) for (let t = 0; t < 120; t++) {
      inside(body(mode, t, { ...look, flag: id, isSitting }), 48, 28, `${id} ${mode}`)
    }
    // At work his hands are full.
    expect(body('edit', 3, { ...look, flag: id })).toEqual(body('edit', 3, look))
  }
})

const START = { cwd: '/', surface: null, isInteractive: false } as const

test('a language is picked: the panel speaks it, and he greets with its flag', async ($, on) => {
  const clock = mock.clock(on)
  const saved: Record<string, unknown> = { isUsageOpen: true }
  const commands: Record<string, string> = {}
  on('store.get', (_, e) => ({ value: saved[e.key] }) as never)
  on('store.set', (_, e) => {
    saved[e.key] = e.value
    return { value: undefined } as never
  })
  on('command.register', (_, e) => {
    commands[e.name] = e.description
    return { value: { command: e.name } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.surfaces', () => ({ value: [] }))
  await $.session.start(START)
  await clock.advance(3_000)
  const ui = await $.ui.mount({
    plugin: 'clawd-buddy', component: 'AbovePrompt', surface: 'desktop', viewport: { columns: 100, rows: 40 },
    props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 30, bodyColumns: 100, scroll: { offset: 0, bodyRows: 30 }, view: {} },
  })
  const him = await $.ui.mount({
    plugin: 'clawd-buddy', component: 'BesidePrompt', surface: 'desktop',
    props: { maxColumns: 0, floatRows: 20, floatColumns: 80, isWorking: false, view: {} },
  })
  const now = async () => {
    const { mode, words, hello, flag } = ((await him.find({ type: 'Client' }))?.props as { props: { mode: Mode; words: string; hello: string; flag: string } }).props
    return [mode, words, hello, flag]
  }
  const texts = async () => (await ui.findAll({ type: 'Text' })).map(found => found.text)

  // English, and no flag, until one is asked for.
  expect(await now()).toEqual(['idle', 'Ready', 'HI!', ''])
  await ui.press({ key: 'settings' })
  await ui.press({ key: 'page-language' })
  await ui.press({ key: 'language-de' })
  expect(await now()).toEqual(['hello', 'Hallo!', 'HALLO!', 'de'])
  for (const text of ['Verbrauch', 'Übersicht', 'Maskottchen', 'Farben', 'Sprache', 'Flagge', 'Deutschland']) expect(await texts()).toContain(text)
  expect(saved.tongue).toEqual({ language: 'de', flag: 'de' })
  expect(commands).toEqual({ bow: 'Dem Maskottchen die Schleife an- oder ausziehen', 'buddy-usage': 'Das Verbrauchsfenster des Maskottchens auf- oder einklappen' })

  // Another flag of the same language while he still waves; then he is as he was.
  await clock.advance(2_000)
  await ui.press({ key: 'flag-at' })
  await clock.advance(2_000)
  expect(await now()).toEqual(['hello', 'Hallo!', 'HALLO!', 'at'])
  await clock.advance(1_000)
  expect(await now()).toEqual(['idle', 'Bereit', 'HALLO!', 'at'])

  await ui.press({ key: 'page-mascot' })
  await ui.press({ key: 'hat-beanie' })
  expect(await texts()).toContain('Mütze')
  expect((await $.command.run({ command: 'bow', args: '' } as never) as { text?: string }).text).toBe('Schleife an.')

  await $.session.start(START)
  await clock.advance(3_000)
  expect(await now()).toEqual(['idle', 'Bereit', 'HALLO!', 'at'])

  // Put away, without a greeting.
  await ui.press({ key: 'page-language' })
  await ui.press({ key: 'flag-none' })
  expect(await now()).toEqual(['idle', 'Bereit', 'HALLO!', ''])
  expect(saved.tongue).toEqual({ language: 'de', flag: '' })
  await him.unmount()
  await ui.unmount()
})
