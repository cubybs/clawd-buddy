import type { ClientModule } from 'claude-code'

import type { Game } from '../types'
import { body, shift } from './figure'
import type { Look } from './figure'
import { GROUND, HURDLES, RUNNER, STEP_MS, TALL, begin, fieldOf, jump, lineOf, newDuel, newRain, newRun, place, runScore, steer, stepDuel, stepRain, stepRun } from './games'
import type { Drop, Duel, Hurdle, Rain, Run } from './games'
import { PET_TALL, PET_WIDE, petAt } from './pets'
import type { Rect } from './wardrobe'

// Draws his games and hears the clicks and keys; their rules are in games.ts.

export type GameProps = {
  game: Game
  look: Look
  pet: { kind: string; color: string } | null
  best: number
  // How tall it is, in lines.
  rows: number
  words: Record<'start' | 'again' | 'score' | 'best' | 'yours' | 'his' | 'youWon' | 'heWon' | 'draw', string>
}
export type Scored = { game: Game; score: number }
type State = { game: Game; run: Run; rain: Rain; duel: Duel }

const DARK = '#141413'
const GOLD = '#E9B93A'
const PINK = '#E0647E'
const BLUE = '#4E93E0'
const CLAY = '#D97757'
const HAZE = '#80808024'
const SOIL = '#80808070'
// A line is 20 px, a column 8.4: what a pixel of the game is in both.
const LINE = 20
const COLUMN = 8.4

const fresh = (game: Game, seed: number): State => ({ game, run: newRun(seed), rain: newRain(seed), duel: newDuel(seed) })
const scaled = (rects: readonly Rect[], by: number): Rect[] => rects.map(([x, y, w, h, c]): Rect => [x * by, y * by, w * by, h * by, c])
const around = (n: number, size: number) => ((n % size) + size) % size

const coin: Rect[] = [[1, 0, 4, 6, GOLD], [0, 1, 6, 4, GOLD], [2, 1, 1, 4, '#FBE7A6'], [3, 1, 1, 4, '#B98A22']]
const gem: Rect[] = [[1, 0, 6, 2, '#7FD6E8'], [0, 2, 8, 2, '#3FA7D6'], [1, 4, 6, 1, '#3FA7D6'], [2, 5, 4, 1, '#7FD6E8'], [3, 6, 2, 1, '#3FA7D6'], [2, 1, 2, 2, '#E3FAFF']]
const bug = (t: number): Rect[] => {
  const b = t % 4 < 2 ? 0 : 1
  return [
    ...[1, 4, 7].map((x, i): Rect => [x, 4, 1, i % 2 === b ? 2 : 1, '#8E2F2A']),
    [2, 0, 5, 1, '#C9453F'], [1, 1, 7, 4, '#C9453F'], [0, 2, 1, 2, '#8E2F2A'], [4, 1, 1, 3, '#8E2F2A'], [2, 2, 1, 1, '#F5F4EE'], [6, 2, 1, 1, '#8E2F2A'],
  ]
}
const warning: Rect[] = [
  [5, 0, 1, 2, GOLD], [4, 2, 3, 2, GOLD], [3, 4, 5, 2, GOLD], [2, 6, 7, 2, GOLD], [1, 8, 9, 2, GOLD], [0, 10, 11, 2, GOLD], [5, 4, 1, 4, DARK], [5, 9, 1, 1, DARK],
]
const heart = (x: number, y: number, color: string): Rect[] => [[x, y, 2, 1, color], [x + 3, y, 2, 1, color], [x, y + 1, 5, 1, color], [x + 1, y + 2, 3, 1, color], [x + 2, y + 3, 1, 1, color]]

const drawRun = ({ phase, t, up, far, things }: Run, wide: number, look: Look, pet: GameProps['pet']): Rect[] => {
  // His pet comes after him, and hops over whatever is in its way.
  const lag = RUNNER - 21
  const hopOver = ({ kind, x }: Hurdle) => (kind === 'token' ? 0 : 16 * (1 - ((x + HURDLES[kind][0] / 2 - lag - PET_WIDE / 2) / 24) ** 2))
  const petUp = phase === 'play' ? Math.max(0, ...things.map(hopOver)) : 0
  const pose = phase === 'over' ? 'error' : phase === 'ready' ? 'idle' : 'run'
  return [
    ...[0, 1, 2, 3, 4].map((i): Rect => [around(i * 71 + 30 - far * 0.2, wide + 40) - 24, 10 + ((i * 13) % 24), 16 + (i % 3) * 5, 5, HAZE]),
    [0, GROUND, wide, 1, SOIL],
    ...Array.from({ length: Math.ceil(wide / 17) }, (_, i): Rect => [around(i * 17 + (i % 3) * 5 - far, wide + 8) - 6, GROUND + 3 + (i % 2) * 2, 2 + (i % 3), 1, HAZE]),
    ...things.flatMap(({ kind, x, up: over }) => shift(kind === 'bug' ? bug(t) : kind === 'error' ? warning : coin, x, GROUND - over - HURDLES[kind][1])),
    ...(pet ? shift(petAt(pet.kind, pet.color, phase === 'play' ? 'running' : 'awake', t), lag, GROUND - PET_TALL - petUp) : []),
    ...shift(body(pose, t, look), RUNNER - 12, GROUND - 28 - up),
  ]
}

