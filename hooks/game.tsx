import type { ClientModule } from 'claude-code'

import type { Game } from '../types'
import { body, shift } from './figure'
import type { Look } from './figure'
import { GROUND, PET_AT, RUNNER, STEP_MS, TALL, TOKEN, jump, lineOf, newDuel, newRun, place, runScore, spanOf, stepDuel, stepRun } from './games'
import type { Duel, Hurdle, Run } from './games'
import { PET_TALL, PET_WIDE, petAt } from './pets'
import { rivalOf, rivalRects } from './rivals'
import type { Rect } from './wardrobe'

// Draws his games and hears the clicks and keys; their rules are in games.ts.

export type GameProps = {
  game: Game
  look: Look
  pet: { kind: string; color: string } | null
  // His pet fetches the tokens he misses.
  isHelped: boolean
  best: number
  // How tall it is, in lines.
  rows: number
  words: Record<'start' | 'again' | 'score' | 'best' | 'yours' | 'his' | 'youWon' | 'heWon' | 'draw', string>
  // What is said of each he ran into.
  hits: Record<string, string>
}
export type Scored = { game: Game; score: number }
type State = { game: Game; run: Run; duel: Duel; isHelped?: boolean }

const DARK = '#141413'
const GOLD = '#E9B93A'
const BLUE = '#4E93E0'
const CLAY = '#D97757'
const HAZE = '#80808024'
const SOIL = '#80808070'
// A line is 20 px, a column 8.4: what a pixel of the game is in both.
const LINE = 20
const COLUMN = 8.4
// How wide a name is given, in columns.
const TAG = 9

const fresh = (game: Game, seed: number): State => ({ game, run: newRun(seed), duel: newDuel(seed) })
const scaled = (rects: readonly Rect[], by: number): Rect[] => rects.map(([x, y, w, h, c]): Rect => [x * by, y * by, w * by, h * by, c])
const around = (n: number, size: number) => ((n % size) + size) % size

