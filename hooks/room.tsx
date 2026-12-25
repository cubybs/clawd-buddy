import type { ClientModule } from 'claude-code'

import type { Place } from '../types'
import { helperAt, helpers, props } from './acts'
import { ATTACKS, ATTACK_LONG, GROW_LONG, aura, grown, lightning, shrunk, strikeAt } from './boss'
import type { Attack } from './boss'
import { moodOf } from './buddy'
import type { BuddyProps } from './buddy'
import { DARK, asideOf, body, evenAfter, shift } from './figure'
import type { Frame, Look } from './figure'
import { airOf, giftAt } from './holidays'
import { COLUMN, LINE } from './parts'
import { PET_TALL, PET_WIDE, petAt } from './pets'
import { BED, FEET, FIRE, GIFT, REACH, SCREEN, SEAT, SKY } from './room-art'
import { GROUND, embers, placed as placedAt, seated } from './room-still'
import { flameAt } from './streak'
import type { Rect } from './wardrobe'

// What lives in his room, over the still picture of it: he himself, who walks to
// whatever is opened, his pet, the fire, and what a holiday brings.

export type RoomProps = Omit<BuddyProps, 'isSitting'> & {
  // The part of the room on show, in the grid of room-art.ts, and its size in cells.
  frame: Frame
  columns: number
  rows: number
  at: Place | ''
  // By his middle: where he comes from, and where he goes.
  from: number
  to: number
  // His pet sleeps, whatever he does.
  isDozing: boolean
  // He sits down where he goes, by the fire.
  isByFire: boolean
  // He works at his desk, and his helpers at theirs, by where these are, rather than
  // beside him.
  isManned: boolean
  stations: readonly number[]
  // The name of his pet is written over it.
  isNamed: boolean
  // Goes up each time his pet is stroked or fed.
  cares: number
  boss: { name: string; attacks: Record<Attack, string>; isLeaving: boolean; size: number; asked: number } | null
  // Nothing of the room is there, only he.
  isArena: boolean
}
export type RoomEvent = 'hey' | 'stroke'
type State = {
  t: number
  x: number
  to: number
  // What was asked for last: a click on the floor sends him elsewhere until the next.
  asked: number
  pointed?: 'him' | 'pet'
  cares: number
  // Nothing but breathing and blinking: every other picture will do.
  isCalm?: boolean
  since?: number
  // When he grew into the boss, when he left, when he last struck, and how often.
  grew?: number
  left?: number
  struck?: number
  strikes: number
  // How often he was told to by the button beside him.
  told?: number
}

const TICK_MS = 100
const STRIDE = 6
const GLAD = 12
const PAPER = '#F5F4EE'
const PINK = '#E0647E'
const FLASH = '#FFC83D'
const HEART: readonly Rect[] = [[0, 0, 2, 1, PINK], [3, 0, 2, 1, PINK], [0, 1, 5, 1, PINK], [1, 2, 3, 1, PINK], [2, 3, 1, 1, PINK]]

const inside = (rects: readonly Rect[], [x, y, w, h]: Frame): Rect[] => rects.flatMap(([left, top, wide, tall, color]): Rect[] => {
  const x0 = Math.max(x, left)
  const y0 = Math.max(y, top)
  const x1 = Math.min(x + w, left + wide)
  const y1 = Math.min(y + h, top + tall)
  return x1 > x0 && y1 > y0 ? [[x0, y0, x1 - x0, y1 - y0, color]] : []
})
const cut = (n: number) => Math.round(n * 1000) / 1000

