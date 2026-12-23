import type { ClientModule } from 'claude-code'

import type { Mode } from '../types'

// Measured off the app's own mascot, two pixels here to one of its: a body 8 by
// 6, square eyes one in from the corners, arms 2 by 2, legs 1 by 2.
// A 48 by 28 grid over 14 by 3 character cells keeps the pixels near square.
const COLUMNS = 14
const ROWS = 3
const PX = COLUMNS / 48
const PY = ROWS / 28

const DARK = '#141413'
const PAPER = '#F5F4EE'
const GRAY = '#A8A69C'
const GOLD = '#E5B94E'
const GREEN = '#7BC47F'
const RED = '#C9453F'
const PINK = '#E0647E'
const BLUE = '#6A9BCC'
const BROWN = '#9C7A54'

// The color, two fifths of the way to black: his feet in front of him.
const shade = (color: string) =>
  `#${[1, 3, 5].map(i => Math.round(parseInt(color.slice(i, i + 2), 16) * 0.6).toString(16).padStart(2, '0')).join('')}`

type Rect = readonly [x: number, y: number, w: number, h: number, color: string]

const shift = (rects: readonly Rect[], dx: number, dy: number) =>
  rects.map(([x, y, w, h, c]): Rect => [x + dx, y + dy, w, h, c])

const ORBIT = [[9, 11], [12, 6], [17, 3], [21, 3], [26, 6], [29, 11]] as const

const beat = (t: number) => (t % 4 < 2 ? 0 : 1)
const hop = (t: number) => [0, 1, 2, 1][t % 4] ?? 0

const envelope: Rect[] = [
  [19, 0, 14, 9, GRAY], [20, 1, 12, 7, PAPER],
  [21, 2, 1, 1, GRAY], [22, 3, 2, 1, GRAY], [24, 4, 1, 1, GRAY],
  [30, 2, 1, 1, GRAY], [28, 3, 2, 1, GRAY], [27, 4, 1, 1, GRAY],
  [25, 3, 2, 2, RED],
]

// A helper for each subagent at work: a half-size mascot running on the spot.
const SLOTS = [[0, BLUE], [32, GREEN], [40, GOLD]] as const

const bowAt = (x: number, y: number): Rect[] => [
  [x, y, 2, 4, PINK], [x + 2, y + 1, 1, 2, PINK],
  [x + 5, y + 1, 1, 2, PINK], [x + 6, y, 2, 4, PINK],
  [x + 3, y + 1, 2, 2, '#B83F60'],
]

const helper = (slot: number, t: number): Rect[] => {
  const [x, color] = SLOTS[slot] ?? SLOTS[0]
  const b = beat(t + slot)
  return [
    [x + 1, 20 - b, 6, 6, color], [x, 22 - b, 8, 2, color],
    [x + 1, 25 - b, 1, 3, color], [x + 3, 25 - b, 1, 2 + b, color],
    [x + 4, 25 - b, 1, 3, color], [x + 6, 25 - b, 1, 2 + b, color],
    [x + 2, 21 - b, 1, 1, DARK], [x + 5, 21 - b, 1, 1, DARK],
  ]
}

// Beside a prop there is room for one, to his left; juggling, for all three.
const helpers = (mode: Mode, count: number, t: number): Rect[] =>
  Array.from({ length: Math.min(count, mode === 'juggle' ? 3 : 1) }, (_, i) => helper(i, t)).flat()

