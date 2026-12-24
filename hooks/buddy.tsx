import type { ClientModule } from 'claude-code'

import type { Holiday, Mode } from '../types'
import { DARK, asideOf, beat, body, hop, shift } from './figure'
import type { Look } from './figure'
import { bubble } from './flags'
import { DECO_TALL, airOf, decoAt, giftAt } from './holidays'
import { PET_TALL, petAt } from './pets'
import type { Mood } from './pets'
import { CUP } from './sprites'
import { FLAME_TALL, flameAt } from './streak'
import type { Burning } from './streak'
import type { Rect } from './wardrobe'

// A 48 by 28 grid over 14 by 3 character cells keeps the pixels near square.
// What stands to his left has four cells more each: his flame next to him, then
// his pet, then what a holiday brings.
export const COLUMNS = 14
export const SIDE_COLUMNS = 4
const ROWS = 3
const PX = COLUMNS / 48
const SIDE = SIDE_COLUMNS / PX
const PY = ROWS / 28

const PAPER = '#F5F4EE'
const GRAY = '#A8A69C'
const GOLD = '#E5B94E'
const GREEN = '#7BC47F'
const RED = '#C9453F'
const PINK = '#E0647E'
const BLUE = '#6A9BCC'
const BROWN = '#9C7A54'

const ORBIT = [[9, 11], [12, 6], [17, 3], [21, 3], [26, 6], [29, 11]] as const

const envelope: Rect[] = [
  [19, 0, 14, 9, GRAY], [20, 1, 12, 7, PAPER],
  [21, 2, 1, 1, GRAY], [22, 3, 2, 1, GRAY], [24, 4, 1, 1, GRAY],
  [30, 2, 1, 1, GRAY], [28, 3, 2, 1, GRAY], [27, 4, 1, 1, GRAY],
  [25, 3, 2, 2, RED],
]

// A helper for each subagent at work: a half-size mascot running on the spot.
const SLOTS = [[0, BLUE], [32, GREEN], [40, GOLD]] as const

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

