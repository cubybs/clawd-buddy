import type { ClientModule } from 'claude-code'

import type { Mode } from '../types'

// Drawn on a 42 by 22 pixel grid, laid over 16 by 4 character cells.
const PX = 16 / 42
const PY = 4 / 22

const SKIN = '#D97757'
const DARK = '#1F1E1D'
const PAPER = '#F5F0E8'
const GRAY = '#8A8780'
const GOLD = '#E5B94E'
const GREEN = '#7BC47F'
const RED = '#D9534F'
const PINK = '#E0647E'

type Rect = readonly [x: number, y: number, w: number, h: number, color: string]

const EYES: Rect[] = [[15, 12, 1, 2, DARK], [22, 12, 1, 2, DARK]]
const SHUT: Rect[] = [[14, 13, 2, 1, DARK], [22, 13, 2, 1, DARK]]
const WIDE: Rect[] = [[14, 11, 2, 3, DARK], [22, 11, 2, 3, DARK]]
const CROSS: Rect[] = [14, 21].flatMap((x): Rect[] => [
  [x, 11, 1, 1, DARK], [x + 2, 11, 1, 1, DARK], [x + 1, 12, 1, 1, DARK],
  [x, 13, 1, 1, DARK], [x + 2, 13, 1, 1, DARK],
])

const shift = (rects: readonly Rect[], dx: number, dy: number) =>
  rects.map(([x, y, w, h, c]): Rect => [x + dx, y + dy, w, h, c])

const ORBIT = [[10, 8], [12, 4], [16, 2], [20, 2], [24, 4], [26, 8]] as const

const props = (mode: Mode, t: number): Rect[] => {
  const flip = t % 4 < 2 ? 0 : 1
  const sway = [0, 1, 2, 3, 3, 2, 1, 0][t % 8] ?? 0

  switch (mode) {
    case 'think':
      return [
        [27, 8, 1, 1, GRAY], [28, 5, 2, 2, GRAY], [30, 0, 11, 5, PAPER],
        ...[0, 1, 2].filter(i => i <= Math.floor(t / 3) % 4).map((i): Rect => [32 + i * 3, 2, 1, 1, DARK]),
      ]
    case 'edit':
      return [[13, 15, 12, 5, '#6B6862'], [18, 17, 2, 1, PAPER], [11, 20, 16, 1, GRAY]]
    case 'run':
      return [
        [30, 5, 11, 9, GRAY], [31, 6, 9, 7, DARK],
        [32, 7, 1, 1, GREEN], [33, 8, 1, 1, GREEN], [32, 9, 1, 1, GREEN],
        ...(t % 8 < 4 ? [[35, 10, 3, 1, GREEN] as const] : []),
      ]
    case 'read':
      return shift([[29, 8, 7, 6, GRAY], [30, 9, 5, 4, '#BFD9E8'], [36, 14, 2, 2, GRAY]], sway, 0)
    case 'juggle':
      return ['#6A9BCC', GREEN, GOLD].map((c, i): Rect => {
        const [x, y] = ORBIT[(t + i * 2) % 6] ?? ORBIT[0]
        return [x, y, 2, 2, c]
      })
    case 'wait':
      return shift([
        [14, 1, 10, 6, PAPER], [15, 2, 1, 1, GRAY], [16, 3, 1, 1, GRAY],
        [17, 4, 4, 1, GRAY], [21, 3, 1, 1, GRAY], [22, 2, 1, 1, GRAY],
      ], 0, flip)
    case 'done':
      return [[6, 4], [32, 3], [4, 12], [35, 11]].flatMap(([x = 0, y = 0], i): Rect[] =>
        (t + i * 2) % 8 < 5 ? [[x, y - 1, 1, 3, GOLD], [x - 1, y, 3, 1, GOLD]] : [])
    case 'error':
      return flip ? [] : [[31, 4, 2, 5, RED], [31, 10, 2, 2, RED]]
    case 'poke':
      return [[30, 4, 2, 1, PINK], [33, 4, 2, 1, PINK], [30, 5, 5, 1, PINK], [31, 6, 3, 1, PINK], [32, 7, 1, 1, PINK]]
    case 'sweep':
      return shift([[32, 6, 1, 11, '#9C7A54'], [30, 17, 5, 2, GOLD], [29, 19, 7, 2, GOLD]], sway, 0)
    default:
      return []
  }
}

const body = (mode: Mode, t: number): Rect[] => {
  const flip = t % 4 < 2 ? 0 : 1
  const tap = /^(edit|juggle|done)$/.test(mode) ? flip : 0
  const step = mode === 'run' ? flip : 0
  const eyes =
    mode === 'sleep' || mode === 'done' ? SHUT
    : mode === 'wait' || mode === 'poke' ? WIDE
    : mode === 'error' ? CROSS
    : t % 40 === 0 ? SHUT
    : EYES
  const dx = mode === 'error' ? (t % 2 ? 1 : -1) : 0
  const dy =
    mode === 'done' ? -([0, 2, 4, 2][t % 4] ?? 0)
    : mode === 'wait' ? -flip
    : mode === 'poke' ? flip
    : 0

  // Limbs run under the body so no seam shows where they meet.
  return shift([
    [9, 13 - tap, 5, 2, SKIN],
    [24, 13 - (tap ? 0 : /^(edit|juggle|done)$/.test(mode) ? 1 : 0), 5, 2, SKIN],
    [13, 17, 1, 4 - step, SKIN], [16, 17, 1, 3 + step, SKIN],
    [21, 17, 1, 4 - step, SKIN], [24, 17, 1, 3 + step, SKIN],
    [12, 9, 14, 10, SKIN],
    ...eyes,
  ], dx, dy)
}

type State = { t: number; isHovered: boolean }

const Buddy: ClientModule<{ mode: Mode; words: string }, State> = ({ mode, words }, surface) => {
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
    <Box width={16} height={4}>
      {[...body(mode, state.t), ...props(mode, state.t)].map(([x, y, wide, tall, color]) => (
        <Box position="absolute" left={x * PX} top={y * PY} width={wide * PX} height={tall * PY} backgroundColor={color} />
      ))}
      {mode === 'sleep' && (
        <Box position="absolute" left={11} top={state.t % 16 < 8 ? 0.6 : 0.2}>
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