const props = (mode: Mode, t: number): Rect[] => {
  const sway = [0, 1, 2, 3, 3, 2, 1, 0][t % 8] ?? 0

  switch (mode) {
    case 'think':
    case 'ponder':
      return [
        [30, 10, 1, 1, GRAY], [31, 7, 2, 2, GRAY], [33, 0, 14, 6, PAPER],
        ...[0, 1, 2].filter(i => i < Math.floor(t / 3) % 4).map((i): Rect => [35 + i * 4, 2, 2, 2, DARK]),
      ]
    case 'edit':
      return [[13, 20, 14, 7, '#6B6862'], [19, 23, 2, 1, PAPER], [11, 27, 18, 1, GRAY]]
    case 'run':
      return [
        [34, 11, 14, 12, GRAY], [35, 12, 12, 10, DARK],
        [36, 14, 1, 1, GREEN], [37, 15, 1, 1, GREEN], [36, 16, 1, 1, GREEN],
        ...(t % 8 < 4 ? [[39, 17, 4, 1, GREEN] as const] : []),
      ]
    case 'read':
      return [
        [32, 22, 16, 1, BROWN], [33, 14, 7, 8, PAPER], [41, 14, 7, 8, PAPER], [40, 13, 1, 10, GRAY],
        ...[16, 18, 20].flatMap((y): Rect[] => [[34, y, 5, 1, GRAY], [42, y, 5, 1, GRAY]]),
        ...(t % 12 < 2 ? [[41, 11, 3, 11, PAPER] as const] : t % 12 < 4 ? [[37, 11, 3, 11, PAPER] as const] : []),
      ]
    case 'web':
      return [
        [37, 9, 6, 12, BLUE], [35, 11, 10, 8, BLUE], [36, 10, 8, 10, BLUE],
        ...[[0, 11], [4, 15], [7, 12]].map(([x = 0, y = 0]): Rect => [36 + ((x + Math.floor(t / 2)) % 7), y, 2, 3, GREEN]),
        [39, 21, 2, 4, GRAY], [36, 25, 8, 1, GRAY],
      ]
    case 'browse': {
      const [x, y] = [[36, 14], [39, 16], [42, 18], [40, 15]][Math.floor(t / 3) % 4] ?? [36, 14]
      return [
        [33, 9, 15, 14, GRAY], [34, 12, 13, 10, PAPER],
        [34, 10, 1, 1, RED], [36, 10, 1, 1, GOLD], [38, 10, 1, 1, GREEN],
        [35, 13, 7, 1, GRAY], [35, 19, 5, 1, GRAY],
        [x ?? 36, y ?? 14, 1, 3, DARK], [(x ?? 36) + 1, (y ?? 14) + 1, 1, 2, DARK], [(x ?? 36) + 2, (y ?? 14) + 2, 1, 1, DARK],
      ]
    }
    case 'test':
      return [
        [34, 8, 13, 16, PAPER],
        ...[0, 1, 2].flatMap((i): Rect[] => [
          [40, 11 + i * 4, 5, 1, GRAY],
          ...(i < Math.floor(t / 4) % 4
            ? [[35, 11 + i * 4, 1, 1, GREEN], [36, 12 + i * 4, 1, 1, GREEN], [37, 11 + i * 4, 1, 1, GREEN], [38, 10 + i * 4, 1, 1, GREEN]] as const
            : [[36, 10 + i * 4, 2, 2, GRAY]] as const),
        ]),
      ]
    case 'plan':
      return [
        [33, 9, 13, 17, BROWN], [34, 11, 11, 14, PAPER], [37, 8, 5, 2, GRAY],
        ...[0, 1, 2, 3].map((i): Rect => [36, 13 + i * 3, i < Math.floor(t / 4) % 5 ? 7 : 1, 1, GRAY]),
        [36 + (t % 4) * 2, 11 + (Math.floor(t / 4) % 5) * 3 - 1, 1, 3, GOLD],
      ]
    case 'install':
      return [
        [38, 5 + (t % 7), 4, 4, GREEN], [36, 9 + (t % 7), 8, 1, GREEN], [37, 10 + (t % 7), 6, 1, GREEN], [39, 11 + (t % 7), 2, 1, GREEN],
        [33, 18, 14, 10, '#B08458'], [39, 18, 2, 10, GOLD], [32, 17, 16, 2, BROWN],
      ]
    case 'git': {
      const lit = Math.floor(t / 3) % 4
      return [
        [36, 9, 1, 16, GRAY], [36, 20, 7, 1, GRAY], [42, 14, 1, 7, GRAY],
        ...[[35, 23], [35, 16], [41, 12], [35, 8]].map(([x = 0, y = 0], i): Rect => [x, y, 3, 3, i === lit ? GOLD : BLUE]),
      ]
    }
    case 'tool':
      return [
        ...(beat(t)
          ? [[39, 10, 2, 12, GRAY], [34, 15, 12, 2, GRAY]] as const
          : [[35, 11, 2, 2, GRAY], [43, 11, 2, 2, GRAY], [35, 19, 2, 2, GRAY], [43, 19, 2, 2, GRAY]] as const),
        [36, 12, 8, 8, GRAY], [39, 15, 2, 2, DARK],
      ]
    case 'hello':
      return [
        [34, 0, 13, 9, PAPER], [33, 9, 2, 1, PAPER],
        [36, 2, 1, 5, DARK], [37, 4, 1, 1, DARK], [38, 2, 1, 5, DARK],
        [40, 2, 1, 5, DARK], [43, 2, 1, 3, RED], [43, 6, 1, 1, RED],
      ]
    case 'search':
      return shift([[34, 10, 7, 7, GRAY], [35, 11, 5, 5, '#BFD9E8'], [41, 17, 2, 2, GRAY], [43, 19, 2, 2, GRAY]], sway, 0)
    case 'juggle':
      return [BLUE, GREEN, GOLD].map((c, i): Rect => {
        const [x, y] = ORBIT[(t + i * 2) % 6] ?? ORBIT[0]
        return [x, y, 2, 2, c]
      })
    case 'wait':
      return shift(envelope, 0, beat(t))
    case 'done':
      return [
        ...shift(envelope, 0, 2 - hop(t)),
        ...[[6, 8], [40, 6], [37, 16]].flatMap(([x = 0, y = 0], i): Rect[] =>
          (t + i * 3) % 8 < 5 ? [[x, y - 1, 1, 3, GOLD], [x - 1, y, 3, 1, GOLD]] : []),
      ]
    case 'error':
      return beat(t) ? [] : [[35, 8, 2, 6, RED], [35, 16, 2, 2, RED]]
    case 'poke':
      return [[34, 7, 2, 1, PINK], [37, 7, 2, 1, PINK], [34, 8, 5, 1, PINK], [35, 9, 3, 1, PINK], [36, 10, 1, 1, PINK]]
    case 'sweep':
      return shift([[36, 10, 1, 13, BROWN], [34, 23, 5, 2, GOLD], [33, 25, 7, 3, GOLD]], sway, 0)
    default:
      return []
  }
}