const props = (mode: Mode, t: number, aside: number, hello: string): Rect[] => {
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
      return bubble(hello, PAPER, DARK)
    case 'search':
      return shift([[34, 10, 7, 7, GRAY], [35, 11, 5, 5, '#BFD9E8'], [41, 17, 2, 2, GRAY], [43, 19, 2, 2, GRAY]], sway, 0)
    case 'juggle':
      return [BLUE, GREEN, GOLD].map((c, i): Rect => {
        const [x, y] = ORBIT[(t + i * 2) % 6] ?? ORBIT[0]
        return [x, y, 2, 2, c]
      })
    case 'wait':
      return shift(envelope, aside, beat(t))
    case 'done':
      return [
        ...shift(envelope, aside, 2 - hop(t)),
        ...[[6, 8], [aside ? 45 : 40, 6], [37, 16]].flatMap(([x = 0, y = 0], i): Rect[] =>
          (t + i * 3) % 8 < 5 ? [[x, y - 1, 1, 3, GOLD], [x - 1, y, 3, 1, GOLD]] : []),
      ]
    case 'cheer':
      return [
        ...shift(CUP, aside, 2 - hop(t)),
        ...[[6, 8], [aside ? 46 : 41, 7], [11, 3], [37, 17]].flatMap(([x = 0, y = 0], i): Rect[] =>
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

// His pet does as he does, in its own way.
const moodOf = (mode: Mode): Mood => (mode === 'sleep' ? 'asleep' : /^(done|cheer|hello)$/.test(mode) ? 'glad' : 'awake')
const GLAD = 10

const petted = (kind: string, color: string, mode: Mode, t: number, since: number | undefined): Rect[] => {
  const isGlad = since !== undefined && t - since < GLAD
  const up = isGlad ? Math.floor((t - since) / 3) : 0
  return [
    ...shift(petAt(kind, color, isGlad ? 'glad' : moodOf(mode), t), 0, 28 - PET_TALL),
    ...(isGlad ? shift([[0, 0, 2, 1, PINK], [3, 0, 2, 1, PINK], [0, 1, 5, 1, PINK], [1, 2, 3, 1, PINK], [2, 3, 1, 1, PINK]], 4, 10 - up) : []),
  ]
}

export type BuddyProps = {
  mode: Mode
  words: string
  hello: string
  helpers: number
  pet: { kind: string; color: string; name: string } | null
  // Its days, and what is said of them, a line each.
  flame: (Burning & { said: string }) | null
  // The holiday, and whether its present is still to be opened.
  feast: { id: Holiday; isGift: boolean; said: string } | null
} & Look
type Part = 'him' | 'flame' | 'pet' | 'feast'
type State = { t: number; pointed: Part | undefined; since?: number }

// From the left; the rest is him.
const partsOf = ({ pet, flame, feast }: Pick<BuddyProps, 'pet' | 'flame' | 'feast'>): Part[] =>
  [...(feast ? ['feast'] as const : []), ...(pet ? ['pet'] as const : []), ...(flame ? ['flame'] as const : [])]
export const widthOf = (props: Pick<BuddyProps, 'pet' | 'flame' | 'feast'>): number => COLUMNS + partsOf(props).length * SIDE_COLUMNS

const Buddy: ClientModule<BuddyProps, State> = ({ mode, words, hello, helpers: count, pet, flame, feast, ...look }, surface) => {
  const { Box, Text } = surface.elements
  const state = surface.state ?? { t: 1, pointed: undefined }

  if (surface.state === undefined) {
    surface.setState(state)
    surface.every(120, () => {
      const now = surface.state
      if (now && surface.isWindowFocused && !surface.isMotionReduced) {
        surface.setState({ ...now, t: now.t + 1 })
      }
    })
  }
  const parts = partsOf({ pet, flame, feast })
  const width = COLUMNS + parts.length * SIDE_COLUMNS
  // Set at every call: the pet may have come or gone.
  surface.onPointer(e => {
    const now = surface.state
    if (now === undefined) return
    const on = parts[Math.floor((e.fine?.x ?? e.x + 0.5) / SIDE_COLUMNS)] ?? 'him'
    if (e.type === 'down') {
      if (on === 'pet') surface.setState({ ...now, since: now.t })
      else surface.post(on === 'him' ? 'poke' : on)
    } else {
      const pointed = e.type === 'leave' ? undefined : on
      if (pointed !== now.pointed) surface.setState({ ...now, pointed })
    }
  })

  const { t, pointed, since } = state
  const him = [...body(mode, t, look), ...props(mode, t, asideOf(look), hello), ...helpers(mode, count, t)]
  const beside = (part: Part): Rect[] =>
    part === 'pet' && pet ? petted(pet.kind, pet.color, mode, t, since)
    : part === 'flame' && flame ? shift(flameAt(flame, t), 0, 28 - FLAME_TALL)
    : part === 'feast' && feast ? shift(feast.isGift ? giftAt(feast.id, t) : decoAt(feast.id, t), 0, 28 - DECO_TALL) : []
  const all = [
    ...(feast ? airOf(feast.id, t, width / PX, 28, parts.length + 6) : []),
    ...shift(him, parts.length * SIDE, 0),
    ...parts.flatMap((part, i) => shift(beside(part), i * SIDE, 0)),
  ]
  // Nothing sticks out at the bottom, where the prompt begins.
  const rects = all.map(([x, y, w, h, c]): Rect => [x, y, w, Math.min(h, 28 - y), c]).filter(([, , , h]) => h > 0)
  const said = pointed === 'pet' && pet ? pet.name : pointed === 'flame' && flame ? flame.said : pointed === 'feast' && feast ? feast.said : words

  return (
    <Box width={width} height={ROWS}>
      {rects.map(([x, y, wide, tall, color]) => (
        <Box position="absolute" left={x * PX} top={y * PY} width={wide * PX} height={tall * PY} backgroundColor={color} />
      ))}
      {mode === 'sleep' && (
        <Box position="absolute" left={9 + width - COLUMNS} top={t % 16 < 8 ? 0.4 : 0.1}>
          <Text dimColor>zz</Text>
        </Box>
      )}
      {pointed && (
        <Box position="absolute" right={0} top={0} flexDirection="column" alignItems="flex-end" backgroundColor={DARK}>
          {said.split('\n').map(line => <Text color={PAPER} wrap="truncate-end">{line}</Text>)}
        </Box>
      )}
    </Box>
  )
}

export default Buddy