const Room: ClientModule<RoomProps, State> = ({ mode, words, hello, helpers: count, pet, flame, feast, frame, columns, rows, at, from, to, isDozing, isByFire, isManned, stations, isNamed, cares, boss, isArena, ...worn }, surface) => {
  const { Box, Text } = surface.elements
  const [left, top, w, deep] = frame
  const isStill = surface.isMotionReduced
  // He comes in from the edge if he was out of the picture.
  const start = isStill ? to : Math.max(left - 14, Math.min(left + w + 14, from))
  const state: State = surface.state ?? { t: isStill ? GROW_LONG + 20 : 1, x: start, to, asked: to, cares, strikes: 0 }

  if (surface.state === undefined) {
    surface.setState(state)
    let ticks = 0
    surface.every(TICK_MS, () => {
      const now = surface.state
      if (now === undefined || !surface.isWindowFocused || surface.isMotionReduced || (now.isCalm && ++ticks % 2 !== 0)) return
      const far = now.to - now.x
      surface.setState({ ...now, t: now.isCalm ? evenAfter(now.t) : now.t + 1, x: Math.abs(far) <= STRIDE ? now.to : now.x + Math.sign(far) * STRIDE })
    })
  }
  const next: State = { ...state }
  if (state.asked !== to) {
    next.asked = to
    next.to = to
    if (isStill) next.x = to
  }
  if (state.x < left - 14 || state.x > left + w + 14) next.x = Math.max(left - 14, Math.min(left + w + 14, state.x))
  if (state.cares !== cares) {
    next.cares = cares
    next.since = state.t
  }
  if (boss && !boss.isLeaving && (state.grew === undefined || state.left !== undefined)) {
    next.grew = isStill ? -99 : state.t
    delete next.left
  }
  if (boss?.isLeaving && state.left === undefined) next.left = state.t
  if (boss && state.told !== boss.asked) {
    next.told = boss.asked
    const isFree = state.struck === undefined || state.t - state.struck >= ATTACK_LONG
    if (state.told !== undefined && isFree && !boss.isLeaving && state.grew !== undefined && state.t - state.grew >= GROW_LONG) {
      next.struck = state.t
      next.strikes = state.strikes + 1
    }
  }
  if (!boss && state.grew !== undefined) {
    delete next.grew
    delete next.left
    delete next.struck
    delete next.told
  }
  next.isCalm = /^(idle|sleep)$/.test(mode) && !boss && !feast?.isGift && next.to === next.x && (next.since === undefined || next.t - next.since > GLAD)
  if (Object.keys({ ...state, ...next }).some(key => state[key as keyof State] !== next[key as keyof State])) surface.setState(next)

  const { t, x, pointed, since, grew, left: gone, struck, strikes } = next
  const pixel = (rows * LINE) / deep
  const across = pixel / COLUMN
  const down = pixel / LINE
  const isWalking = Math.abs(next.to - x) > 0.5
  const isSeated = isManned && !boss && !isWalking && next.to === to
  const feet = isSeated ? SEAT.ground : FEET

  const large = !boss ? 0 : gone !== undefined ? shrunk(t - gone) : grew === undefined ? 0 : grown(t - grew)
  const size = 1 + ((boss?.size ?? 1) - 1) * large
  const isGrown = boss !== null && gone === undefined && grew !== undefined && t - grew >= GROW_LONG
  const attack = ATTACKS[(strikes - 1) % ATTACKS.length] ?? 'laser'
  const isStriking = isGrown && struck !== undefined && t - struck < ATTACK_LONG

  surface.onPointer(e => {
    const now = surface.state
    if (now === undefined) return
    const gx = left + (e.fine?.x ?? e.x + 0.5) / across
    const gy = top + (e.fine?.y ?? e.y + 0.5) / down
    const on = gy > feet - 17 * size && gy < (isSeated ? SEAT.top : FEET + 2) && Math.abs(gx - now.x) < 14 * size ? 'him' as const
      : !isArena && pet && gx > BED[0] - 1 && gx < BED[0] + PET_WIDE + 1 && gy > BED[1] - 2 && gy < BED[1] + PET_TALL + 7 ? 'pet' as const : undefined
    if (e.type === 'down') {
      if (on === 'pet') surface.post('stroke' satisfies RoomEvent)
      else if (on === 'him' && boss) {
        if (isGrown && !isStriking) surface.setState({ ...now, struck: now.t, strikes: now.strikes + 1 })
      } else if (on === 'him') surface.post('hey' satisfies RoomEvent)
      // On the floor of the open room: he goes there.
      else if (at === '' && gy > 86) surface.setState({ ...now, to: Math.max(left + REACH[0], Math.min(left + w - REACH[1], gx)), ...(isStill ? { x: gx } : {}) })
    } else {
      const pointedNow = e.type === 'leave' ? undefined : on
      if (pointedNow !== now.pointed) surface.setState({ ...now, pointed: pointedNow })
    }
  })

  // By the fire he sits down.
  const look: Look = { ...worn, isSitting: isByFire && !isWalking && !boss && !/^(done|wait|cheer|run)$/.test(mode), ...(boss ? { flag: '', isUltra: true } : {}) }
  const still = isStriking ? strikeAt(attack, t - (struck ?? 0)) : { up: 0, shake: 0, front: [] }
  const him = isStriking ? shift(body('idle', 4, look), 0, -still.up)
    : isWalking ? body('run', t, look)
    : [...body(mode, t, look), ...props(mode, t, asideOf(look), hello)]
  const stand = [
    ...(isGrown ? [...aura(t), ...lightning(t)] : []),
    ...him, ...(isStriking || stations.length > 0 ? [] : helpers(mode, count, t)), ...still.front,
  ]
  // White-hot in between while he grows, and as he goes.
  const isFlashing = boss !== null && !isGrown && t % 2 === 0
  // At his desk he types; only what is over his head has room there.
  const isOver = /^(think|ponder|wait|error)$/.test(mode)
  const placed = isSeated ? [
    ...seated([...body(isOver ? mode : 'edit', t, look), ...(isOver ? shift(props(mode, t, asideOf(look), ''), 0, /^(think|ponder)$/.test(mode) ? -2 : 0) : [])]),
    ...['#F2C230', '#7FD6C2', '#D97757'].map((color, i): Rect => [SCREEN[0], SCREEN[1] + i * 2.8, 3 + ((Math.floor(t / 3) + i * 5) % 12), 1.3, color]),
  ] : placedAt(stand, x + still.shake * size, size).map(([rx, ry, rw, rh, color]): Rect => [rx, ry, rw, rh, isFlashing && color.length === 7 ? FLASH : color])

  const isGlad = since !== undefined && t - since < GLAD
  const mood = isGlad ? 'glad' : isDozing && mode !== 'done' && mode !== 'cheer' ? 'asleep' : moodOf(mode)
  const isOutside = feast !== null && /^(christmas|newyear|halloween)$/.test(feast.id)
  const all: Rect[] = isArena ? placed : [
    ...(feast && isOutside ? inside(shift(airOf(feast.id, t, SKY[2] - 2, SKY[3], 9), SKY[0] + 1, SKY[1]), [SKY[0] + 1, SKY[1], SKY[2] - 2, SKY[3]]) : []),
    ...(flame ? shift(flameAt(flame, t), FIRE[0], FIRE[1]) : embers(t)),
    ...(pet ? shift(petAt(pet.kind, pet.color, mood, t), BED[0], BED[1]) : []),
    ...(feast?.isGift ? shift(giftAt(feast.id, t), GIFT[0] + 1, GIFT[1]) : []),
    ...stations.flatMap((at, i) => helperAt(i, t, 0).map(([rx, ry, rw, rh, color]): Rect => [at + rx * 1.25, FEET + (ry - GROUND) * 1.25, rw * 1.25, rh * 1.25, color])),
    ...placed,
    ...(feast && !isOutside ? shift(airOf(feast.id, t, w, deep, 16, 'CC'), left, top) : []),
    ...(isGlad && since !== undefined ? shift(HEART, BED[0] + 5, BED[1] - 7 - (t - since) / 2) : []),
  ]

  const label = (middle: number, bottom: number, said: string) => {
    const wide = Math.min(columns, 24)
    return (
      <Box position="absolute" left={cut(Math.max(0, Math.min(columns - wide, (middle - left) * across - wide / 2)))} top={cut(Math.max(0, (bottom - top) * down - 1.1))} width={wide} justifyContent="center">
        <Box backgroundColor={DARK} paddingX={0.6}><Text color={PAPER} wrap="truncate-end">{said}</Text></Box>
      </Box>
    )
  }
  const bar = Math.min(columns, Math.max(15, 12 * size * across))
  const full = isGrown ? Math.min(1, (t - (grew ?? 0) - GROW_LONG) / 14) : 0
  const over = Math.max(0, (FEET - (GROUND - 1) * size - 5 - top) * down - 1.9)

  return (
    <Box width={columns} height={rows} overflow="hidden">
      {inside(all, frame).map(([rx, ry, rw, rh, color]) => (
        <Box position="absolute" left={cut((rx - left) * across)} top={cut((ry - top) * down)} width={cut(rw * across)} height={cut(rh * down)} backgroundColor={color} />
      ))}
      {boss && isGrown ? (
        <Box position="absolute" left={cut(Math.max(0, Math.min(columns - bar, (x - left) * across - bar / 2)))} top={cut(over)} width={bar} height={1.9} flexDirection="column" padding={0} backgroundColor={DARK}>
          <Box height={1.2} justifyContent="center" overflow="hidden">
            <Text bold color={isStriking ? FLASH : PAPER} wrap="truncate-end">{isStriking ? boss.attacks[attack] : pointed === 'him' ? words : boss.name}</Text>
          </Box>
          <Box position="absolute" left={0.4} top={1.25} width={cut((bar - 0.8) * full)} height={0.4} backgroundColor="#E5382C" />
          <Box position="absolute" left={0.4} top={1.25} width={cut((bar - 0.8) * full)} height={0.14} backgroundColor="#FF8A7A" />
        </Box>
      ) : null}
      {mode === 'sleep' && !boss && !isWalking ? (
        <Box position="absolute" left={cut((x + 9 - left) * across)} top={cut((FEET - 21 - top) * down - (t % 16 < 8 ? 0 : 0.3))}><Text color={PAPER}>zz</Text></Box>
      ) : null}
      {pointed === 'him' && !boss ? label(x, feet - (look.wear.hat ? 27 : 19), words) : pointed === 'pet' && pet && !isNamed ? label(BED[0] + PET_WIDE / 2, BED[1] - 1, pet.name) : null}
    </Box>
  )
}

export default Room