// Sitting, he is this much lower, and only his feet show, in front of him.
const SEAT = 4

const body = (mode: Mode, t: number, { hasBow, color, isSitting }: Look): Rect[] => {
  const b = beat(t)
  const isTapping = mode === 'edit' || mode === 'juggle'
  // How far the body sinks onto its legs, and the whole of him sideways.
  const sunk = mode === 'sleep' ? 2 + (t % 24 < 12 ? 0 : 1) : mode === 'poke' ? 2 * b : mode === 'idle' && t % 24 < 12 ? 1 : 0
  const sink = isSitting ? SEAT - (sunk > 0 ? 0 : 1) : sunk
  const jump = mode === 'done' ? hop(t) - 1 : 0
  const y = 12 + sink - Math.max(0, jump)
  const dx = mode === 'error' ? (t % 2 ? 1 : -1) : mode === 'ponder' ? [0, 1, 2, 1, 0, -1, -2, -1][Math.floor(t / 2) % 8] ?? 0 : 0
  const step = mode === 'run' || mode === 'ponder' ? b : 0
  // Idle, he glances left, then right, then gives a little wave.
  const spell = mode === 'idle' ? t % 110 : 0
  const glance = spell > 30 && spell < 42 ? -1 : spell > 50 && spell < 62 ? 1 : mode === 'read' ? 1 : 0
  const isWaving = mode === 'hello' || spell > 85
  const left = y + 5 - (isTapping ? 2 * b : 0)
  const right = y + 5 - (isTapping ? 2 - 2 * b : isWaving ? 4 + 2 * b : 0)
  const isHolding = mode === 'done' || mode === 'wait'

  const eye = (x: number): Rect[] =>
    mode === 'sleep' || (mode === 'idle' && t % 40 === 0) ? [[x, y + 3, 2, 1, DARK]]
    : mode === 'error' ? [[x, y + 2, 1, 1, DARK], [x + 1, y + 3, 1, 1, DARK]]
    : mode === 'poke' ? [[x, y + 2, 2, 3, DARK]]
    : [[x, y + 2, 2, 2, DARK]]

  // Limbs run under the body so no seam shows where they meet.
  return shift([
    [8, left, 6, 4, color],
    // The arm under the envelope goes straight up, as the app's own does.
    isHolding ? [24, 8, 4, 8 + sink, color] : [26, right, 6, 4, color],
    ...(isSitting ? [] : [12, 16, 22, 26].map((x, i): Rect => [x, y + 10, 2, 28 - (y + 10) - (i % 2 ? step : 0) - Math.max(0, jump), color])),
    [12, y, 16, 12, color],
    // He kicks his feet in turn, and lets them rest asleep.
    ...(isSitting ? [13, 23].map((x, i): Rect => [x, 25 - Math.max(0, jump) - (mode !== 'sleep' && Math.floor(t / 6) % 2 === i ? 1 : 0), 4, 3, shade(color)]) : []),
    ...eye(14 + glance),
    ...eye(24 + glance),
    ...(hasBow ? bowAt(10, y - 3) : []),
  ], dx, 0)
}

type Look = { hasBow: boolean; color: string; isSitting: boolean }
type State = { t: number; isHovered: boolean }

const Buddy: ClientModule<{ mode: Mode; words: string; helpers: number } & Look, State> = ({ mode, words, helpers: count, ...look }, surface) => {
  const { Box, Text } = surface.elements
  const state = surface.state ?? { t: 1, isHovered: false }

  if (surface.state === undefined) {
    surface.setState(state)
    surface.every(120, () => {
      const now = surface.state
      if (now && surface.isWindowFocused && !surface.isMotionReduced) {
        surface.setState({ ...now, t: now.t + 1 })
      }
    })
    surface.onPointer(e => {
      const now = surface.state
      if (e.type === 'down') surface.post('poke')
      if (now && (e.type === 'enter' || e.type === 'leave')) {
        surface.setState({ ...now, isHovered: e.type === 'enter' })
      }
    })
  }

  return (
    <Box width={COLUMNS} height={ROWS}>
      {[...body(mode, state.t, look), ...props(mode, state.t), ...helpers(mode, count, state.t)].map(([x, y, wide, tall, color]) => (
        <Box position="absolute" left={x * PX} top={y * PY} width={wide * PX} height={tall * PY} backgroundColor={color} />
      ))}
      {mode === 'sleep' && (
        <Box position="absolute" left={9} top={state.t % 16 < 8 ? 0.4 : 0.1}>
          <Text dimColor>zz</Text>
        </Box>
      )}
      {state.isHovered && (
        <Box position="absolute" right={0} top={0} backgroundColor={DARK}>
          <Text color={PAPER} wrap="truncate-end">{words}</Text>
        </Box>
      )}
    </Box>
  )
}

export default Buddy
