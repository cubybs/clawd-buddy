import type { ClientModule } from 'claude-code'

import { helperAt, helpers, props } from './acts'
import { moodOf } from './buddy'
import type { BuddyProps } from './buddy'
import { DARK, asideOf, body, evenAfter, shift } from './figure'
import type { Look } from './figure'
import { DECO_TALL, airOf, decoAt, giftAt } from './holidays'
import { nameInk } from './name-tag'
import { COLUMN, LINE } from './parts'
import { PET_TALL, PET_WIDE, petAt } from './pets'
import { FLAME_TALL, FLAME_WIDE, flameAt } from './streak'
import { DOWN, GROUND, STRIP_TALL, flagAt } from './strip-art'
import type { Course, Places } from './strip-art'
import type { Rect } from './wardrobe'

// What moves in the strip above the prompt while his room is folded: he, who runs
// from flag to flag as Claude works through its list, and what lives with him.

export type StripProps = Omit<BuddyProps, 'isSitting'> & {
  // Its size in cells; it is STRIP_TALL high in its own grid.
  columns: number
  rows: number
  places: Places
  // The flags, while there are any.
  course: Course | null
  // All is done: he holds up a cup until he is clicked.
  hasCup: boolean
  // His pet sleeps, whatever he does.
  isDozing: boolean
  // The name of his pet where there are no pixels for its letters, and whether it is
  // over it either way.
  plainName: string
  isNamed: boolean
}
export type StripEvent = 'poke' | 'flame' | 'feast' | 'stroke' | 'cup'
type Part = 'him' | 'flame' | 'pet' | 'feast'
// His middle, and the left of his pet and of each helper.
type Where = { x: number; pet: number; crew: readonly number[] }
type State = Where & {
  t: number
  // Where all of them go.
  goal: Where
  pointed?: Part
  // When his pet was stroked, and when he got his cup.
  since?: number
  won?: number
  isCalm?: boolean
}

const TICK_MS = 100
const STRIDE = 3
const GLAD = 12
const PARTY = 60
const PAPER = '#F5F4EE'
const PINK = '#E0647E'
const MIDDLE = 20
const HELPER = 9
const HEART: readonly Rect[] = [[0, 0, 2, 1, PINK], [3, 0, 2, 1, PINK], [0, 1, 5, 1, PINK], [1, 2, 3, 1, PINK], [2, 3, 1, 1, PINK]]
const BITS = ['#E8622C', '#4A93E0', '#7FD6C2', '#F2C230', '#E0647E'] as const

const cut = (n: number) => Math.round(n * 1000) / 1000
// The farther it is, the faster.
const toward = (from: number, to: number) => {
  const stride = Math.max(STRIDE, Math.abs(to - from) / 6)
  return Math.abs(to - from) <= stride ? to : from + Math.sign(to - from) * stride
}

