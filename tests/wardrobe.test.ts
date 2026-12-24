import { describe, expect, mock, test } from 'claude-code/testing'

import { body, pictureOf } from '../hooks/figure'
import type { Look } from '../hooks/figure'
import { LOOKS, isWorn } from '../hooks/looks'
import { EXTRAS, HATS, OUTFITS, PIECES, SHOES } from '../hooks/wardrobe'
import type { Mode, Slot } from '../types'

const MODES: readonly Mode[] = ['idle', 'sleep', 'think', 'edit', 'run', 'read', 'tool', 'hello', 'ponder', 'juggle', 'wait', 'done', 'error', 'poke', 'sweep', 'cheer']
const SKIN = '#D97757'
const bare: Look = { hasBow: false, color: SKIN, isSitting: false, flag: '', wear: { extras: [] } }
const wearing = (slot: Slot, id: string, color = '#123456'): Look => ({ ...bare, wear: { extras: [], [slot]: { id, color } } })

describe('every piece', () => {
  test('stays in the picture in every pose, standing and sitting', () => {
    const looks = [
      ...(['hat', 'outfit', 'shoes'] as const).flatMap(slot => PIECES[slot].map(({ id }) => wearing(slot, id))),
      ...EXTRAS.map((id): Look => ({ ...bare, wear: { extras: [id] } })),
      { ...wearing('hat', 'top'), hasBow: true },
    ]
    for (const look of looks) for (const mode of MODES) for (const isSitting of [false, true]) for (let t = 0; t < 120; t += 7) {
      for (const [x, y, w, h, color] of body(mode, t, { ...look, isSitting })) {
        if (!(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 48 && y + h <= 28)) throw new Error(`${JSON.stringify(look.wear)} ${mode} ${t}: ${[x, y, w, h]}`)
        if (!/^#[0-9A-Fa-f]{6}$/.test(color)) throw new Error(color)
      }
    }
  })

  test('shows, in the color it is given, and has a name of its own', () => {
    for (const slot of ['hat', 'outfit', 'shoes'] as const) {
      expect(new Set(PIECES[slot].map(({ id }) => id)).size).toBe(PIECES[slot].length)
      for (const { id } of PIECES[slot]) for (const isSitting of [false, true]) {
        expect(body('tool', 0, { ...wearing(slot, id), isSitting }).some(rect => rect[4] === '#123456')).toBe(true)
      }
    }
    expect([HATS.length, OUTFITS.length, SHOES.length]).toEqual([9, 9, 9])
  })

  test('leaves him as he was when it is off, or no longer known', () => {
    const plain = body('hello', 3, bare)
    expect(body('hello', 3, wearing('hat', 'gone'))).toEqual(plain)
    expect(plain.filter(([, , , , color]) => color !== SKIN && color !== '#141413')).toEqual([])
  })

  test('belongs to a look only if there is one', () => {
    for (const { id, wear } of LOOKS) {
      for (const slot of ['hat', 'outfit', 'shoes'] as const) if (wear[slot] !== '' && !PIECES[slot].some(piece => piece.id === wear[slot])) throw new Error(`${id}: ${wear[slot]}`)
      expect(wear.extras.every(extra => (EXTRAS as readonly string[]).includes(extra))).toBe(true)
      expect(LOOKS.filter(look => isWorn(wear, look.wear)).map(look => look.id)).toEqual([id])
    }
  })

  test('is small as a picture', () => {
    const picture = pictureOf(body('tool', 0, wearing('outfit', 'sweater')), [8, 12, 24, 17.45], 44)
    expect(picture.source.length < 1_200).toBe(true)
    expect([picture.width, picture.height]).toEqual([44, 32])
  })
})

const BAND = {
  plugin: 'clawd-buddy',
  component: 'AbovePrompt',
  surface: 'desktop',
  viewport: { columns: 100, rows: 40 },
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 30, bodyColumns: 100, scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const
const START = { cwd: '/', surface: null, isInteractive: false } as const

test('he is dressed from his wardrobe, and stays so in the next session', async ($, on) => {
  mock.clock(on)
  const saved: Record<string, unknown> = { isUsageOpen: true }
  on('store.get', (_, e) => ({ value: saved[e.key] }) as never)
  on('store.set', (_, e) => {
    saved[e.key] = e.value
    return { value: undefined } as never
  })
  const toasts: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(e.text)
    return { value: undefined } as never
  })
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.surfaces', () => ({ value: [] }))
  await $.session.start(START)
  const ui = await $.ui.mount(BAND)
  const look = async () => ((await ui.find({ type: 'Client', key: 'room' }))?.props as { props: Look }).props

  // Before anything is counted too.
  await ui.press({ key: 'spot-wardrobe' })
  await ui.press({ key: 'closet-mascot' })
  expect((await look()).wear).toEqual({ extras: [] })
  await ui.press({ key: 'hat-wizard' })
  await ui.press({ key: 'outfit-suit' })
  await ui.press({ key: 'shoes-boots' })
  expect((await look()).wear).toEqual({
    hat: { id: 'wizard', color: '#7A6BD1' }, outfit: { id: 'suit', color: '#5B5F73' }, shoes: { id: 'boots', color: '#9C7A54' }, extras: [],
  })
  // One hat at a time; a second click takes a thing off.
  await ui.press({ key: 'hat-crown' })
  await ui.press({ key: 'outfit-suit' })
  await ui.press({ key: 'shoes-none' })
  expect(saved.wear).toEqual({ hat: 'crown', outfit: '', shoes: '', extras: [] })

  await ui.press({ key: 'extra-mustache' })
  await ui.press({ key: 'extra-glasses' })
  await ui.press({ key: 'extra-shades' })
  expect((await look()).wear.extras).toEqual(['mustache', 'shades'])
  await ui.press({ key: 'extra-bow' })
  expect([(await look()).hasBow, saved.hasBow]).toEqual([true, true])
  await $.command.run({ command: 'bow', args: '' } as never)
  expect((await look()).hasBow).toBe(false)

  // What he wears has a color of its own, which the next hat does not take over.
  await ui.press({ key: 'closet-colors' })
  await ui.press({ key: 'paint-hat:crown' })
  await ui.press({ key: 'swatch-#338CED' })
  expect((await look()).wear.hat).toEqual({ id: 'crown', color: '#338CED' })
  await ui.press({ key: 'closet-mascot' })
  await ui.press({ key: 'hat-cap' })
  expect((await look()).wear.hat).toEqual({ id: 'cap', color: '#4F7CAB' })
  await ui.press({ key: 'hat-crown' })

  await $.session.start(START)
  expect((await look()).wear).toEqual({ hat: { id: 'crown', color: '#338CED' }, extras: ['mustache', 'shades'] })
  await ui.press({ key: 'extra-none' })
  expect((await look()).wear.extras).toEqual([])

  // All of it at once; what is locked is not given by half.
  await ui.press({ key: 'closet-looks' })
  await ui.press({ key: 'look-sailor' })
  expect(saved.wear).toEqual({ hat: 'cap', outfit: 'sailor', shoes: 'sneakers', extras: [] })
  await ui.press({ key: 'look-space' })
  expect([saved.wear, toasts.at(-1)]).toEqual([{ hat: 'cap', outfit: 'sailor', shoes: 'sneakers', extras: [] }, 'Still locked: Space helmet (10 billion tokens), Space suit (100 active days)'])
  await ui.press({ key: 'look-sailor' })
  expect(saved.wear).toEqual({ hat: '', outfit: '', shoes: '', extras: [] })
  await ui.unmount()
})
