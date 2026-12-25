import type { On } from 'claude-code'
import { describe, expect, mock, test } from 'claude-code/testing'

import { ATTACKS, ATTACK_LONG, GROW_LONG, aura, grown, lightning, strikeAt } from '../hooks/boss'
import { body } from '../hooks/figure'
import { kindOf, nameOf, pathOf } from '../hooks/music'
import { stageOf } from '../hooks/ultra-stage'
import { LANGUAGES } from '../hooks/words'
import type { Mode, UsageData } from '../types'

const DATA: UsageData = {
  today: '2026-11-11', time: '10:00',
  days: { '2026-11-11': { messages: 20, hours: Array.from({ length: 24 }, (_, hour) => (hour === 9 ? 20 : 0)), tokens: { 'claude-opus-5-6': [0, 0, 0, 1_000_000] }, sessions: [0] } },
}
const BAND = {
  plugin: 'clawd-buddy', component: 'AbovePrompt', surface: 'desktop', viewport: { columns: 100, rows: 40 },
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 30, bodyColumns: 100, scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const
const CELL = {
  plugin: 'clawd-buddy', component: 'BesidePrompt', surface: 'desktop', props: { maxColumns: 0, floatRows: 20, floatColumns: 80, isWorking: false, view: {} },
} as const
const START = { cwd: '/', surface: null, isInteractive: false } as const

type TestRun = Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>
type Player = { song: string; gains: number[]; isOpen: boolean; end?: (code: number) => void }

// A computer that plays nothing, and tells what it was asked for.
const world = (on: On, platform: 'windows' | 'macos', stored: Record<string, unknown> = {}) => {
  const clock = mock.clock(on)
  const saved: Record<string, unknown> = { ...stored }
  const players: Player[] = []
  const clips: { clip: unknown; gain: number | undefined; signal: AbortSignal | undefined }[] = []
  const toasts: string[] = []
  const FILES = ['C:\\Music\\My song.mp3', '/music/mine.m4a']
  const said = (value: unknown) => ({ value }) as never
  on('store.get', (_, e) => said(saved[(e as { key: string }).key]))
  on('store.set', (_, e) => {
    const { key, value } = e as { key: string; value: unknown }
    saved[key] = value
    return said({ isSet: true, version: 1 })
  })
  on('ui.toast', (_, e) => {
    toasts.push(e.text)
    return said(undefined)
  })
  on('command.register', () => said({ command: 'x' }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.surfaces', () => said(['desktop']))
  on('session.info', () => said({ platform }))
  on('process.run', () => said({ exitCode: 0, stdout: JSON.stringify(DATA), stderr: '', isStdoutTruncated: false, isStderrTruncated: false }))
  on('process.open', (_, e) => {
    const { argv, env } = e as unknown as { argv: string[]; env: Record<string, string> }
    if (argv[0] !== 'powershell.exe' || argv.some(one => one.includes('"'))) throw new Error('not the player')
    players.push({ song: env.BUDDY_SONG ?? '', gains: [Number(env.BUDDY_GAIN)], isOpen: true })
    return said({ token: 'its own' })
  })
  // The engine has a token of its own for each; it is read from as soon as it is open.
  const known = new Map<string, Player>()
  const of = (e: unknown): Player => {
    const { token } = e as { token: string }
    const one = known.get(token) ?? (players.at(-1) as Player)
    known.set(token, one)
    return one
  }
  on('process.send', (_, e) => {
    of(e).gains.push(Number((e as unknown as { text: string }).text))
    return said(undefined)
  })
  on('process.read', (_, e) => new Promise(resolve => {
    of(e).end = code => {
      of(e).isOpen = false
      resolve(said({ exit: { code, signal: null } }))
    }
  }))
  on('process.close', (_, e) => {
    of(e).isOpen = false
    return said(undefined)
  })
  on('audio.play', (_, e) => {
    const { clip, shouldLoop, gain } = e as unknown as { clip: unknown; shouldLoop?: boolean; gain?: number }
    if (!shouldLoop) throw new Error('once only')
    clips.push({ clip, gain, signal: undefined })
    return new Promise<never>(() => undefined)
  })
  on('fs.stat', (_, e) => {
    // Made absolute the way of the computer this runs on.
    const { path } = e as { path: string }
    if (!FILES.some(file => path.replaceAll('\\', '/').endsWith(file.replaceAll('\\', '/')))) throw new Error('ENOENT')
    return said({ kind: 'file', size: 9, mtimeMs: 0, isLink: false, realPath: path })
  })
  on('fs.read', () => said({ base64: 'AAAAAAAAAAAA' }))
  return { clock, saved, players, clips, toasts }
}

const open = async ($: Parameters<TestRun>[0], clock: { advance: (ms: number) => Promise<unknown> }) => {
  await $.session.start(START)
  await clock.advance(3000)
  const ui = await $.ui.mount(BAND)
  const him = await $.ui.mount(CELL)
  await ui.press({ key: 'usage-toggle' })
  const boss = async () => (await him.find({ type: 'Client', key: 'boss' }))?.props as { width: number; height: number; props: { isLeaving: boolean; look: { isUltra?: boolean } } } | undefined
  const room = async () => (await ui.find({ type: 'Client', key: 'room' }))?.props.props as { at: string; isArena: boolean; boss: { isLeaving: boolean } | null } | undefined
  return { ui, him, boss, room }
}

describe('the boss', () => {
  test('is as large as there is room for', () => {
    expect(stageOf(20, 80)).toEqual({ scale: 3, width: 42, height: 11 })
    expect(stageOf(10, 80).scale).toBe(2.5)
    expect(stageOf(20, 30).scale).toBe(2)
    expect(stageOf(3, 14)).toEqual({ scale: 1, width: 14, height: 5 })
    expect([grown(0), grown(GROW_LONG), grown(999)]).toEqual([0, 1, 1])
  })

  test('is made of whole boxes, whatever he does', () => {
    const look = { hasBow: true, color: '#D97757', isSitting: false, flag: '', wear: { extras: ['shades'] }, isUltra: true }
    const modes: Mode[] = ['idle', 'sleep', 'think', 'edit', 'run', 'hello', 'ponder', 'juggle', 'wait', 'done', 'error', 'cheer']
    const sound = (rects: readonly (readonly [number, number, number, number, string])[], what: string) => {
      for (const [x, y, w, h, color] of rects) {
        if (![x, y].every(Number.isFinite) || !(w > 0 && h > 0) || !/^#[0-9A-F]{6}([0-9A-F]{2})?$/i.test(color)) throw new Error(`${what}: ${[x, y, w, h, color]}`)
      }
    }
    for (let t = 0; t < 120; t++) {
      for (const mode of modes) sound(body(mode, t, look), mode)
      sound([...aura(t), ...lightning(t)], 'air')
    }
    for (const attack of ATTACKS) for (let at = 0; at < ATTACK_LONG; at++) sound(strikeAt(attack, at).front, attack)
    // Where strikeAt takes his eyes to be.
    expect(body('idle', 4, look).some(([, y, w, h, color]) => y === 15 && w === 2 && h === 2 && color === '#FFF1A8')).toBe(true)
  })

  test('comes at the press of the red button and goes at the next', async ($, on) => {
    const { clock, players } = world(on, 'windows', { isFoldedSmall: true })
    const { ui, him, boss, room } = await open($, clock)
    expect([(await room())?.boss, await ui.find({ type: 'Button', key: 'ultra' })]).toEqual([null, undefined])
    await ui.press({ key: 'spot-ultra' })
    expect(await room()).toMatchObject({ at: 'ultra', isArena: true, boss: { isLeaving: false } })
    expect(await ui.find({ type: 'Button', key: 'song-theme' }) !== undefined).toBe(true)
    expect(players.map(({ song, isOpen }) => [song.split('\\').slice(-2).join('/'), isOpen])).toEqual([['assets/claudes-plan.mp3', true]])

    // Grown, he attacks when clicked, a different way each time.
    type Drawn = Pick<typeof ui & typeof him, 'advance' | 'findAll' | 'pointer'>
    const label = async (from: Drawn, key: string) => (await from.findAll({ type: 'Text', in: key })).map(one => JSON.stringify(one)).join()
    const strikes = async (from: Drawn, key: string, x: number, y: number) => {
      await from.advance(4000)
      expect(await label(from, key)).toContain('CLAUDE ULTRA')
      for (const said of ['LASER!', 'STOMP!', 'ROAR!']) {
        await from.pointer({ type: 'down', x, y, button: 'left', in: key })
        expect(await label(from, key)).toContain(said)
        await from.advance(2000)
      }
    }
    await strikes(ui, 'room', 19, 10)
    // The button beside him does the same, one at a time.
    for (const said of ['LASER!', 'STOMP!']) {
      await ui.press({ key: 'attack' })
      await ui.press({ key: 'attack' })
      expect(await label(ui, 'room')).toContain(said)
      await ui.advance(2000)
    }
    await ui.press({ key: 'attack' })
    await ui.advance(2000)
    // In the open room, too, where the button now leads to his page only.
    await ui.press({ key: 'room-back' })
    expect(await room()).toMatchObject({ at: '', isArena: false, boss: { isLeaving: false } })
    await strikes(ui, 'room', 47, 12)
    await ui.press({ key: 'spot-ultra' })
    expect([(await room())?.at, players.length]).toEqual(['ultra', 1])

    // Folded, he stands beside the prompt, and there is still a way to end it.
    await ui.press({ key: 'usage-toggle' })
    expect([(await boss())?.width, (await boss())?.height, (await boss())?.props.look.isUltra]).toEqual([42, 11, true])
    await strikes(him, 'boss', 20, 6)
    expect(await ui.find({ type: 'Client', key: 'volume' }) !== undefined).toBe(true)
    await ui.press({ key: 'ultra' })
    expect([players[0]?.isOpen, (await boss())?.props.isLeaving]).toEqual([false, true])
    await clock.advance(1500)
    expect(await boss()).toBe(undefined)
    expect(await him.find({ type: 'Client', key: 'buddy' }) !== undefined).toBe(true)
    // The room is as it was, with nothing left of it.
    await ui.press({ key: 'usage-toggle' })
    expect(await room()).toMatchObject({ at: '', boss: null })
    expect(await ui.find({ type: 'Client', key: 'volume' })).toBe(undefined)
  })
})

describe('his music', () => {
  test('gets louder and softer while it plays, and stays so', async ($, on) => {
    const { clock, players, saved } = world(on, 'windows', { sound: { volume: 0.8 } })
    const { ui } = await open($, clock)
    await ui.press({ key: 'spot-ultra' })
    await ui.resize({ columns: 40, rows: 1, in: 'volume' })
    await ui.pointer({ type: 'down', x: 9, y: 0, button: 'left', in: 'volume' })
    await ui.pointer({ type: 'move', x: 29, y: 0, in: 'volume' })
    // Not for good before it is let go.
    expect((saved.sound as { volume: number }).volume).toBe(0.8)
    await ui.pointer({ type: 'up', x: 29, y: 0, button: 'left', in: 'volume' })
    expect(players.length).toBe(1)
    // What the ear hears as half as loud is far less than half of it.
    expect(players[0]?.gains[0]).toBe(0.64)
    expect(players[0]?.gains.at(-1)).toBe(0.5625)
    expect(saved.sound).toEqual({ volume: 0.75, song: '', tune: 'plan' })

    await ui.press({ key: 'mute' })
    expect([players[0]?.gains.at(-1), (saved.sound as { volume: number }).volume]).toEqual([0, 0])
    await ui.press({ key: 'mute' })
    expect(players[0]?.gains.at(-1)).toBe(0.5625)
    // The theme, louder by nature, is turned down to where the other one is.
    await ui.press({ key: 'song-theme' })
    expect([players.length, players[0]?.isOpen, players[1]?.song.endsWith('ultra.wav'), players[1]?.gains[0]]).toEqual([2, false, true, 0.3094])
    expect(saved.sound).toEqual({ volume: 0.75, song: '', tune: 'theme' })
  })

  test("is the person's own song, once they say where it is", async ($, on) => {
    const { clock, players, saved, toasts } = world(on, 'windows')
    const { ui } = await open($, clock)
    await ui.press({ key: 'spot-ultra' })
    await ui.press({ key: 'song-own' })
    expect([toasts.at(-1), players.length]).toEqual(['Path to your song (mp3, m4a, wav)', 1])
    await ui.input({ key: 'song', text: 'C:\\Music\\nothing.mp3' })
    expect([toasts.at(-1), players.length]).toEqual(['There is no mp3, m4a or wav file at that path.', 1])
    // As Windows copies a path.
    await ui.input({ key: 'song', text: '"C:\\Music\\My song.mp3"' })
    expect(players.map(({ song, isOpen }) => [song.endsWith('claudes-plan.mp3') ? 'plan' : song, isOpen])).toEqual([['plan', false], ['C:\\Music\\My song.mp3', true]])
    expect(saved.sound).toEqual({ volume: 0.3, song: 'C:\\Music\\My song.mp3', tune: 'own' })

    // What cannot be played gives way to the theme.
    players[1]?.end?.(3)
    await clock.advance(10)
    expect([toasts.at(-1), players.length, players[2]?.song.endsWith('ultra.wav')]).toEqual(['That song could not be played.', 3, true])
  })

  test('is silent when a session starts, whatever was before', async ($, on) => {
    const { clock, players, clips } = world(on, 'windows', { sound: { phase: 'on', volume: 1, song: 'C:\\Music\\My song.mp3', tune: 'own' } })
    const { boss } = await open($, clock)
    expect([await boss(), players.length, clips.length]).toEqual([undefined, 0, 0])
  })

  test("is played by the engine where that has a player, and starts anew for another volume", async ($, on) => {
    const { clock, players, clips } = world(on, 'macos', { sound: { volume: 0.5, song: '/music/mine.m4a', isOwn: true } })
    const { ui } = await open($, clock)
    await ui.press({ key: 'spot-ultra' })
    await clock.advance(10)
    expect([players.length, clips.length, clips[0]?.clip, clips[0]?.gain]).toEqual([0, 1, { base64: 'AAAAAAAAAAAA', mime: 'audio/mp4' }, 0.25])
    await ui.press({ key: 'mute' })
    await clock.advance(10)
    expect([clips.length, clips[1]?.gain]).toEqual([2, 0])
    await ui.press({ key: 'song-theme' })
    await clock.advance(10)
    expect(clips[2]?.clip).toEqual({ asset: 'assets/ultra.wav' })
    await ui.press({ key: 'song-plan' })
    await clock.advance(10)
    expect(clips[3]?.clip).toEqual({ asset: 'assets/claudes-plan.mp3' })
  })

  test('knows a file however its path is written', () => {
    expect([pathOf(' "C:\\a b.mp3" '), pathOf("'/x/y.wav'"), pathOf('/x.m4a')]).toEqual(['C:\\a b.mp3', '/x/y.wav', '/x.m4a'])
    expect([kindOf('a.MP3'), kindOf('a.b.wav'), kindOf('a.exe'), kindOf('mp3')]).toEqual(['audio/mpeg', 'audio/wav', undefined, undefined])
    expect([nameOf('C:\\Music\\My song.v2.mp3'), nameOf('/x/y')]).toEqual(['My song.v2', 'y'])
  })
})

test('the boss has words in every language', () => {
  const long = (value: unknown): string[] => (typeof value === 'string' ? [value] : Object.values(value as object).flatMap(long))
  const count = long(LANGUAGES[0]?.words.boss).length
  for (const { id, words } of LANGUAGES) {
    const said = long(words.boss)
    if (said.length !== count || said.some(text => text.trim() === '')) throw new Error(id)
    // On the bar over him, where he is smallest.
    if (Object.values(words.boss.attacks).some(text => text.length > 14)) throw new Error(`${id}: too long`)
  }
})