const coin: Rect[] = [[1, 0, 4, 6, GOLD], [0, 1, 6, 4, GOLD], [2, 1, 1, 4, '#FBE7A6'], [3, 1, 1, 4, '#B98A22']]
const drawRun = ({ phase, t, up, far, things }: Run, wide: number, look: Look, pet: GameProps['pet'], isHelped: boolean): Rect[] => {
  // His pet comes after him, and hops over whatever is in its way.
  const lag = PET_AT
  const hopOver = ({ kind, x }: Hurdle) => (kind === 'token' ? (isHelped && x < RUNNER ? 20 : 0) : 22 * (1 - ((x + spanOf(kind)[0] / 2 - lag - PET_WIDE / 2) / 26) ** 2))
  const petUp = phase === 'play' ? Math.max(0, ...things.map(hopOver)) : 0
  const pose = phase === 'over' ? 'error' : phase === 'ready' ? 'idle' : 'run'
  return [
    ...[0, 1, 2, 3, 4].map((i): Rect => [around(i * 71 + 30 - far * 0.2, wide + 40) - 24, 10 + ((i * 13) % 24), 16 + (i % 3) * 5, 5, HAZE]),
    [0, GROUND, wide, 1, SOIL],
    ...Array.from({ length: Math.ceil(wide / 17) }, (_, i): Rect => [around(i * 17 + (i % 3) * 5 - far, wide + 8) - 6, GROUND + 2, 2 + (i % 3), 1, HAZE]),
    ...(pet ? shift(petAt(pet.kind, pet.color, phase === 'play' ? 'running' : 'awake', t), lag, GROUND - PET_TALL - petUp) : []),
    ...shift(body(pose, t, look), RUNNER - 12, GROUND - 28 - up),
    // Before him, so that one sees who it was.
    ...things.flatMap(({ kind, x, up: over }) => (kind === 'token' ? shift(coin, x, GROUND - over - TOKEN)
      // They bob as they come.
      : shift(rivalRects(kind), x, GROUND - spanOf(kind)[1] - (phase === 'play' && around(x, 14) < 7 ? 1 : 0)))),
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

const Arcade: ClientModule<GameProps, State> = ({ game, look: worn, pet, isHelped, best, rows, words, hits }, surface) => {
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
      const isPlaying = now.game === 'run' && now.run.phase === 'play'
      // At rest a third of the pictures will do.
      if (!isPlaying && ++ticks % 3 > 0) return
      if (now.game === 'duel') surface.setState({ ...now, duel: stepDuel(now.duel) })
      else {
        const run = stepRun(now.run, room, now.isHelped)
        surface.setState({ ...now, run })
        if (isPlaying && run.phase === 'over') surface.post({ game: 'run', score: runScore(run) } satisfies Scored)
      }
    })
  } else if (surface.state.game !== game) surface.setState({ ...fresh(game, surface.state.run.seed + 1), isHelped })
  else if (surface.state.isHelped !== isHelped) surface.setState({ ...surface.state, isHelped })

  const state = surface.state?.game === game ? surface.state : fresh(game, 1)

  const put = (now: State, at: number | undefined) => {
    const duel = place(now.duel, at)
    if (duel === now.duel) return
    surface.setState({ ...now, duel })
    if (duel.result === 'won' && now.duel.result === undefined) surface.post({ game: 'duel', score: 1 } satisfies Scored)
  }
  const press = (now: State) => {
    if (now.game === 'run') surface.setState({ ...now, run: jump(now.run) })
    else put(now, undefined)
  }

  // Set at every call, so that both measure by the room there now is.
  surface.onPointer(e => {
    const now = surface.state
    if (now === undefined || now.game !== game || e.type !== 'down') return
    if (game === 'run') return press(now)
    const column = Math.floor(((e.fine?.x ?? e.x + 0.5) / across - duelAt(wide).left) / PITCH)
    const row = Math.floor(((e.fine?.y ?? e.y + 0.5) / down - TOP) / PITCH)
    put(now, column >= 0 && column < 3 && row >= 0 && row < 3 ? row * 3 + column : undefined)
  })
  surface.onKey(({ key }) => {
    const now = surface.state
    if (now === undefined || now.game !== game) return
    if (/^( |space|return|enter|up)$/.test(key)) press(now)
    else if (game === 'duel' && /^[1-9]$/.test(key)) put(now, Number(key) - 1)
  })

  if (surface.columns === 0) return <Box height={rows} />

  const rects = game === 'run' ? drawRun(state.run, wide, look, pet, isHelped) : drawDuel(state.duel, wide, look)
  const { duel, run } = state
  const { phase } = run
  const score = runScore(run)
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
        // Who it is stands below the ground, and goes along.
        ...run.things.map(({ kind, x }) => {
          if (kind === 'token') return null
          const center = (x + spanOf(kind)[0] / 2) * across
          return center < TAG / 2 || center > surface.columns - TAG / 2 ? null : (
            <Box position="absolute" left={center - TAG / 2} top={(GROUND + 1.4) * down} width={TAG} justifyContent="center">
              <Text size="caption" color="inactive" wrap="truncate-end">{rivalOf(kind).name}</Text>
            </Box>
          )
        }),
        phase === 'play' ? null : (
          <Box position="absolute" left={0} right={0} top={rows * 0.3} justifyContent="center">
            <Box flexDirection="column" alignItems="center" paddingX={1.4} paddingY={0.3} backgroundColor={DARK}>
              <Text weight="semibold" color="#F5F4EE" wrap="truncate-end">{phase === 'over' ? hits[run.by ?? ''] ?? `${words.score}: ${score}` : words.start}</Text>
              {phase === 'over' ? <Text size="footnote" color="#B5B3A9" wrap="truncate-end">{`${words.score}: ${score} · ${words.again}`}</Text> : null}
            </Box>
          </Box>
        ),
      ]}
    </Box>
  )
}

export default Arcade
