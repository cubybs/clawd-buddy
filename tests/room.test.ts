import { describe, expect, mock, test } from 'claude-code/testing'

import { helpers, props } from '../hooks/acts'
import { asideOf, body, pictureOf } from '../hooks/figure'
import type { Look } from '../hooks/figure'
import { HOLIDAYS } from '../hooks/holidays'
import { RANKS, TROPHIES } from '../hooks/ranks'
import { BOSS_CLOSE, FEET, GIFT, HOME, LIST, MANTEL, REACH, ROOM_TALL, ROOM_WIDE, SPOTS, STATIONS, arenaOf, closeOf, isCloseTo, roomOf, standOf, wholeOf } from '../hooks/room-art'
import type { RoomLook } from '../hooks/room-art'
import { placesOf, courseOf, stripOf } from '../hooks/strip-art'
import { LANGUAGES } from '../hooks/words'
import { stepsAfter } from '../hooks/work'
import type { DayPart, Mode, Step, UsageData } from '../types'

const PARTS: readonly DayPart[] = ['morning', 'day', 'evening', 'night']
const LOOK: RoomLook = { part: 'day', rank: 'gold', year: 2026, best: 212, levels: [0, 1, 2, 3, 4], color: '#338CED', won: [], isWorking: false, hasFire: true, feast: '', isUltra: false }
const texts = (value: unknown): string[] => (typeof value === 'string' ? [value] : typeof value === 'function' ? [String((value as (...of: unknown[]) => unknown)(2, 'Jump'))] : Object.values(value as object).flatMap(texts))