const DROPS = { token: coin, gem, bug: bug(0) } as const
const drawRain = ({ phase, t, x, lives, hurt, drops }: Rain, wide: number, look: Look, pet: GameProps['pet']): Rect[] => {
  const field = fieldOf(wide)
  const left = (wide - field) / 2
  // Whoever catches is 24 wide: his pet twice as large, or else he himself.
  const who = pet ? shift(scaled(petAt(pet.kind, pet.color, phase === 'play' ? 'running' : 'awake', t), 2), x - PET_WIDE, GROUND - PET_TALL * 2)
    : shift(body(phase === 'over' ? 'error' : 'run', t, look), x - 20, GROUND - 28)
  return [
    ...(left > 2 ? [[left - 1, 0, 1, GROUND, HAZE], [left + field, 0, 1, GROUND, HAZE]] as const : []),
    [left, GROUND, field, 1, SOIL],
    ...shift(drops.flatMap(({ kind, x: at, y }: Drop) => shift(DROPS[kind], at - 3, y)), left, 0),
    ...(hurt % 4 > 1 ? [] : shift(who, left, 0)),
    ...[0, 1, 2].flatMap(i => heart(left + 4 + i * 8, 4, i < lives ? PINK : SOIL)),
  ]
}

// The board, and him beside it, as large as there is room for.
const SQUARE = 21
const PITCH = 23.5
const BOARD = PITCH * 2 + SQUARE
const TOP = 5
const duelAt = (wide: number) => {
  const by = wide < 150 ? 1.5 : 2
  const room = Math.max(24 * by, 46)
  const gap = Math.min(24, Math.max(3, wide - BOARD - room - 6))
  return { by, room, left: Math.max(1, (wide - BOARD - gap - room) / 2), side: Math.max(1, (wide - BOARD - gap - room) / 2) + BOARD + gap }
}
const cross: Rect[] = [0, 1, 2, 3, 4].flatMap((i): Rect[] => [[4 + i * 2.5, 4 + i * 2.5, 3, 3, BLUE], [14 - i * 2.5, 4 + i * 2.5, 3, 3, BLUE]])
const ring: Rect[] = [[7, 3, 7, 3, CLAY], [7, 15, 7, 3, CLAY], [3, 7, 3, 7, CLAY], [15, 7, 3, 7, CLAY], [5, 5, 3, 3, CLAY], [13, 5, 3, 3, CLAY], [5, 13, 3, 3, CLAY], [13, 13, 3, 3, CLAY]]

const drawDuel = ({ t, board, turn, result }: Duel, wide: number, look: Look): Rect[] => {
  const { by, room, left, side } = duelAt(wide)
  const line = lineOf(board) ?? []
  const pose = result === 'won' ? 'error' : result === 'lost' ? 'done' : turn === 2 ? 'ponder' : 'idle'
  return [
    ...board.flatMap((mark, i): Rect[] => {
      const x = left + (i % 3) * PITCH
      const y = TOP + Math.floor(i / 3) * PITCH
      return [[x, y, SQUARE, SQUARE, line.includes(i) ? '#E9B93A66' : '#80808029'], ...shift(mark === 1 ? cross : mark === 2 ? ring : [], x, y)]
    }),
    ...shift(scaled(shift(body(pose, t, look), -20, -28), by), side + room / 2, 62),
  ]
}

