import { describe, expect, mock, test } from 'claude-code/testing'

import { body, pictureOf } from '../hooks/figure'
import { spelled } from '../hooks/flags'
import type { Look } from '../hooks/figure'
import { GROUND, RUNNER, jump, lineOf, newDuel, newRun, place, runScore, spanOf, stepDuel, stepRun } from '../hooks/games'
import type { Duel, Run } from '../hooks/games'
import { tagOf } from '../hooks/name-tag'
import { PETS, PET_TALL, PET_WIDE, petAt } from '../hooks/pets'
import { RANKS, TROPHIES, earn, factsOf, standing } from '../hooks/ranks'
import { RIVALS, rivalRects } from '../hooks/rivals'
import { BED, HOME, ROOM_WIDE, closeOf, standOf, wholeOf } from '../hooks/room-art'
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
    for (const { id, rows } of RIVALS) {
      const [wide, tall] = spanOf(id)
      expect(new Set(rows.map(row => row.length)).size).toBe(1)
      inside(rivalRects(id), [0, 0, wide + 0.01, tall + 0.01], id)
      if (rivalRects(id).some(rect => rect[4] === '#808080')) throw new Error(`${id} has an unknown color`)
      // Not so large that he could not get over it.
      expect(wide < 15 && tall < 15).toBe(true)
    }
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
const NONE: Awards = { tokens: 0, earned: {}, scores: { run: 0, duel: 0 } }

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
    // The games' own go by the best score, and by the rounds won.
    const after = (run: number, duel: number) => earn({ ...awards, scores: { run, duel } }, known, '').fresh
    expect([after(99, 0), after(100, 1), after(300, 9), after(499, 10), after(500, 10)]).toEqual([[], ['jump', 'duel'], ['jump', 'leap', 'duel'], ['jump', 'leap', 'duel'], ['jump', 'leap', 'duel', 'master']])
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

  test('can be played for the last trophy, and is lost by doing nothing', () => {
    for (const wide of WIDTHS) for (let seed = 1; seed < 9; seed++) {
      const score = runScore(play(wide, seed))
      if (score < 500) throw new Error(`${wide} wide, seed ${seed}: ${score}`)
      const lost = play(wide, seed, true)
      expect([lost.phase, RIVALS.some(({ id }) => id === lost.by)]).toEqual(['over', true])
    }
    // Every one of them comes along.
    const met = new Set(Array.from({ length: 60 }, (_, seed) => play(200, seed, true).by))
    expect(met.size).toBe(RIVALS.length)
  })

  test('gives him the tokens his pet gets to, the high ones too', () => {
    // On the ground all the way: only what comes to them is caught.
    const caught = (isHelped: boolean, seed: number) => {
      let run: Run = { ...newRun(seed), phase: 'play' }
      for (let i = 0; i < 900; i++) run = { ...stepRun({ ...run, things: run.things.filter(({ kind }) => kind === 'token') }, 200, isHelped), phase: 'play' }
      return run.tokens
    }
    for (const seed of [1, 2, 3]) if (!(caught(true, seed) > caught(false, seed))) throw new Error(`${seed}: ${caught(true, seed)} and ${caught(false, seed)}`)
  })

  test('starts anew by a click, though not by the one that lost it', () => {
    const over = play(200, 3, true)
    expect(jump(over).phase).toBe('over')
    let rested = over
    for (let i = 0; i < 8; i++) rested = stepRun(rested, 200)
    expect(jump(rested)).toMatchObject({ phase: 'play', far: 0, tokens: 0, things: [] })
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

test('cheering he stays in the picture', () => {
  const look: Look = { hasBow: true, color: '#D97757', isSitting: false, flag: '', wear: { hat: { id: 'helmet', color: '#C9CDD8' }, extras: [] } }
  for (const mode of ['cheer'] as const) for (const isSitting of [false, true]) for (let t = 0; t < 60; t++) inside(body(mode, t, { ...look, isSitting }), [0, 0, 48, 28], mode)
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
  const mode = async () => ((await ui.find({ type: 'Client', key: 'room' }))?.props as { props: { mode: string } }).props.mode
  // First he says hello, then he cheers, and then he goes on.
  expect(await mode()).toBe('hello')
  await clock.advance(2_700)
  expect(await mode()).toBe('cheer')
  await clock.advance(4_600)
  expect(await mode()).toBe('idle')

  const texts = async () => (await ui.findAll({ type: 'Text' })).map(found => found.text)
  await ui.press({ key: 'rank' })
  for (const text of ['Gold', '400M to Platinum', '4 / 20']) expect(await texts()).toContain(text)
  await ui.press({ key: 'trophy-week' })
  for (const text of ['On fire', '7 days in a row', '✓ Dec 3', 'Unlocks: Golden shoes']) expect(await texts()).toContain(text)
  await ui.press({ key: 'trophy-ten' })
  for (const text of ['10 billion tokens · Unlocks: Space helmet', '1.6B / 10B']) expect(await texts()).toContain(text)
  await ui.press({ key: 'trophy-weekend' })
  for (const text of ['What weekend?', '2 / 10']) expect(await texts()).toContain(text)
  // From a game's trophy it is one click to the game, won or not.
  await ui.press({ key: 'trophy-duel' })
  for (const text of ['Challenger', 'Beat Claude at Tic-tac-toe', '0 / 1', '▶ Tic-tac-toe']) expect((await texts()).concat((await ui.find({ type: 'Button', key: 'play' }))?.text ?? '')).toContain(text)

  // Nothing new: nothing is told again, in the next session either.
  await $.session.start(START)
  await clock.advance(120_000)
  await ui.press({ key: 'room-back' })
  await ui.press({ key: 'refresh' })
  await clock.advance(10)
  expect(toasts.length).toBe(1)

  // What has been won opens what it had locked; the rest says how.
  await ui.press({ key: 'spot-wardrobe' })
  await ui.press({ key: 'closet-mascot' })
  await ui.press({ key: 'shoes-golden' })
  expect((saved.wear as { shoes: string }).shoes).toBe('golden')
  await ui.press({ key: 'hat-helmet' })
  expect((saved.wear as { hat: string }).hat).toBe('')
  expect(toasts.at(-1)).toBe('Locked: 10 billion tokens')
  await ui.press({ key: 'hat-crown' })
  await ui.press({ key: 'outfit-suit' })
  expect(toasts.at(-1)).toBe('Trophy won: Dressed up')
  await ui.unmount()
})

test('another session has won something: it is not lost, nor told twice', async ($, on) => {
  const { saved, toasts, clock } = world(on, { isUsageOpen: true, awards: { tokens: 1.6e9, earned: { first: '2026-11-26', week: '2026-12-02', billion: '2026-12-02', owl: '2026-12-01' }, scores: { run: 10, rain: 3, duel: 0 } } })
  await $.session.start(START)
  await clock.advance(10)
  expect(toasts).toEqual([])
  // The way it was kept when Jump was still a secret to be found.
  saved.awards = { ...(saved.awards as Awards), earned: { ...(saved.awards as Awards).earned, dizzy: '2026-12-03', rain: '2026-12-03' }, scores: { run: 90, rain: 5, duel: 0 } }
  const ui = await $.ui.mount(BAND)
  await ui.press({ key: 'spot-pet' })
  await ui.press({ key: 'pet-cat' })
  expect(toasts).toEqual(['Trophy won: Best friends'])
  expect(saved.awards).toMatchObject({ earned: { jump: '2026-12-03', friend: '2026-12-03' }, scores: { run: 90, duel: 0 } })
  // The ghost it had unlocked is still his to take.
  await ui.press({ key: 'pet-ghost' })
  expect((saved.pet as { kind: string }).kind).toBe('ghost')
  await ui.press({ key: 'room-back' })
  await ui.press({ key: 'rank' })
  expect((await ui.findAll({ type: 'Text' })).some(found => found.text === '6 / 20')).toBe(true)
  await ui.unmount()
})

test('he gets a pet, which is named, colored and kept', async ($, on) => {
  const { saved, toasts, clock } = world(on, { isUsageOpen: true, isFoldedSmall: true })
  await $.session.start(START)
  await clock.advance(10_000)
  const ui = await $.ui.mount(BAND)
  const him = await $.ui.mount(CELL)
  type Drawn = { width: number; props: { pet: { kind: string; color: string; name: string } | null } }
  const pet = async () => ((await ui.find({ type: 'Client', key: 'room' }))?.props as Drawn).props.pet
  expect(await pet()).toBe(null)
  await ui.press({ key: 'spot-pet' })
  // Nothing to stroke yet.
  expect(await ui.find({ type: 'Button', key: 'pet-stroke' })).toBe(undefined)
  await ui.press({ key: 'pet-duck' })
  expect(await pet()).toEqual({ kind: 'duck', color: '#F2C230', name: 'Duck' })
  await ui.input({ key: 'pet-name-duck', text: '  Sir   Quacks a lot, the First ' })
  expect((await pet())?.name).toBe('Sir Quacks a lot')
  await ui.press({ key: 'room-back' })
  await ui.press({ key: 'spot-wardrobe' })
  await ui.press({ key: 'closet-colors' })
  await ui.press({ key: 'paint-pet:duck' })
  await ui.press({ key: 'swatch-#338CED' })
  expect((await pet())?.color).toBe('#338CED')

  // Beside the prompt it sits next to him, as does his flame.
  await ui.press({ key: 'usage-toggle' })
  const client = async () => (await him.find({ type: 'Client', key: 'buddy' }))?.props as Drawn | undefined
  expect([(await client())?.width, (await client())?.props.pet?.kind]).toEqual([22, 'duck'])
  const says = async () => (await him.findAll({ type: 'Text', in: 'buddy' })).map(found => found.text)
  await him.pointer({ type: 'move', x: 1, y: 2 })
  expect(await says()).toContain('Sir Quacks a lot')
  await him.pointer({ type: 'move', x: 9, y: 2 })
  expect((await says()).includes('Sir Quacks a lot')).toBe(false)
  // Petting it there does not open the room.
  await him.pointer({ type: 'down', x: 1, y: 2, button: 'left' })
  expect(await client() !== undefined).toBe(true)
  await ui.press({ key: 'usage-toggle' })

  // Locked, none of it is given.
  await ui.press({ key: 'room-back' })
  await ui.press({ key: 'spot-pet' })
  await ui.press({ key: 'pet-dragon' })
  expect([(await pet())?.kind, toasts.at(-1)]).toEqual(['duck', 'Locked: 1 billion tokens in one day'])
  await $.session.start(START)
  expect(await pet()).toEqual({ kind: 'duck', color: '#338CED', name: 'Sir Quacks a lot' })
  await ui.press({ key: 'pet-none' })
  expect([await pet(), (saved.pet as { names: unknown }).names]).toEqual([null, { duck: 'Sir Quacks a lot' }])
  await him.unmount()
  await ui.unmount()
})

test('well cared for, his pet catches tokens for him, for a day', async ($, on) => {
  const { saved, toasts, clock } = world(on, { isUsageOpen: true, pet: { kind: 'cat', names: { cat: 'Mia' } } })
  await $.session.start(START)
  await clock.advance(10_000)
  const ui = await $.ui.mount(BAND)
  const hearts = async () => (await ui.findAll({ type: 'Text' })).map(({ text }) => text).join('').match(/[♥♡]+/)?.[0]
  const isHelped = async () => {
    await ui.press({ key: 'room-back' })
    await ui.press({ key: 'spot-games' })
    const { props } = (await ui.find({ type: 'Client', key: 'game' }))?.props as { props: { isHelped: boolean } }
    await ui.press({ key: 'room-back' })
    await ui.press({ key: 'spot-pet' })
    return props.isHelped
  }
  await ui.press({ key: 'spot-pet' })
  expect([await hearts(), await isHelped()]).toEqual(['♡♡♡♡♡', false])
  // Five strokes are no more than three hearts; the others it eats.
  for (let i = 0; i < 5; i++) await ui.press({ key: 'pet-stroke' })
  expect([await hearts(), await isHelped()]).toEqual(['♥♥♥♡♡', false])
  const before = toasts.length
  await ui.press({ key: 'pet-feed' })
  await ui.press({ key: 'pet-feed' })
  await ui.press({ key: 'pet-feed' })
  expect([await hearts(), await isHelped(), toasts.length]).toEqual(['♥♥♥♥♥', true, before + 1])
  expect(toasts.at(-1)).toContain('Mia')
  expect(saved.care).toMatchObject({ strokes: 3, meals: 2 })
  await clock.advance(24 * 3_600_000)
  expect([await hearts(), await isHelped()]).toEqual(['♡♡♡♡♡', false])
  await ui.unmount()
})

test('both games are in the open, and what is won in them is kept', async ($, on) => {
  const { saved, toasts, clock } = world(on, { isUsageOpen: true, pet: { kind: 'cat', names: {} } })
  await $.session.start(START)
  await clock.advance(10_000)
  const ui = await $.ui.mount(BAND)
  const says = async () => (await ui.findAll({ type: 'Text', in: 'game' })).map(found => found.text)
  await ui.press({ key: 'spot-games' })
  expect(await says()).toContain('Click to start')
  await ui.pointer({ type: 'down', x: 20, y: 5, button: 'left', in: 'game' })
  expect((await says()).includes('Click to start')).toBe(false)
  // Whoever comes along wears its name, and stops him if he does not jump.
  const names = RIVALS.map(({ name }) => name)
  await ui.advance(1_500)
  expect((await says()).filter(text => names.includes(text)).length > 0).toBe(true)
  await ui.advance(8_000)
  expect((await says()).some(text => names.some(name => text === `${name} got in the way!`))).toBe(true)
  const score = Number((await says()).find(text => /^Score \d+$/.test(text))?.slice(6))
  expect(score > 5 && score < 100).toBe(true)
  expect((saved.awards as Awards).scores).toEqual({ run: score, duel: 0 })
  await ui.key({ key: ' ', in: 'game' })
  expect((await says()).some(text => text.includes('Click to play again'))).toBe(false)

  // The other one, by its keys until it is won: that is counted, and cheered.
  await ui.press({ key: 'game-duel' })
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
  expect([(saved.awards as Awards).scores.duel, toasts.at(-1)]).toEqual([1, 'Trophy won: Challenger'])

  // By mouse, and from the trophy.
  await ui.press({ key: 'room-back' })
  await ui.press({ key: 'rank' })
  await ui.press({ key: 'trophy-leap' })
  await ui.press({ key: 'play' })
  expect(await says()).toContain('Click to start')
  await ui.unmount()
})

test('the name a pet is given is over it, whole and clear of him', () => {
  for (const name of ['Mia', 'Schnürchen', 'Sir Quacks a lot', 'WWWWWWWWWWWWWWWW', "O'Neil & Zoë-Lou", 'Øyvind 7!']) {
    for (const [wide, tall] of [[605, 250], [740, 282], [1010, 282], [622, 134]] as const) {
      const frame = wholeOf(wide, tall)
      const tag = tagOf(name, '#8A90A8', frame, wide / frame[2], { at: HOME, reach: 20 })
      if (tag.length === 0) throw new Error(`${name} is not written at ${wide}`)
      for (const [x, y, w, h] of tag) if (x < frame[0] || x + w > ROOM_WIDE || y < 55 || y + h > BED[1] || (x + w > HOME - 20 && y + h > 99 - 16)) throw new Error(`${name}: ${[x, y, w, h]} at ${wide}`)
    }
    // Beside the page he is close to it: then it is before him or over his head.
    for (const [wide, tall] of [[134, 282], [151, 282], [218, 282], [260, 202], [302, 242]] as const) for (const reach of [12, 20]) {
      const frame = closeOf('pet', wide, tall)
      const at = standOf('pet', frame)
      for (const [x, y, w, h] of tagOf(name, '#8A90A8', frame, wide / frame[2], { at, reach })) {
        const isIn = x >= frame[0] && y >= frame[1] && (name.startsWith('WW') || x + w <= frame[0] + frame[2])
        if (!isIn || (x + w > at - reach + 0.01 && y + h > 99 - 16)) throw new Error(`${name}: ${[x, y, w, h]} in ${frame}, he at ${at}`)
      }
    }
  }
  // Without its marks where there is no room for them; what has no letters is not spelled.
  expect([spelled('Zoë'), spelled('Łucja'), spelled('Jürgen'), spelled('Мурка'), spelled('🐱'), spelled(' ')]).toEqual(['ZOE', 'LUCJA', 'JÜRGEN', undefined, undefined, undefined])
})

// The room's own among all of them.
const pictureIn = (drawn: readonly { props: Record<string, unknown> }[]): string => drawn.map(({ props }) => String(props.source)).sort((a, b) => b.length - a.length)[0] ?? ''

test('a pet has its name over it once it was given one, other than the things', async ($, on) => {
  const { clock } = world(on, { isUsageOpen: true, pet: { kind: 'cat', names: {} } })
  await $.session.start(START)
  await clock.advance(10_000)
  const ui = await $.ui.mount(BAND)
  const isNamed = async () => ((await ui.find({ type: 'Client', key: 'room' }))?.props as { props: { isNamed: boolean } }).props.isNamed
  const picture = async () => pictureIn(await ui.findAll({ type: 'Svg' }))
  const without = await picture()
  expect(await isNamed()).toBe(false)
  await ui.press({ key: 'spot-pet' })
  await ui.input({ key: 'pet-name-cat', text: 'Mia' })
  await ui.press({ key: 'room-back' })
  expect([await isNamed(), (await picture()).length > without.length]).toEqual([true, true])
  // In pixels only, so on no plate.
  expect(await ui.find({ type: 'Text', text: 'Mia' })).toBe(undefined)
  // What the pixels have no letters for is written, still not on a plate.
  await ui.press({ key: 'spot-pet' })
  await ui.input({ key: 'pet-name-cat', text: 'Мурка' })
  await ui.press({ key: 'room-back' })
  expect([await isNamed(), (await ui.findAll({ type: 'Text' })).filter(({ text }) => text === 'Мурка').length > 0]).toEqual([true, true])
  // Without a name it has none over it, only when pointed at.
  await ui.press({ key: 'spot-pet' })
  await ui.input({ key: 'pet-name-cat', text: '' })
  await ui.press({ key: 'room-back' })
  expect([await isNamed(), await picture()]).toEqual([false, without])
  await ui.unmount()
})

test('what the app took down comes back by itself, and later each time', async ($, on) => {
  const { clock } = world(on, { isUsageOpen: true, pet: { kind: 'cat', names: { cat: 'Mia' } } })
  await $.session.start(START)
  await clock.advance(10_000)
  const ui = await $.ui.mount(BAND)
  const him = await $.ui.mount(CELL)
  const moving = async () => (await ui.findAll({ type: 'Client' })).map(({ key }) => key)
  // Nothing can be drawn that wide.
  const fail = async () => {
    await ui.press({ key: 'spot-games' })
    await ui.resize({ columns: 5_000, rows: 12, in: 'game' })
    await ui.press({ key: 'room-back' })
  }
  const picture = async () => pictureIn(await ui.findAll({ type: 'Svg' }))
  const empty = await picture()
  for (const ms of [3_000, 10_000, 30_000]) {
    await fail()
    // A still picture with him in it, and every thing still opens.
    expect([await moving(), (await picture()).length > empty.length]).toEqual([[], true])
    await ui.press({ key: 'spot-pet' })
    expect(await ui.find({ type: 'Button', key: 'pet-stroke' })).toBeDefined()
    await ui.press({ key: 'usage-toggle' })
    // Folded, too: in the strip, and beside the prompt.
    expect([await moving(), (await picture()).length > 3_000]).toEqual([[], true])
    await ui.press({ key: 'folded-small' })
    expect([await him.find({ type: 'Client' }), (await him.findAll({ type: 'Box' })).length > 20]).toEqual([undefined, true])
    await ui.press({ key: 'folded-large' })
    await ui.press({ key: 'usage-toggle' })
    await ui.press({ key: 'room-back' })
    await clock.advance(ms - 100)
    expect(await moving()).toEqual([])
    await clock.advance(200)
    expect([await moving(), await picture() === empty]).toEqual([['room'], true])
  }
  // Well for a while, the next rest is a short one again.
  await clock.advance(121_000)
  await fail()
  await clock.advance(3_100)
  expect(await moving()).toEqual(['room'])
  await ui.unmount()
  await him.unmount()
})
