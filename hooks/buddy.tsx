import type { ClientModule } from 'claude-code'

import type { Holiday, Mode } from '../types'
import { helpers, props } from './acts'
import { DARK, asideOf, body, evenAfter, shift } from './figure'
import type { Look } from './figure'
import { DECO_TALL, airOf, decoAt, giftAt } from './holidays'
import { PET_TALL, petAt } from './pets'
import type { Mood } from './pets'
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
const PINK = '#E0647E'

// His pet does as he does, in its own way.
export const moodOf = (mode: Mode): Mood => (mode === 'sleep' ? 'asleep' : /^(done|cheer|hello)$/.test(mode) ? 'glad' : 'awake')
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
type State = { t: number; pointed: Part | undefined; since?: number; isCalm?: boolean }

// From the left; the rest is him.
const partsOf = ({ pet, flame, feast }: Pick<BuddyProps, 'pet' | 'flame' | 'feast'>): Part[] =>
  [...(feast ? ['feast'] as const : []), ...(pet ? ['pet'] as const : []), ...(flame ? ['flame'] as const : [])]
export const widthOf = (props: Pick<BuddyProps, 'pet' | 'flame' | 'feast'>): number => COLUMNS + partsOf(props).length * SIDE_COLUMNS

// He and what is beside him, in the grid of figure.ts with him at the right.
const sceneOf = ({ mode, hello, helpers: count, pet, flame, feast, ...look }: Omit<BuddyProps, 'words'>, t: number, since?: number): Rect[] => {
  const parts = partsOf({ pet, flame, feast })
  const width = COLUMNS + parts.length * SIDE_COLUMNS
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
  return all.map(([x, y, w, h, c]): Rect => [x, y, w, Math.min(h, 28 - y), c]).filter(([, , , h]) => h > 0)
}

// For once keeping still, in columns and rows.
export const stillBeside = (props: BuddyProps): Rect[] =>
  sceneOf({ ...props, mode: props.mode === 'sleep' ? 'sleep' : 'idle' }, 4).map(([x, y, w, h, c]): Rect => [x * PX, y * PY, w * PX, h * PY, c])

const Buddy: ClientModule<BuddyProps, State> = ({ mode, words, hello, helpers: count, pet, flame, feast, ...look }, surface) => {
  const { Box, Text } = surface.elements
  const state = surface.state ?? { t: 1, pointed: undefined }

  if (surface.state === undefined) {
    surface.setState(state)
    let ticks = 0
    surface.every(120, () => {
      const now = surface.state
      if (now && surface.isWindowFocused && !surface.isMotionReduced && !(now.isCalm && ++ticks % 2 !== 0)) {
        surface.setState({ ...now, t: now.isCalm ? evenAfter(now.t) : now.t + 1 })
      }
    })
  }
  const isCalm = /^(idle|sleep)$/.test(mode) && !feast?.isGift && (state.since === undefined || state.t - state.since > GLAD)
  if (surface.state !== undefined && state.isCalm !== isCalm) surface.setState({ ...state, isCalm })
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
  const rects = sceneOf({ mode, hello, helpers: count, pet, flame, feast, ...look }, t, since)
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