const Strip: ClientModule<StripProps, State> = ({ mode, words, hello, helpers: count, pet, flame, feast, columns, rows, places, course, hasCup, isDozing, plainName, isNamed, ...look }, surface) => {
  const { Box, Text } = surface.elements
  const wide = (columns * COLUMN * STRIP_TALL) / (rows * LINE)
  const to = course?.him ?? places.him
  const petTo = course ? to - 12 - PET_WIDE - 1 : places.pet ?? 0
  // Behind his pet as far as there is room, the others ahead of the flag.
  const crewTo = (i: number) => {
    const behind = (pet ? petTo : to - 12) - (i + 1) * (HELPER + 1)
    return behind >= 0 ? behind : to + 26 + i * (HELPER + 1)
  }
  const crewed = course && !hasCup ? Array.from({ length: Math.min(3, count) }, (_, i) => crewTo(i)).filter(x => x + HELPER <= wide) : []
  const isStill = surface.isMotionReduced
  const goal: Where = { x: to, pet: petTo, crew: crewed }
  const state: State = surface.state ?? { t: 1, ...goal, goal }
  if (surface.state === undefined) {
    surface.setState(state)
    let ticks = 0
    surface.every(TICK_MS, () => {
      const now = surface.state
      if (now === undefined || !surface.isWindowFocused || surface.isMotionReduced || (now.isCalm && ++ticks % 2 !== 0)) return
      surface.setState({
        ...now, t: now.isCalm ? evenAfter(now.t) : now.t + 1,
        x: toward(now.x, now.goal.x), pet: toward(now.pet, now.goal.pet), crew: now.crew.map((x, i) => toward(x, now.goal.crew[i] ?? x)),
      })
    })
  }

  const next: State = { ...state }
  if (JSON.stringify(goal) !== JSON.stringify(state.goal)) {
    next.goal = goal
    // A new helper is there at once.
    next.crew = crewed.map((at, i) => state.crew[i] ?? at)
    if (isStill) Object.assign(next, goal)
  }
  if (hasCup && state.won === undefined) next.won = state.t
  if (!hasCup) delete next.won
  const isThere = next.x === to && next.pet === petTo
  const isOver = next.won !== undefined && next.t - next.won > PARTY
  next.isCalm = isThere && (hasCup ? isOver : !course && /^(idle|sleep)$/.test(mode) && !feast?.isGift) && (next.since === undefined || next.t - next.since > GLAD)
  if (Object.keys({ ...state, ...next }).some(key => state[key as keyof State] !== next[key as keyof State])) surface.setState(next)

  const { t, x, pointed, since } = next
  const pixel = (rows * LINE) / STRIP_TALL
  const across = pixel / COLUMN
  const down = pixel / LINE

  surface.onPointer(e => {
    const now = surface.state
    if (now === undefined) return
    const gx = (e.fine?.x ?? e.x + 0.5) / across
    const isIn = (left: number | undefined, w: number) => left !== undefined && gx >= left - 1 && gx < left + w + 1
    const on: Part | undefined = Math.abs(gx - now.x) < 13 ? 'him' : pet && isIn(now.pet, PET_WIDE) ? 'pet'
      : !course && flame && isIn(places.flame, FLAME_WIDE) ? 'flame' : !course && feast && isIn(places.feast, 14) ? 'feast' : undefined
    if (e.type === 'down') {
      if (on === 'pet') surface.setState({ ...now, since: now.t })
      surface.post((on === 'pet' ? 'stroke' : on === 'him' && hasCup ? 'cup' : on === 'flame' || (on === 'feast' && feast?.isGift) ? on : 'poke') satisfies StripEvent)
    } else {
      const pointedNow = e.type === 'leave' ? undefined : on
      if (pointedNow !== now.pointed) surface.setState({ ...now, pointed: pointedNow })
    }
  })

  const worn: Look = { ...look, isSitting: false, ...((course && !hasCup) || places.isBare ? { flag: '' } : {}) }
  const isRunning = x !== to
  const aside = asideOf(worn)
  // Over his head there is room for what he thinks, and for what he waits for; all
  // else is told beside it, and he runs.
  const own = /^(think|ponder|wait|error|hello|poke)$/.test(mode)
  const beat = hasCup && isOver ? 7 : t
  const him = hasCup && !isRunning ? [...body('cheer', beat, worn), ...props('cheer', beat, aside, '')]
    : isRunning || (course && !own) ? body('run', t, worn)
    : [...body(mode, t, worn), ...props(mode, t, aside, hello), ...(course ? [] : helpers(mode, count, t))]
  const isGlad = since !== undefined && t - since < GLAD
  const mood = isGlad || hasCup ? 'glad' : course ? 'awake' : isDozing ? 'asleep' : moodOf(mode)
  const won = next.won === undefined ? -1 : t - next.won
  const now = course?.flags.find(({ state: at }) => at === 'now')
  const rects: Rect[] = [
    ...(feast ? airOf(feast.id, t, wide, STRIP_TALL, Math.round(wide / 14)) : []),
    ...(now ? flagAt(now, t) : []),
    ...(flame && !course && places.flame !== undefined ? shift(flameAt(flame, t), places.flame, GROUND - FLAME_TALL) : []),
    ...(feast && !course && places.feast !== undefined ? shift(feast.isGift ? giftAt(feast.id, t) : decoAt(feast.id, t), places.feast, GROUND - DECO_TALL) : []),
    ...next.crew.flatMap((at, i) => shift(helperAt(i, t, 0), Math.round(at), DOWN)),
    ...(pet && (course || places.pet !== undefined) ? shift(petAt(pet.kind, pet.color, mood, t), Math.round(next.pet), GROUND - PET_TALL) : []),
    ...shift(him, Math.round(x) - MIDDLE, DOWN),
    ...(won >= 0 && won <= PARTY ? Array.from({ length: 14 }, (_, i): Rect => [(x - 40 + ((i * 23) % 71) + wide) % wide, ((won + i * 5) * 0.8) % 30, 1.5, 1.5, BITS[i % BITS.length] ?? PAPER]) : []),
    ...(isGlad ? shift(HEART, Math.round(next.pet) + 4, 13 - Math.floor((t - since) / 3)) : []),
  ]
  const said = pointed === 'pet' ? (isNamed ? undefined : pet?.name) : pointed === 'flame' ? flame?.said : pointed === 'feast' ? feast?.said : pointed === 'him' ? words : undefined
  const middle = pointed === 'pet' ? next.pet + PET_WIDE / 2 : pointed === 'flame' ? (places.flame ?? 0) + FLAME_WIDE / 2 : pointed === 'feast' ? (places.feast ?? 0) + 7 : x
  // Words over the middle of something, pushed in from the edges.
  const over = (at: number, top: number, what: Parameters<typeof Box>[0]['children']) => {
    const box = Math.min(columns, 24)
    const left = at * across - box / 2
    return (
      <Box position="absolute" left={cut(Math.max(0, Math.min(columns - box, left)))} top={cut(top)} width={box} justifyContent={left < 0 ? 'flex-start' : left > columns - box ? 'flex-end' : 'center'}>{what}</Box>
    )
  }

  return (
    <Box width={columns} height={rows} overflow="hidden">
      {rects.map(([rx, ry, rw, rh, color]) => {
        const left = Math.max(0, rx)
        const top = Math.max(0, ry)
        const w = Math.min(wide, rx + rw) - left
        const tall = Math.min(STRIP_TALL, ry + rh) - top
        return w <= 0 || tall <= 0 ? null : <Box position="absolute" left={cut(left * across)} top={cut(top * down)} width={cut(w * across)} height={cut(tall * down)} backgroundColor={color} />
      })}
      {mode === 'sleep' && !course ? <Box position="absolute" left={cut((x + 10) * across)} top={cut(8 * down - (t % 16 < 8 ? 0 : 0.25))}><Text color={PAPER}>zz</Text></Box> : null}
      {plainName !== '' && pet && !course && places.pet !== undefined
        ? over(places.pet + PET_WIDE / 2, (GROUND - PET_TALL - 1) * down - 1, <Box backgroundColor={DARK} paddingX={0.4}><Text bold color={nameInk(pet.color)} wrap="truncate-end">{plainName}</Text></Box>) : null}
      {said === undefined ? null : over(middle, 0, <Box backgroundColor={DARK} paddingX={0.6} flexDirection="column">{said.split('\n').map(line => <Text color={PAPER} wrap="truncate-end">{line}</Text>)}</Box>)}
    </Box>
  )
}

export default Strip
