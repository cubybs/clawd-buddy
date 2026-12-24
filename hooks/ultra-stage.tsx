import type { ClientModule } from 'claude-code'

import type { Mode } from '../types'
import { helpers, props } from './acts'
import { ATTACKS, ATTACK_LONG, GROW_LONG, aura, grown, lightning, shrunk, strikeAt } from './boss'
import type { Attack } from './boss'
import { moodOf } from './buddy'
import { DARK, asideOf, body, shift } from './figure'
import type { Look } from './figure'
import { PET_TALL, petAt } from './pets'
import type { Rect } from './wardrobe'

// Him as the boss. The grid is that of buddy.tsx, 48 by 28 over 14 by 3 cells,
// `scale` times as large, with the bar of his health above.

export type StageProps = {
  mode: Mode
  words: string
  name: string
  attacks: Record<Attack, string>
  hello: string
  helpers: number
  pet: { kind: string; color: string } | null
  scale: number
  // On his way back to his own size.
  isLeaving: boolean
  look: Look
}
type State = { t: number; left?: number; struck?: number; strikes: number; isPointed: boolean }

const TICK_MS = 90
export const HEAD = 2
const PX = 14 / 48
const PY = 3 / 28
const PAPER = '#F5F4EE'
const RED = '#E5382C'
const FLASH = '#FFC83D'

// The largest he fits as, in the room there is above the prompt.
export const stageOf = (rows: number, columns: number): { scale: number; width: number; height: number } => {
  const scale = [3, 2.5, 2, 1.5].find(one => one * 14 <= columns && Math.ceil(one * 3) + HEAD <= rows) ?? 1
  return { scale, width: Math.ceil(scale * 14), height: Math.ceil(scale * 3) + HEAD }
}

const Stage: ClientModule<StageProps, State> = ({ mode, words, name, attacks, hello, helpers: count, pet, scale, isLeaving, look }, surface) => {
  const { Box, Text } = surface.elements
  // Who wants nothing to move sees him grown at once.
  const state = surface.state ?? { t: surface.isMotionReduced ? GROW_LONG + 20 : 0, strikes: 0, isPointed: false }

  if (surface.state === undefined) {
    surface.setState(state)
    surface.every(TICK_MS, () => {
      const now = surface.state
      if (now && surface.isWindowFocused && !surface.isMotionReduced) surface.setState({ ...now, t: now.t + 1 })
    })
  }
  if (isLeaving && state.left === undefined) surface.setState({ ...state, left: state.t })
  // Called back before he was gone: he grows again.
  if (!isLeaving && state.left !== undefined) surface.setState({ t: 0, strikes: state.strikes, isPointed: state.isPointed })

  surface.onPointer(e => {
    const now = surface.state
    if (now === undefined) return
    if (e.type === 'down') {
      const isFree = now.struck === undefined || now.t - now.struck >= ATTACK_LONG
      if (isFree && now.t >= GROW_LONG && now.left === undefined) surface.setState({ ...now, struck: now.t, strikes: now.strikes + 1 })
    } else {
      const isPointed = e.type !== 'leave'
      if (isPointed !== now.isPointed) surface.setState({ ...now, isPointed })
    }
  })

  const { t, left, struck, strikes, isPointed } = state
  const wide = Math.ceil(scale * 14)
  const tall = Math.ceil(scale * 3) + HEAD
  const large = left === undefined ? grown(t) : shrunk(t - left)
  const size = 1 + (scale - 1) * large
  const isDone = left === undefined && t >= GROW_LONG
  const attack = ATTACKS[(strikes - 1) % ATTACKS.length] ?? 'laser'
  const since = struck === undefined ? ATTACK_LONG : t - struck
  const isStriking = isDone && since < ATTACK_LONG

  // He drops what he does and stands still for it, so that his eyes are where
  // strikeAt takes them to be.
  const him = isStriking ? body('idle', 4, look) : body(mode, t, look)
  const { up, shake, front } = isStriking ? strikeAt(attack, since) : { up: 0, shake: 0, front: [] }

  const all: Rect[] = [
    ...(isDone ? [...aura(t), ...lightning(t)] : []),
    // His pet grows with him, by half.
    ...(isDone && pet && count === 0 ? petAt(pet.kind, pet.color, moodOf(mode), t).map(([x, y, broad, high, color]): Rect => [x / 2, 28 - (PET_TALL - y) / 2, broad / 2, high / 2, color]) : []),
    ...shift([...him, ...(isStriking ? [] : props(mode, t, asideOf(look), hello))], 0, -up),
    ...(isStriking ? [] : helpers(mode, count, t)),
    ...front,
  ]
  // White-hot in between while he grows, and as he goes.
  const isFlashing = !isDone && t % 2 === 0
  const burst = left === undefined && t >= GROW_LONG && t < GROW_LONG + 8 ? t - GROW_LONG : undefined

  const boxes = all.flatMap(([x, y, broad, high, color]) => {
    // He grows out of the corner he stands in, and stands on its ground.
    const x0 = Math.max(0, wide - (48 - x - shake) * PX * size)
    const x1 = Math.min(wide, wide - (48 - x - shake - broad) * PX * size)
    const y0 = Math.max(0, tall - (28 - y) * PY * size)
    const y1 = Math.min(tall, tall - (28 - y - high) * PY * size)
    return x1 > x0 && y1 > y0 ? [<Box position="absolute" left={x0} top={y0} width={x1 - x0} height={y1 - y0} backgroundColor={isFlashing && color.length === 7 ? FLASH : color} />] : []
  })
  // In the middle over him rather than over his box: that has more room at its right.
  const middle = wide - 28 * PX * size
  const bar = Math.min(wide, Math.max(15, 9 * scale))
  const at = Math.max(0, Math.min(wide - bar, middle - bar / 2))
  const full = Math.max(0, Math.min(1, (t - GROW_LONG) / 14))

  return (
    <Box width={wide} height={tall}>
      {/* Behind him: a jump takes his hat up there. */}
      {isDone ? (
        <Box position="absolute" left={at} top={0} width={bar} height={1.8} flexDirection="column" padding={0} backgroundColor={DARK}>
          <Box height={1.1} justifyContent="center" overflow="hidden">
            <Text bold color={isStriking ? FLASH : PAPER} wrap="truncate-end">{isStriking ? attacks[attack] : isPointed ? words : name}</Text>
          </Box>
          <Box position="absolute" left={0.4} top={1.15} width={(bar - 0.8) * full} height={0.4} backgroundColor={RED} />
          <Box position="absolute" left={0.4} top={1.15} width={(bar - 0.8) * full} height={0.14} backgroundColor="#FF8A7A" />
        </Box>
      ) : null}
      {burst === undefined ? null : [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
        const angle = (i * Math.PI) / 4
        const far = (burst + 2) * 1.6
        const x = middle + Math.cos(angle) * far
        const y = tall - 11 * PY * size + Math.sin(angle) * far * 0.45
        return x < 0 || y < 0 || x > wide - 1 || y > tall - 0.4 ? null : <Box position="absolute" left={x} top={y} width={0.9} height={0.4} backgroundColor={FLASH} />
      })}
      {boxes}
    </Box>
  )
}

export default Stage