const Arcade: ClientModule<GameProps, State> = ({ game, look: worn, pet, best, rows, words }, surface) => {
  const { Box, Text } = surface.elements
  const across = (rows * LINE) / TALL / COLUMN
  const down = rows / TALL
  const wide = surface.columns / across
  const look: Look = { ...worn, isSitting: false, flag: '' }

  if (surface.state === undefined) {
    surface.setState(fresh(game, 1))
    let ticks = 0
    surface.every(STEP_MS, () => {
      const now = surface.state
      if (now === undefined || !surface.isWindowFocused || surface.columns === 0) return
      const room = surface.columns / ((surface.rows * LINE) / TALL / COLUMN)
      const isPlaying = now[now.game === 'rain' ? 'rain' : 'run'].phase === 'play' && now.game !== 'duel'
      // At rest a third of the pictures will do.
      if (!isPlaying && ++ticks % 3 > 0) return
      if (now.game === 'duel') surface.setState({ ...now, duel: stepDuel(now.duel) })
      else if (now.game === 'run') {
        const run = stepRun(now.run, room)
        surface.setState({ ...now, run })
        if (isPlaying && run.phase === 'over') surface.post({ game: 'run', score: runScore(run) } satisfies Scored)
      } else {
        const rain = stepRain(now.rain, room)
        surface.setState({ ...now, rain })
        if (isPlaying && rain.phase === 'over') surface.post({ game: 'rain', score: rain.score } satisfies Scored)
      }
    })
  } else if (surface.state.game !== game) surface.setState(fresh(game, surface.state.run.seed + 1))

  const state = surface.state?.game === game ? surface.state : fresh(game, 1)

  const put = (now: State, at: number | undefined) => {
    const duel = place(now.duel, at)
    if (duel === now.duel) return
    surface.setState({ ...now, duel })
    if (duel.result === 'won' && now.duel.result === undefined) surface.post({ game: 'duel', score: 1 } satisfies Scored)
  }
  const press = (now: State) => {
    if (now.game === 'run') surface.setState({ ...now, run: jump(now.run) })
    else if (now.game === 'rain') surface.setState({ ...now, rain: begin(now.rain) })
    else put(now, undefined)
  }

  // Set at every call, so that both measure by the room there now is.
  surface.onPointer(e => {
    const now = surface.state
    if (now === undefined || now.game !== game || (e.type !== 'down' && e.type !== 'move')) return
    const x = (e.fine?.x ?? e.x + 0.5) / across
    const y = (e.fine?.y ?? e.y + 0.5) / down
    if (game === 'rain') {
      const rain = steer(now.rain, x - (wide - fieldOf(wide)) / 2, wide)
      surface.setState({ ...now, rain: e.type === 'down' ? begin(rain) : rain })
    } else if (e.type === 'down') {
      if (game === 'run') press(now)
      else {
        const column = Math.floor((x - duelAt(wide).left) / PITCH)
        const row = Math.floor((y - TOP) / PITCH)
        put(now, column >= 0 && column < 3 && row >= 0 && row < 3 ? row * 3 + column : undefined)
      }
    }
  })
  surface.onKey(({ key }) => {
    const now = surface.state
    if (now === undefined || now.game !== game) return
    if (/^( |space|return|enter|up)$/.test(key)) press(now)
    else if (game === 'rain' && (key === 'left' || key === 'right')) surface.setState({ ...now, rain: steer(now.rain, now.rain.to + (key === 'left' ? -18 : 18), wide) })
    else if (game === 'duel' && /^[1-9]$/.test(key)) put(now, Number(key) - 1)
  })

  if (surface.columns === 0) return <Box height={rows} />

  const rects = game === 'run' ? drawRun(state.run, wide, look, pet) : game === 'rain' ? drawRain(state.rain, wide, look, pet) : drawDuel(state.duel, wide, look)
  const phase = game === 'run' ? state.run.phase : state.rain.phase
  const score = game === 'run' ? runScore(state.run) : state.rain.score
  const { duel } = state
  const { side, room } = duelAt(wide)
  const said = duel.result === 'won' ? words.youWon : duel.result === 'lost' ? words.heWon : duel.result === 'draw' ? words.draw : duel.turn === 1 ? words.yours : words.his

  return (
    <Box width="100%" height={rows}>
      {rects.flatMap(([x, y, broad, high, color]) => {
        // Nothing sticks out of the panel.
        const left = Math.max(0, x)
        const top = Math.max(0, y)
        const wideNow = Math.min(wide, x + broad) - left
        const tall = Math.min(TALL, y + high) - top
        return wideNow <= 0 || tall <= 0 ? [] : [<Box position="absolute" left={left * across} top={top * down} width={wideNow * across} height={tall * down} backgroundColor={color} />]
      })}
      {game === 'duel' ? [
        <Box position="absolute" left={(side - 6) * across} top={0.2} width={(room + 12) * across} justifyContent="center">
          <Text weight="semibold" color="text" tabular>{`${duel.won} : ${duel.lost}`}</Text>
        </Box>,
        <Box position="absolute" left={(side - 6) * across} top={64 * down} width={(room + 12) * across} flexDirection="column" alignItems="center">
          <Text weight="semibold" color="text" wrap="truncate-end">{said}</Text>
          {duel.result ? <Text size="caption" color="inactive" wrap="truncate-end">{words.again}</Text> : null}
        </Box>,
      ] : [
        <Box position="absolute" right={0.6} top={0.2} gap={1.4}>
          <Text size="footnote" color="text" weight="semibold" tabular>{`${words.score} ${score}`}</Text>
          <Text size="footnote" color="inactive" tabular>{`${words.best} ${Math.max(best, phase === 'over' ? score : 0)}`}</Text>
        </Box>,
        phase === 'play' ? null : (
          <Box position="absolute" left={0} right={0} top={rows * 0.3} justifyContent="center">
            <Box paddingX={1.4} paddingY={0.3} backgroundColor={DARK}>
              <Text weight="semibold" color="#F5F4EE" wrap="truncate-end">{phase === 'over' ? `${words.score}: ${score} · ${words.again}` : words.start}</Text>
            </Box>
          </Box>
        ),
      ]}
    </Box>
  )
}

export default Arcade
