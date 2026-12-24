import { describe, expect, mock, test } from 'claude-code/testing'

import { body, pictureOf } from '../hooks/figure'
import type { Look } from '../hooks/figure'
import { GROUND, HURDLES, RUNNER, begin, fieldOf, jump, lineOf, newDuel, newRain, newRun, place, runScore, steer, stepDuel, stepRain, stepRun } from '../hooks/games'
import type { Duel, Rain, Run } from '../hooks/games'
import { PETS, PET_TALL, PET_WIDE, petAt } from '../hooks/pets'
import { RANKS, TROPHIES, earn, factsOf, standing } from '../hooks/ranks'
import { BADGE, CUP, ICONS, badge, faded, lockOn, sprite } from '../hooks/sprites'
import { PIECES } from '../hooks/wardrobe'
import { LANGUAGES } from '../hooks/words'
import type { Awards, UsageData } from '../types'

const inside = (rects: readonly (readonly [number, number, number, number, string])[], [x, y, w, h]: readonly [number, number, number, number], what: string) => {
  expect(rects.length > 0).toBe(true)
  for (const [left, top, wide, tall, color] of rects) {
    if (!(left >= x && top >= y && wide > 0 && tall > 0 && left + wide <= x + w && top + tall <= y + h)) throw new Error(`${what}: ${[left, top, wide, tall]}`)
    if (!/^#[0-9A-F]{6}([0-9A-F]{2})?$/i.test(color)) throw new Error(`${what}: ${color}`)
  }
}

describe('the drawings', () => {
  test('of the pets stay in their place, in every mood', () => {
    expect(new Set(PETS.map(({ id }) => id)).size).toBe(8)
    for (const { id, color, isFloating } of PETS) for (const mood of ['awake', 'asleep', 'glad', 'running'] as const) for (let t = 0; t < 70; t++) {
      // Up to two pixels higher as it hops.
      inside(petAt(id, color, mood, t), [0, -2, PET_WIDE, PET_TALL + 2], `${id} ${mood}`)
      if (mood !== 'glad' && !petAt(id, color, mood, t).some(([, y, , h]) => y + h >= PET_TALL - (isFloating ? 3 : 1))) throw new Error(`${id} ${mood} hangs in the air`)
      expect(petAt(id, '#123456', mood, t).some(rect => rect[4] === '#123456')).toBe(true)
    }
    expect(petAt('gone', '#123456', 'awake', 0)).toEqual([])
  })

  test('of the trophies and ranks are whole', () => {
    for (const [id, rows] of Object.entries(ICONS)) {
      expect(rows.map(row => row.length)).toEqual(Array(11).fill(11))
      inside(sprite(rows), [0, 0, 11, 11], id)
      if (sprite(rows).some(rect => rect[4] === '#808080')) throw new Error(`${id} has an unknown color`)
      expect(faded(sprite(rows)).length).toBe(sprite(rows).length)
    }
    for (const [rank] of RANKS) inside(badge(rank), BADGE, rank)
    inside(CUP, [0, 0, 48, 28], 'cup')
    // A locked one is faint, under a padlock.
    expect(pictureOf(sprite(ICONS.first), [0, 0, 11, 11], 33, lockOn([0, 0, 11, 11])).source).toContain('opacity=".35"')
  })
})

test('each prize has a trophy, and each trophy its picture and words', () => {
  const ids = TROPHIES.map(({ id }) => id)
  expect([ids.length, new Set(ids).size]).toEqual([20, 20])
  const locks = [...Object.values(PIECES).flat(), ...PETS].flatMap(({ lock }) => lock ?? [])
  expect([locks.length, new Set(locks).size, locks.every(lock => ids.includes(lock))]).toEqual([7, 7, true])
  for (const { id, words: { play } } of LANGUAGES) {
    for (const trophy of ids) if (!ICONS[trophy] || play.awards[trophy].length !== 2) throw new Error(`${id} ${trophy}`)
    if (new Set(Object.values(play.ranks)).size !== RANKS.length) throw new Error(`${id} has a rank twice`)
  }
})

describe('the rank', () => {
  test('goes by all tokens', () => {
    expect([0, 9_999_999, 10e6, 15.3e9, 4e12].map(tokens => standing(tokens).rank)).toEqual(['rookie', 'rookie', 'bronze', 'diamond', 'legend'])
    expect(standing(17.5e9)).toEqual({ rank: 'diamond', at: 6, next: ['master', 25e9], share: 0.5 })
    expect(standing(4e12).share).toBe(1)
  })
})

const hours = (at: Record<number, number>) => Array.from({ length: 24 }, (_, hour) => at[hour] ?? 0)
const day = (messages: number, tokens: number, at = 12) => ({ messages, hours: hours({ [at]: messages }), tokens: { 'claude-opus-5-6': [0, 0, 0, tokens] as [number, number, number, number] }, sessions: [0] })
// Eight days in a row over the turn of a month, a Thursday the first of them.
const WEEK: UsageData = {
  today: '2026-12-03', time: '10:00',
  days: Object.fromEntries(['2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'].map((name, i) => [name, day(20, 200e6, i < 6 ? 2 : 6)])),
}
const NONE: Awards = { tokens: 0, earned: {}, scores: { run: 0, rain: 0, duel: 0 } }

describe('what is earned', () => {
  test('is worked out from the days', () => {
    expect(factsOf(WEEK)).toEqual({ tokens: 1.6e9, bestDay: 200e6, messages: 160, activeDays: 8, weekendDays: 2, streak: 8, night: 120, early: 40, models: 1 })
    // A day off ends a row; a subagent's alone is no active one.
    const { '2026-11-30': _, ...days } = WEEK.days
    expect(factsOf({ ...WEEK, days: { ...days, '2026-12-01': { ...day(0, 5), hours: hours({}) } } })).toMatchObject({ streak: 4, activeDays: 6 })
    expect(factsOf({ ...WEEK, days: {} }).streak).toBe(0)
  })

  test('comes once, and stays when the logs are gone', () => {
    const known = { facts: factsOf(WEEK), worn: 3, hasPet: false }
    const { awards, fresh, isPromoted } = earn(NONE, known, '2026-12-03')
    expect(fresh).toEqual(['first', 'week', 'billion', 'owl', 'style'])
    expect([isPromoted, awards.tokens, awards.earned.week]).toEqual([true, 1.6e9, '2026-12-03'])
    const later = earn(awards, { facts: factsOf({ ...WEEK, days: {} }), worn: 0, hasPet: true }, '2026-12-09')
    expect([later.fresh, later.isPromoted, later.awards.tokens]).toEqual([['friend'], false, 1.6e9])
    expect(later.awards.earned.week).toBe('2026-12-03')
    // All three records make the last one.
    expect(earn({ ...awards, scores: { run: 300, rain: 50, duel: 1 } }, known, '').fresh).toEqual(['master'])
    expect(earn({ ...awards, scores: { run: 299, rain: 50, duel: 1 } }, known, '').fresh).toEqual([])
  })
})

// The panel at its narrowest, and at its widest, in the games' pixels.
const WIDTHS = [122, 295] as const

describe('jump', () => {
  // Jumps as whatever comes is near enough, no sooner than an eye would see it.
  const play = (wide: number, seed: number, isBlind = false): Run => {
    let run = jump(newRun(seed))
    for (let i = 0; i < 4_000 && run.phase === 'play'; i++) {
      const speed = Math.min(6.5, 3.2 + run.far / 1_600)
      const near = run.things.some(({ kind, x }) => kind !== 'token' && x > RUNNER && x < RUNNER + 14 + speed * 4)
      if (near && !isBlind) run = jump(run)
      run = stepRun(run, wide)
      if (run.up < 0 || run.up > GROUND - 28 || run.things.length > 12) throw new Error(JSON.stringify(run))
    }
    return run
  }

  test('can be played for the trophy, and is lost by doing nothing', () => {
    for (const wide of WIDTHS) for (let seed = 1; seed < 9; seed++) {
      const score = runScore(play(wide, seed))
      if (score < 300) throw new Error(`${wide} wide, seed ${seed}: ${score}`)
      expect(play(wide, seed, true).phase).toBe('over')
    }
  })

  test('starts anew by a click, though not by the one that lost it', () => {
    const over = play(200, 3, true)
    expect(jump(over).phase).toBe('over')
    let rested = over
    for (let i = 0; i < 8; i++) rested = stepRun(rested, 200)
    expect(jump(rested)).toMatchObject({ phase: 'play', far: 0, tokens: 0, things: [] })
    expect(HURDLES.error[1] < 20).toBe(true)
  })
})

describe('catch', () => {
  // Weighs every place by what comes down there while he can still reach it.
  const best = (rain: Rain, wide: number): number => {
    let most = -Infinity
    let to = rain.x
    for (let x = 12; x <= fieldOf(wide) - 12; x += 6) {
      let worth = -Math.abs(x - rain.x) / 500
      for (const one of rain.drops) {
        const falls = Math.max(0, (GROUND - 22 - one.y) / (one.v * 1.3))
        if (falls > 25 || Math.abs(one.x - x) > 14) continue
        const isReached = Math.abs(x - rain.x) / 11 <= falls + 6
        if (one.kind === 'bug') worth -= 12 / (1 + falls / 8)
        else if (isReached) worth += (one.kind === 'gem' ? 5 : 1) * (2 - falls / 25)
      }
      if (worth > most) [most, to] = [worth, x]
    }
    return to
  }

  test('can be played for the trophy, and three bugs end it', () => {
    for (const wide of WIDTHS) for (let seed = 1; seed < 9; seed++) {
      let rain = begin(newRain(seed))
      for (let i = 0; i < 4_000 && rain.phase === 'play' && rain.score < 60; i++) {
        rain = steer(rain, best(rain, wide), wide)
        rain = stepRain(rain, wide)
        if (rain.x < 12 || rain.x > fieldOf(wide) - 12 || rain.drops.some(({ x }) => x < 0 || x > wide)) throw new Error(JSON.stringify(rain))
      }
      if (rain.score < 50) throw new Error(`${wide} wide, seed ${seed}: ${rain.score}`)
    }
    let idle = begin(newRain(5))
    for (let i = 0; i < 9_000 && idle.phase === 'play'; i++) idle = stepRain(idle, 122)
    expect([idle.phase, idle.lives]).toEqual(['over', 0])
  })
})

describe('the duel', () => {
  const settle = (was: Duel): Duel => {
    let duel = was
    for (let i = 0; i < 12; i++) duel = stepDuel(duel)
    return duel
  }

  test('is fair: he plays by the rules, wins some and loses some', () => {
    const results = { won: 0, lost: 0, draw: 0 }
    let duel = newDuel(7)
    for (let round = 0; round < 300; round++) {
      while (duel.result === undefined) {
        const free = duel.board.flatMap((mark, i) => (mark === 0 ? [i] : []))
        const wins = (who: 1 | 2) => free.find(at => lineOf(duel.board.map((mark, i) => (i === at ? who : mark))))
        if (duel.turn === 1) duel = place(duel, wins(1) ?? wins(2) ?? free[(round * 5) % free.length])
        const before = duel.board
        duel = settle(duel)
        // One mark a turn, on a free square.
        if (before.filter((mark, i) => mark !== duel.board[i]).length > 1) throw new Error('two at once')
        if (before.some((mark, i) => mark !== 0 && mark !== duel.board[i])) throw new Error('written over')
      }
      results[duel.result]++
      duel = place(settle(duel), undefined)
      expect(duel.board.every(mark => mark === 0)).toBe(true)
      duel = settle(duel)
    }
    if (results.won < 45 || results.lost < 15) throw new Error(JSON.stringify(results))
    expect([duel.won, duel.lost]).toEqual([results.won, results.lost])
  })

  test('minds whose turn it is, and what is taken', () => {
    const one = place(newDuel(1), 4)
    expect([one.board[4], one.turn]).toEqual([1, 2])
    expect(place(one, 0)).toBe(one)
    const two = settle(one)
    expect(place(two, 4)).toBe(two)
    expect(place(two, undefined)).toBe(two)
  })
})

test('cheering and dizzy he stays in the picture', () => {
  const look: Look = { hasBow: true, color: '#D97757', isSitting: false, flag: '', wear: { hat: { id: 'helmet', color: '#C9CDD8' }, extras: [] } }
  for (const mode of ['dizzy', 'cheer'] as const) for (const isSitting of [false, true]) for (let t = 0; t < 60; t++) inside(body(mode, t, { ...look, isSitting }), [0, 0, 48, 28], mode)
})

const BAND = {
  plugin: 'clawd-buddy', component: 'AbovePrompt', surface: 'desktop', viewport: { columns: 100, rows: 40 },
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 30, bodyColumns: 100, scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const
const CELL = {
  plugin: 'clawd-buddy', component: 'BesidePrompt', surface: 'desktop',
  props: { maxColumns: 0, floatRows: 20, floatColumns: 80, isWorking: false, view: {} },
} as const
const START = { cwd: '/', surface: null, isInteractive: false } as const

const world = (on: Parameters<typeof mock.clock>[0], stored: Record<string, unknown> = {}, data = WEEK) => {
  const saved: Record<string, unknown> = { ...stored }
  const toasts: string[] = []
  const clock = mock.clock(on)
  on('store.get', (_, e) => ({ value: saved[e.key] }) as never)
  on('store.set', (_, e) => {
    saved[e.key] = e.value
    return { value: undefined } as never
  })
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('ui.toast', (_, e) => {
    toasts.push(e.text)
    return { value: undefined } as never
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.surfaces', () => ({ value: ['desktop'] }))
  on('process.run', () => ({ value: { exitCode: 0, stdout: JSON.stringify(data), stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }))
  return { saved, toasts, clock }
}

test('trophies are won once, told in one line, and shown on the shelf', async ($, on) => {
  const { saved, toasts, clock } = world(on, { isUsageOpen: true })
  await $.session.start(START)
  await clock.advance(10)
  expect(toasts).toEqual(['4 trophies so far · Rank: Gold'])
  expect(Object.keys((saved.awards as Awards).earned)).toEqual(['first', 'week', 'billion', 'owl'])

  const ui = await $.ui.mount(BAND)
  const him = await $.ui.mount(CELL)
  const mode = async () => ((await him.find({ type: 'Client' }))?.props as { props: { mode: string } }).props.mode
  // First he says hello, then he cheers, and then he goes on.
  expect(await mode()).toBe('hello')
  await clock.advance(2_700)
  expect(await mode()).toBe('cheer')
  await clock.advance(4_600)
  expect(await mode()).toBe('idle')

  const texts = async () => (await ui.findAll({ type: 'Text' })).map(found => found.text)
  await ui.press({ key: 'tab-trophies' })
  for (const text of ['Gold', '400M to Platinum', '4 / 20']) expect(await texts()).toContain(text)
  await ui.press({ key: 'trophy-week' })
  for (const text of ['On fire', '7 days in a row', '✓ Dec 3', 'Unlocks: Golden shoes']) expect(await texts()).toContain(text)
  await ui.press({ key: 'trophy-ten' })
  for (const text of ['10 billion tokens · Unlocks: Space helmet', '1.6B / 10B']) expect(await texts()).toContain(text)
  await ui.press({ key: 'trophy-weekend' })
  for (const text of ['What weekend?', '2 / 10']) expect(await texts()).toContain(text)
  // A secret is a hint and no more.
  await ui.press({ key: 'trophy-rain' })
  expect(await texts()).toContain('???')
  expect((await texts()).includes('Token rain')).toBe(false)
  expect(await ui.find({ type: 'Button', key: 'play' })).toBe(undefined)

  // Nothing new: nothing is told again, in the next session either.
  await $.session.start(START)
  await clock.advance(120_000)
  await ui.press({ key: 'refresh' })
  await clock.advance(10)
  expect(toasts.length).toBe(1)

  // What has been won opens what it had locked; the rest says how.
  await ui.press({ key: 'settings' })
  await ui.press({ key: 'shoes-golden' })
  expect((saved.wear as { shoes: string }).shoes).toBe('golden')
  await ui.press({ key: 'hat-helmet' })
  expect((saved.wear as { hat: string }).hat).toBe('')
  expect(toasts.at(-1)).toBe('Locked: 10 billion tokens')
  await ui.press({ key: 'hat-crown' })
  await ui.press({ key: 'outfit-suit' })
  expect(toasts.at(-1)).toBe('Trophy won: Dressed up')
  await him.unmount()
  await ui.unmount()
})

test('another session has won something: it is not lost, nor told twice', async ($, on) => {
  const { saved, toasts, clock } = world(on, { isUsageOpen: true, awards: { tokens: 1.6e9, earned: { first: '2026-11-26', week: '2026-12-02', billion: '2026-12-02', owl: '2026-12-01' }, scores: { run: 10, rain: 0, duel: 0 } } })
  await $.session.start(START)
  await clock.advance(10)
  expect(toasts).toEqual([])
  saved.awards = { ...(saved.awards as Awards), earned: { ...(saved.awards as Awards).earned, dizzy: '2026-12-03' }, scores: { run: 90, rain: 5, duel: 0 } }
  const ui = await $.ui.mount(BAND)
  await ui.press({ key: 'settings' })
  await ui.press({ key: 'page-pets' })
  await ui.press({ key: 'pet-cat' })
  expect(toasts).toEqual(['Trophy won: Best friends'])
  expect(saved.awards).toMatchObject({ earned: { dizzy: '2026-12-03', friend: '2026-12-03' }, scores: { run: 90, rain: 5, duel: 0 } })
  await ui.unmount()
})

test('he gets a pet, which is named, colored, petted and kept', async ($, on) => {
  const { saved, toasts, clock } = world(on, { isUsageOpen: true })
  await $.session.start(START)
  await clock.advance(10_000)
  const ui = await $.ui.mount(BAND)
  const him = await $.ui.mount(CELL)
  const client = async () => (await him.find({ type: 'Client' }))?.props as { width: number; props: { pet: { kind: string; color: string; name: string } | null; isSitting: boolean } }
  expect([(await client()).width, (await client()).props.pet]).toEqual([14, null])

  await ui.press({ key: 'settings' })
  await ui.press({ key: 'page-pets' })
  await ui.press({ key: 'pet-duck' })
  expect([(await client()).width, (await client()).props.pet]).toEqual([18, { kind: 'duck', color: '#F2C230', name: 'Duck' }])
  await ui.input({ key: 'pet-name-duck', text: '  Sir   Quacks a lot, the First ' })
  expect((await client()).props.pet?.name).toBe('Sir Quacks a lot')
  await ui.press({ key: 'page-colors' })
  await ui.press({ key: 'paint-pet:duck' })
  await ui.press({ key: 'swatch-#338CED' })
  expect((await client()).props.pet?.color).toBe('#338CED')

  // Petting it does not fold the panel, and pointing at it tells its name.
  const says = async () => (await him.findAll({ type: 'Text', in: 'buddy' })).map(found => found.text)
  await him.pointer({ type: 'move', x: 1, y: 2 })
  expect(await says()).toContain('Sir Quacks a lot')
  await him.pointer({ type: 'move', x: 9, y: 2 })
  expect((await says()).includes('Sir Quacks a lot')).toBe(false)
  await him.pointer({ type: 'down', x: 1, y: 2, button: 'left' })
  expect((await client()).props.isSitting).toBe(true)

  // Locked, none of it is given.
  await ui.press({ key: 'page-pets' })
  await ui.press({ key: 'pet-dragon' })
  expect([(await client()).props.pet?.kind, toasts.at(-1)]).toEqual(['duck', 'Locked: 1 billion tokens in one day'])
  await $.session.start(START)
  expect((await client()).props.pet).toEqual({ kind: 'duck', color: '#338CED', name: 'Sir Quacks a lot' })
  await ui.press({ key: 'pet-none' })
  expect([(await client()).props.pet, (saved.pet as { names: unknown }).names]).toEqual([null, { duck: 'Sir Quacks a lot' }])
  await him.unmount()
  await ui.unmount()
})

test('five quick clicks on him lead to a game, and its score is kept', async ($, on) => {
  const { saved, toasts, clock } = world(on)
  await $.session.start(START)
  await clock.advance(10_000)
  const him = await $.ui.mount(CELL)
  const ui = await $.ui.mount(BAND)
  const now = async () => ((await him.find({ type: 'Client' }))?.props as { props: { mode: string; isSitting: boolean } }).props
  const click = async (times: number, ms: number) => {
    for (let i = 0; i < times; i++) {
      await him.pointer({ type: 'down', x: 5, y: 2, button: 'left' })
      await clock.advance(ms)
    }
  }
  // At one's leisure each click opens or folds the panel, as ever.
  await click(5, 1_000)
  expect([(await now()).isSitting, toasts.length]).toEqual([true, 1])
  await click(1, 1_000)
  expect((await now()).isSitting).toBe(false)

  // The panel would carry him off from under the pointer: it stays as it is
  // until the last click, whether it is folded or open.
  const stays = async (isSitting: boolean) => {
    for (let i = 0; i < 4; i++) {
      await click(1, 400)
      expect(await now()).toMatchObject({ mode: 'poke', isSitting })
    }
    await click(1, 400)
    expect(await now()).toMatchObject({ mode: 'dizzy', isSitting })
    await click(2, 100)
    expect((await now()).isSitting).toBe(isSitting)
    await clock.advance(1_500)
  }
  await stays(false)
  expect(await ui.find({ type: 'Client', key: 'game' })).toBeDefined()
  expect(toasts.at(-1)).toBe('Secret found · Trophy won: Dizzy')
  expect((saved.awards as Awards).earned.dizzy).toBeDefined()
  await clock.advance(1_500)
  expect(await now()).toMatchObject({ mode: 'idle', isSitting: true })
  await ui.press({ key: 'tab-overview' })
  await stays(true)
  expect(await ui.find({ type: 'Client', key: 'game' })).toBeDefined()
  await him.unmount()

  const says = async () => (await ui.findAll({ type: 'Text', in: 'game' })).map(found => found.text)
  expect(await says()).toContain('Click to start')
  await ui.pointer({ type: 'down', x: 20, y: 5, button: 'left', in: 'game' })
  expect((await says()).includes('Click to start')).toBe(false)
  // Nobody jumps: the first bug ends it.
  await ui.advance(8_000)
  const score = Number((await says()).find(text => text.startsWith('Score '))?.slice(6))
  expect(score > 5 && score < 100).toBe(true)
  expect((saved.awards as Awards).scores.run).toBe(score)
  expect((await says()).some(text => text.endsWith('Click to play again'))).toBe(true)
  await ui.key({ key: ' ', in: 'game' })
  expect((await says()).some(text => text.endsWith('Click to play again'))).toBe(false)

  // Only what has been found is offered, there and on the shelf.
  expect(await ui.find({ type: 'Button', key: 'game-rain' })).toBe(undefined)
  await ui.press({ key: 'tab-trophies' })
  await ui.press({ key: 'trophy-dizzy' })
  await ui.press({ key: 'play' })
  expect(await ui.find({ type: 'Client', key: 'game' })).toBeDefined()
  await ui.unmount()
})

test('the pet and the badge have a secret each', async ($, on) => {
  const { saved, toasts, clock } = world(on, { isUsageOpen: true, pet: { kind: 'cat', names: {} } })
  await $.session.start(START)
  await clock.advance(10_000)
  const him = await $.ui.mount(CELL)
  const ui = await $.ui.mount(BAND)
  for (let i = 0; i < 5; i++) {
    await him.pointer({ type: 'down', x: 2, y: 2, button: 'left' })
    await clock.advance(150)
  }
  expect(toasts.at(-1)).toBe('Secret found · Trophy won: Token rain')
  const props = async () => ((await ui.find({ type: 'Client', key: 'game' }))?.props as { props: { game: string; pet: { kind: string } } }).props
  expect([(await props()).game, (await props()).pet.kind]).toEqual(['rain', 'cat'])
  await ui.pointer({ type: 'down', x: 50, y: 5, button: 'left', in: 'game' })
  await ui.pointer({ type: 'move', x: 40, y: 5, in: 'game' })
  await ui.key({ key: 'left', in: 'game' })
  await ui.advance(2_000)

  await ui.press({ key: 'tab-trophies' })
  await ui.press({ key: 'badge' })
  await clock.advance(2_000)
  await ui.press({ key: 'badge' })
  await ui.press({ key: 'badge' })
  expect(await ui.find({ type: 'Client', key: 'game' })).toBe(undefined)
  await ui.press({ key: 'badge' })
  expect((await props()).game).toBe('duel')
  expect(toasts.at(-1)).toBe('Secret found · Trophy won: Challenger')

  // Played by its keys until it is won: that is counted.
  const says = async () => (await ui.findAll({ type: 'Text', in: 'game' })).map(found => found.text)
  expect(await says()).toContain('Your turn')
  await ui.key({ key: '5', in: 'game' })
  expect(await says()).toContain('He is thinking…')
  for (let i = 0; i < 400 && (saved.awards as Awards).scores.duel === 0; i++) {
    await ui.advance(1_000)
    await ui.key({ key: String((i * 7) % 9 + 1), in: 'game' })
    if ((await says()).includes('Click to play again')) {
      await ui.advance(1_000)
      await ui.key({ key: 'return', in: 'game' })
    }
  }
  expect((saved.awards as Awards).scores.duel).toBe(1)
  for (const key of ['game-rain', 'game-duel']) expect(await ui.find({ type: 'Button', key })).toBeDefined()
  await him.unmount()
  await ui.unmount()
})