describe('the room', () => {
  test('is drawn soundly at every hour, rank and holiday, and small enough', () => {
    const looks: RoomLook[] = [
      ...PARTS.flatMap(part => RANKS.map(([id]): RoomLook => ({ ...LOOK, part, rank: id, isWorking: part === 'day' }))),
      ...HOLIDAYS.map(({ id }): RoomLook => ({ ...LOOK, feast: id, hasFire: false })),
      { ...LOOK, isUltra: true, best: 99_999, won: TROPHIES.slice(0, MANTEL).map(({ id }) => id) },
      { ...LOOK, best: 0, levels: [], year: 2031 },
      { ...LOOK, isWorking: true, isManned: true, helpers: STATIONS.room, hasList: true },
    ]
    const drawings = new Set<string>()
    for (const look of looks) {
      const rects = roomOf(look)
      for (const [x, y, w, h, color] of rects) if (![x, y].every(Number.isFinite) || !(w > 0 && h > 0) || !/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(color)) throw new Error(`${JSON.stringify(look)}: ${[x, y, w, h, color]}`)
      const { source } = pictureOf(rects, wholeOf(840, 330), 840)
      if (source.length > 60_000) throw new Error(`${source.length} long`)
      drawings.add(source)
    }
    // The hour and the holiday are seen; ranks that follow each other may share a room.
    expect(drawings.size > looks.length / 2).toBe(true)
    expect(pictureOf(arenaOf(), wholeOf(300, 330), 300).source.length < 60_000).toBe(true)
  })

  test('has its things apart from each other, and out of his way', () => {
    const places = [...SPOTS.map(({ id, at }) => ({ id: id as string, at })), { id: 'gift', at: GIFT }, { id: 'list', at: LIST }]
    for (const { id, at: [x, y, w, h] } of places) {
      if (!(x >= 0 && y >= 0 && x + w <= ROOM_WIDE && y + h <= ROOM_TALL)) throw new Error(`${id} is not in it`)
      for (const { id: other, at: [ox, oy, ow, oh] } of places) if (id !== other && x < ox + ow && ox < x + w && y < oy + oh && oy < y + h) throw new Error(`${id} lies over ${other}`)
      // Where he stands by himself, a click is his.
      if (x < HOME + 12 && HOME - 12 < x + w && y + h > FEET - 17) throw new Error(`${id} lies over him`)
    }
  })

  test('is all there in any shape', () => {
    for (const wide of [300, 520, 740, 900, 1200]) for (const tall of [230, 260, 330]) {
      const [x, y, w, h] = wholeOf(wide, tall)
      expect(x <= 0 && y <= 0 && x + w >= ROOM_WIDE - 0.01 && y + h >= ROOM_TALL - 0.01).toBe(true)
      expect(Math.abs(w / h - wide / tall) < 0.001).toBe(true)
    }
  })

  test('cuts nothing he may have with him off a close-up, nor the thing itself', () => {
    const modes: Mode[] = ['idle', 'sleep', 'hello', 'poke', 'done', 'cheer', 'wait', 'think', 'edit', 'run', 'read', 'web', 'browse', 'test', 'plan', 'install', 'git', 'tool', 'search', 'juggle', 'error', 'sweep']
    const greetings = [...LANGUAGES, ...HOLIDAYS].flatMap(({ hello }) => hello ?? [])
    const reached = [0, 0]
    for (const hat of [undefined, { id: 'top', color: '#333333' }]) for (const flag of ['', 'us']) for (const mode of modes) for (let t = 0; t < 114; t += 7) {
      const look: Look = { hasBow: false, color: '#D97757', isSitting: false, flag, wear: { ...(hat ? { hat } : {}), extras: ['antlers', 'pumpkin'] } }
      const hello = greetings[t % greetings.length] ?? ''
      for (const [x, , w] of [...body(mode, t, look), ...props(mode, t, asideOf(look), hello), ...helpers(mode, 3, t)]) {
        reached[0] = Math.max(reached[0] ?? 0, 20 - x)
        reached[1] = Math.max(reached[1] ?? 0, x + w - 20)
      }
    }
    expect(reached).toEqual([...REACH])
    // The boss, who has nothing with him, as large as he is there.
    for (let t = 0; t < 114; t += 3) for (const [x, , w] of body('idle', t, { hasBow: false, color: '#D97757', isSitting: false, flag: '', wear: { extras: [] }, isUltra: true })) {
      if ((20 - x) * BOSS_CLOSE > REACH[0] || (x + w - 20) * BOSS_CLOSE > REACH[1]) throw new Error(`the boss: ${x}, ${w}`)
    }
    // As wide as his place beside a page may be, and as low as the window makes it.
    for (const { id, at: [left, , across] } of SPOTS) if (isCloseTo(id)) for (const wide of [134, 151, 202, 218, 260, 302, 480]) for (const tall of [202, 242, 282]) {
      const frame = closeOf(id, wide, tall)
      const [x, y, w, h] = frame
      const at = standOf(id, frame)
      const isAll = at - REACH[0] >= x - 0.01 && at + REACH[1] <= x + w + 0.01 && y + h >= FEET && y <= 48
      if (!isAll || (wide >= 151 && !(left >= x - 3.01 && left + across <= x + w + 3.01))) throw new Error(`${id} at ${wide} by ${tall}: ${at} in ${frame}`)
    }
  })

  test('has words in every language', () => {
    const count = texts(LANGUAGES[0]?.words.room).length
    for (const { id, words } of LANGUAGES) {
      const said = texts(words.room)
      expect(said.length).toBe(count)
      if (said.some(text => text.trim() === '' || /undefined|\$\{/.test(text))) throw new Error(id)
      // The names lie in the picture, next to each other.
      const { wardrobe, languages, desk, streak, names } = words.room
      for (const name of [wardrobe, languages, desk, streak, names, words.usage, words.play.pets, words.play.trophies, words.play.arcade]) if (name.length > 14) throw new Error(`${id}: ${name}`)
    }
  })
})

describe('the list on his desk', () => {
  const steps = (...of: [string, Step['state']][]): Step[] => of.map(([text, state]) => ({ text, state }))

  test('is read off whatever keeps it', () => {
    expect(stepsAfter([], 'TodoWrite', { todos: [{ content: 'Look', status: 'completed' }, { content: 'Build', status: 'in_progress', activeForm: 'Building' }, { content: 'Test', status: 'pending' }] }))
      .toEqual(steps(['Look', 'done'], ['Build', 'now'], ['Test', 'todo']))
    const one = stepsAfter([], 'TaskCreate', { subject: 'Look', description: 'At all of it' })
    const two = stepsAfter(one ?? [], 'TaskCreate', { subject: 'Build', description: '' })
    expect(two).toEqual(steps(['Look', 'todo'], ['Build', 'todo']))
    expect(stepsAfter(two ?? [], 'TaskUpdate', { taskId: '2', status: 'in_progress', subject: 'Build it' })).toEqual(steps(['Look', 'todo'], ['Build it', 'now']))
    expect(stepsAfter(two ?? [], 'TaskUpdate', { taskId: '1', status: 'deleted' })?.[0]?.state).toBe('gone')
    expect(stepsAfter(two ?? [], 'TaskUpdate', { taskId: '9', status: 'completed' })).toBe(undefined)
  })

  test('goes on step by step, and is checked off at the end', () => {
    const plan = 'mcp__ccd_turn__update_plan'
    const was = stepsAfter([], plan, { intro: 'Now', items: [{ content: 'A', status: 'in_progress' }, { content: 'B', status: 'pending' }, { content: 'C', status: 'pending' }] }) ?? []
    expect(stepsAfter(was, plan, { advance: true })).toEqual(steps(['A', 'done'], ['B', 'now'], ['C', 'todo']))
    expect(stepsAfter(was, plan, { done: [1, 2], start: 3 })).toEqual(steps(['A', 'done'], ['B', 'done'], ['C', 'now']))
    expect(stepsAfter(was, 'mcp__ccd_turn__wrap_up', { recap: '' })).toEqual(steps(['A', 'done'], ['B', 'done'], ['C', 'done']))
    for (const [tool, input] of [['Bash', { command: 'ls' }], [plan, {}], ['TaskCreate', {}], [plan, null]] as const) expect(stepsAfter(was, tool, input)).toBe(undefined)
    expect(stepsAfter(was, 'TodoWrite', { todos: 'none' })).toEqual([])
  })
})

describe('the strip he lives in while the room is folded', () => {
  const pet = { kind: 'cat', color: '#8A8FB0', name: 'Mia' }
  const flame = { days: 3, isLit: true, said: '' }
  const feast = { id: 'christmas', isGift: true, said: '' } as const

  test('has all in it apart from each other', () => {
    for (let wide = 90; wide < 260; wide += 7) {
      const at = placesOf(wide, { pet, flame, feast })
      const all = ([[at.flame, 13], [at.him - 14, 28], [at.pet, 13], [at.feast, 14]] as const).filter((one): one is readonly [number, 13 | 28 | 14] => one[0] !== undefined)
      expect(all.length).toBe(4)
      all.forEach(([x, w], i) => {
        if (x < 0 || x + w > wide || x < (all[i - 1]?.[0] ?? -99) + (all[i - 1]?.[1] ?? 0)) throw new Error(`${wide}: ${JSON.stringify(at)}`)
      })
    }
    // A present is not left out as long as there is room for him and it.
    expect(placesOf(60, { pet, flame, feast }).feast).toBeDefined()
  })

  test('has a flag for each step, and him before the one that is on', () => {
    for (const wide of [67, 90, 148, 240]) for (const many of [1, 2, 4, 9, 30]) for (let on = 0; on <= many; on++) {
      const steps = Array.from({ length: many }, (_, i): Step => ({ text: String(i), state: i < on ? 'done' : i === on ? 'now' : 'todo' }))
      const { flags, him } = courseOf(wide, steps, true)
      const now = on < many ? flags.find(({ state }) => state === 'now') : flags.at(-1)
      if (now === undefined || now.x - him !== 14 || him < 28 || flags.some(({ x }, i) => x > wide - 11 || x - (flags[i - 1]?.x ?? -99) < 14)) throw new Error(`${on} of ${many} in ${wide}: ${JSON.stringify({ flags, him })}`)
    }
  })

  test('is made of whole boxes, by every light and rank', () => {
    for (const part of PARTS) for (const [rank] of RANKS) for (const { id } of HOLIDAYS) {
      for (const [x, y, w, h, color] of stripOf({ part, rank, feast: id, wide: 148, flags: [{ x: 40, state: 'done' }], isLit: true, flameAt: 10 })) if (![x, y].every(Number.isFinite) || !(w > 0 && h > 0) || !/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(color)) throw new Error(`${part} ${rank} ${id}: ${[x, y, w, h, color]}`)
    }
  })
})

const DATA: UsageData = {
  today: '2026-12-24', time: '10:00',
  days: { '2026-12-24': { messages: 20, hours: Array.from({ length: 24 }, (_, hour) => (hour === 9 ? 20 : 0)), tokens: { 'claude-opus-5-6': [0, 0, 0, 1_000_000] }, sessions: [0] } },
}
const START = { cwd: '/', surface: null, isInteractive: false } as const
const band = (columns: number) => ({
  plugin: 'clawd-buddy', component: 'AbovePrompt', surface: 'desktop', viewport: { columns, rows: 40 },
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 30, bodyColumns: columns, scroll: { offset: 0, bodyRows: 30 }, view: {} },
}) as const
const world = (on: Parameters<typeof mock.clock>[0], stored: Record<string, unknown> = {}, data = DATA) => {
  const saved: Record<string, unknown> = { isUsageOpen: true, ...stored }
  const toasts: string[] = []
  const clock = mock.clock(on)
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
  on('session.info', () => ({ value: { platform: 'macos' } }) as never)
  on('audio.play', () => new Promise<never>(() => undefined))
  on('tool.check', () => ({ decision: 'allow' }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('process.run', () => ({ value: { exitCode: 0, stdout: JSON.stringify(data), stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }))
  return { saved, toasts, clock }
}
type Node = { type: string; props: { key?: string; position?: string; overflow?: string }; children: Node[] }
const has = (node: Node, type: string): boolean => node.type === type || (node.children ?? []).some(child => typeof child === 'object' && has(child, type))

for (const columns of [44, 76, 100]) test(`nothing lies over what can be clicked, at ${columns} columns`, async ($, on) => {
  const { clock } = world(on)
  await $.session.start(START)
  await clock.advance(3000)
  const ui = await $.ui.mount(band(columns))
  const check = async (what: string) => {
    const walk = (node: Node) => {
      const children = (node.children ?? []).filter(child => typeof child === 'object')
      const floating = children.filter(({ props }) => props.position !== undefined)
      if (floating.length > 0) {
        // What floats stays within its picture, and only there; he lives under all the buttons.
        if (node.props.overflow !== 'hidden' || floating.length !== children.length) throw new Error(`${what}: something floats out of its picture`)
        const lives = floating.findLastIndex(child => has(child, 'Client'))
        const first = floating.findIndex(child => has(child, 'Button'))
        if (first >= 0 && lives > first) throw new Error(`${what}: he lies over a button`)
      }
      children.forEach(walk)
    }
    walk((await ui.findAll({ type: 'Box' }))[0] as unknown as Node)
  }
  for (const isUltra of [false, true]) {
    if (isUltra) {
      await ui.press({ key: 'spot-ultra' })
      await check('ultra')
      if (await ui.find({ type: 'Button', key: 'room-back' })) await ui.press({ key: 'room-back' })
    }
    await check('the room')
    for (const { id } of SPOTS) {
      if (id === 'ultra') continue
      await ui.press({ key: `spot-${id}` })
      await check(id)
      await ui.press({ key: 'room-back' })
    }
  }
  await ui.press({ key: 'ultra' })
  await clock.advance(2000)
  await ui.unmount()
})

test('he walks to what is opened, and back, or where the floor is clicked', async ($, on) => {
  const { clock } = world(on, {}, { ...DATA, today: '2026-11-11' })
  await $.session.start(START)
  await clock.advance(3000)
  const ui = await $.ui.mount(band(100))
  // His eyes are the only pure dark ones in the middle of the floor.
  const props = async () => (await ui.find({ type: 'Client', key: 'room' }))?.props.props as { at: string; from: number; to: number; frame: readonly number[] }
  const left = async () => Math.min(...(await ui.findAll({ type: 'Box', in: 'room' })).filter(({ props: box }) => box.backgroundColor === '#D97757').map(({ props: box }) => Number(box.left)))
  const home = await left()
  await ui.pointer({ type: 'down', x: 60, y: 13, button: 'left', in: 'room' })
  await ui.advance(3000)
  expect(await left() > home + 5).toBe(true)

  await ui.press({ key: 'spot-wardrobe' })
  const near = await props()
  expect([near.at, near.from]).toEqual(['wardrobe', HOME])
  expect(near.to > (near.frame[0] ?? 0) && near.to < (near.frame[0] ?? 0) + (near.frame[2] ?? 0)).toBe(true)
  await ui.press({ key: 'room-back' })
  expect([(await props()).at, (await props()).from < HOME, (await props()).to]).toEqual(['', true, HOME])
  await ui.advance(3000)
  expect(Math.abs(await left() - home) < 1.5).toBe(true)
  await ui.unmount()
})

test('the hour changes the light, without anybody asking', async ($, on) => {
  const { clock } = world(on, {}, { ...DATA, today: '2026-11-11', time: '20:30' })
  await $.session.start(START)
  await clock.advance(3000)
  const ui = await $.ui.mount(band(100))
  const isNight = async () => ((await ui.find({ type: 'Client', key: 'room' }))?.props.props as { isDozing: boolean }).isDozing
  const picture = async () => String((await ui.findAll({ type: 'Svg' })).find(({ props }) => props.alt === "Clawd's room")?.props.source)
  const evening = await picture()
  expect(await isNight()).toBe(false)
  await clock.advance(31 * 60_000)
  expect(await isNight()).toBe(true)
  expect(await picture() === evening).toBe(false)
  await ui.unmount()
})

test('one arrow at the right end opens the room and folds it, on every page', async ($, on) => {
  const { clock } = world(on)
  await $.session.start(START)
  await clock.advance(10_000)
  for (const columns of [100, 48]) {
    const ui = await $.ui.mount(band(columns))
    type Node = { type: string; key?: string; children?: unknown; props?: { key?: string; children?: unknown } }
    const within = (node: Node | undefined) => node?.children ?? node?.props?.children
    // The buttons of the first line, from left to right.
    const line = async () => {
      const keys: string[] = []
      const go = (node: unknown): void => {
        if (Array.isArray(node)) return node.forEach(go)
        if (node === null || typeof node !== 'object') return
        const { type, key, props } = node as Node
        if (type === 'Button') keys.push(String(key ?? props?.key))
        else go(within(node as Node))
      }
      const [root] = await ui.findAll({ type: 'Box' })
      const first = within(root as Node | undefined)
      go(Array.isArray(first) ? first[0] : first)
      return keys
    }
    expect((await line()).at(-1)).toBe('usage-toggle')
    for (const { id } of SPOTS.filter(({ id }) => id !== 'ultra')) {
      await ui.press({ key: `spot-${id}` })
      const keys = await line()
      expect([id, keys[0], keys.at(-1), keys.filter(key => key === 'usage-toggle').length]).toEqual([id, 'room-back', 'usage-toggle', 1])
      await ui.press({ key: 'room-back' })
    }
    await ui.press({ key: 'usage-toggle' })
    expect(await ui.find({ type: 'Client', key: 'strip' })).toBeDefined()
    // As one line, too.
    await ui.press({ key: 'folded-small' })
    const all = (await ui.findAll({ type: 'Button' })).map(({ key }) => key)
    expect(all).toEqual(['room-title', 'folded-large', 'usage-toggle'])
    await ui.press({ key: 'folded-large' })
    await ui.press({ key: 'usage-toggle' })
    await ui.unmount()
  }
})

test('he sits down to work with his helpers, and shows how far he is', async ($, on) => {
  const { clock, saved } = world(on)
  on('turn.complete', () => ({ text: '' }))
  on('session.state', (_, e) => ({ status: e.status }))
  await $.session.start(START)
  await clock.advance(10_000)
  const ui = await $.ui.mount(band(100))
  type Props = { isManned: boolean; stations: number[]; to: number }
  const room = async () => (await ui.find({ type: 'Client', key: 'room' }))?.props.props as Props
  const says = async () => (await ui.findAll({ type: 'Text' })).map(({ text }) => text)
  const list = (at: number) => $.tool.check({ tool: 'TodoWrite', tool_use_id: `l${at}`, input: { todos: ['Find it', 'Mend it', 'Test it'].map((content, i) => ({ content, status: i < at ? 'completed' : i === at ? 'in_progress' : 'pending', activeForm: '' })) } } as never)
  expect(await room()).toMatchObject({ isManned: false, stations: [], to: HOME })
  await $.turn.start({ text: 'hi', turnId: 't' })
  await list(1)
  await $.turn.start({ text: '', turnId: 'a', agentId: 'a1' })
  await $.turn.start({ text: '', turnId: 'b', agentId: 'b1' })
  await $.tool.check({ tool: 'Read', input: { file_path: '/a' }, tool_use_id: 'r', agentId: 'b1' } as never)
  expect(await room()).toMatchObject({ isManned: true, stations: STATIONS.room.slice(0, 2) })
  // The list at the wall, how much of it is done, and what the two are at.
  for (const text of ['Find it', 'Mend it', 'Test it', '1 / 3', 'Thinking', 'Reading']) expect(await says()).toContain(text)
  await ui.press({ key: 'spot-list' })
  expect((await ui.find({ type: 'Client', key: 'room' }))?.props.props).toMatchObject({ at: 'desk', isManned: true })
  // A click on him does not take him away from it.
  await ui.advance(4000)
  await ui.press({ key: 'room-back' })
  await ui.advance(4000)
  await ui.pointer({ type: 'down', x: 44, y: 7, button: 'left', in: 'room' })
  expect(await room()).toMatchObject({ mode: 'poke', isManned: true })

  // Folded, he runs along a flag for each step.
  await ui.press({ key: 'usage-toggle' })
  type Strip = { course: { flags: { state: string }[]; him: number } | null; hasCup: boolean }
  const strip = async () => (await ui.find({ type: 'Client', key: 'strip' }))?.props.props as Strip
  const before = (await strip()).course?.him ?? 0
  expect([(await strip()).course?.flags.map(({ state }) => state), await says()]).toEqual([['done', 'now', 'todo'], ['Mend it', 'Step 2 of 3 · 2 helpers at work']])
  await list(2)
  expect([((await strip()).course?.him ?? 0) > before, (await says())[0]]).toEqual([true, 'Test it'])
  // Asked for something, that is what counts.
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  expect(await says()).toEqual(['Your turn', 'Test it'])
  await $.session.state({ status: 'busy' })
  await clock.advance(120_000)
  await list(3)
  await $.turn.complete({ turnId: 't', reason: 'answer', text: '' } as never)
  await $.session.state({ status: 'idle' })
  // Done, he holds up a cup until he is clicked, and the room stays folded.
  await clock.advance(70_000)
  expect([(await strip()).hasCup, await says()]).toEqual([true, ['Done!', '3 steps in 2 minutes']])
  await ui.advance(5000)
  const him = (await strip()).course?.him ?? 0
  await ui.pointer({ type: 'down', x: Math.round((him * 90) / 36 / 8.4), y: 3, button: 'left', in: 'strip' })
  expect([await strip(), (await says())[0]]).toMatchObject([{ hasCup: false, course: null }, 'Today 1M'])
  // The next question takes down a list that is through.
  await ui.press({ key: 'usage-toggle' })
  expect(await says()).toContain('Find it')
  await $.turn.start({ text: 'more', turnId: 'u' })
  expect([(await says()).includes('Find it'), saved.isUsageOpen]).toEqual([false, true])
  await ui.unmount()
})

test('his desk shows the steps as Claude takes them', async ($, on) => {
  const { clock } = world(on)
  await $.session.start(START)
  await clock.advance(10_000)
  const ui = await $.ui.mount(band(100))
  const says = async () => (await ui.findAll({ type: 'Text' })).map(({ text }) => text)
  await ui.press({ key: 'spot-desk' })
  expect(await says()).toContain('Ready')
  expect((await says()).some(text => text.includes(' / '))).toBe(false)
  const todos = Array.from({ length: 12 }, (_, i) => ({ content: `Step ${i + 1}`, status: i < 8 ? 'completed' : i === 8 ? 'in_progress' : 'pending', activeForm: '' }))
  await $.tool.check({ tool: 'TodoWrite', input: { todos }, tool_use_id: 'a' } as never)
  // Of so many, those around the one that is on.
  for (const text of ['8 / 12', 'Step 8', 'Step 9', 'Step 12']) expect(await says()).toContain(text)
  expect((await says()).includes('Step 1')).toBe(false)
  // A subagent has a list of its own.
  await $.tool.check({ tool: 'TodoWrite', input: { todos: [] }, tool_use_id: 'b', agentId: 'x' } as never)
  expect(await says()).toContain('8 / 12')
  await ui.unmount()
})

test('the names can be put away, for good, and what they name is still there', async ($, on) => {
  const { saved, clock } = world(on)
  await $.session.start(START)
  await clock.advance(3000)
  const ui = await $.ui.mount(band(100))
  const plate = async () => (await ui.findAll({ type: 'Text' })).find(({ text }) => text === 'Wardrobe')?.props.color
  expect(await plate()).toBe('#F5F4EE')
  await ui.press({ key: 'names' })
  expect([await plate(), saved.hasNames]).toEqual(['#F5F4EE00', false])
  await $.session.start(START)
  expect(await plate()).toBe('#F5F4EE00')
  await ui.press({ key: 'spot-wardrobe' })
  expect(await ui.find({ type: 'Button', key: 'look-wizard' }) !== undefined).toBe(true)
  await ui.unmount()
})

test('on Christmas Eve his present is under the tree in his room', async ($, on) => {
  const { toasts, clock } = world(on)
  await $.session.start(START)
  await clock.advance(3000)
  const ui = await $.ui.mount(band(100))
  await ui.press({ key: 'spot-gift' })
  expect(toasts.at(-1)).toBe('In the present: Antlers')
  expect(await ui.find({ type: 'Button', key: 'spot-gift' })).toBe(undefined)
  await ui.unmount()
})
