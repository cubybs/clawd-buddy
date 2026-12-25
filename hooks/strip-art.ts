import type { DayPart, Holiday, Mode, Step } from '../types'
import type { BuddyProps } from './buddy'
import { asideOf, body, shift } from './figure'
import type { Look } from './figure'
import { spell, spelled } from './flags'
import { DECO_TALL, decoAt, giftAt } from './holidays'
import { props } from './acts'
import { halved, nameInk } from './name-tag'
import { PET_TALL, PET_WIDE, petAt } from './pets'
import type { Rank } from './ranks'
import { REACH, lightIn, strungFor } from './room-art'
import { FLAME_TALL, FLAME_WIDE, flameAt } from './streak'
import type { Rect } from './wardrobe'

// The strip above the prompt while his room is folded: a piece of wall and floor,
// 36 tall and as wide as there is room for, with him, his pet and his flame in it, or
// with a flag for each step of what Claude has to do.

export const STRIP_TALL = 36
// Where feet are, and by how much his own grid is lower: its ground is at 28.
export const GROUND = 34
export const DOWN = GROUND - 28
const MIDDLE = 20
const FEAST_WIDE = 14
// A pixel of the name over his pet, in CSS pixels.
const DOT = 2

type Part = 'flame' | 'him' | 'pet' | 'feast'
// `isBare`: there is no room beside him for a flag of his own.
export type Places = { him: number; flame?: number; pet?: number; feast?: number; isBare?: true }
const WIDE: Record<Exclude<Part, 'him'>, number> = { flame: FLAME_WIDE, pet: PET_WIDE, feast: FEAST_WIDE }
// He alone, to both sides of his middle, and with all he may have with him.
const BARE = [14, 14] as const

// Beside each other, as far apart as goes. Where it is too narrow, what he holds may
// reach over his pet; what has no room even so is left out, a decoration first and a
// present last. Each by its left, he by his middle.
export const placesOf = (wide: number, { flame, pet, feast }: Pick<BuddyProps, 'flame' | 'pet' | 'feast'>): Places => {
  const out: Part[] = [...(feast?.isGift ? [] : ['feast'] as const), 'pet', 'flame', 'feast']
  let parts: Part[] = [...(flame ? ['flame'] as const : []), 'him', ...(pet ? ['pet'] as const : []), ...(feast ? ['feast'] as const : [])]
  let [left, right]: readonly [number, number] = REACH
  const wideOf = (part: Part) => (part === 'him' ? left + right : WIDE[part])
  const long = () => parts.reduce((sum, part) => sum + wideOf(part) + 2, 2)
  const isBare = long() > wide
  if (isBare) [left, right] = BARE
  while (parts.length > 1 && long() > wide) {
    const gone = out.shift()
    parts = parts.filter(part => part !== gone)
  }
  const gap = (wide - long()) / (parts.length + 1)
  const at: Places = { him: 0, ...(isBare ? { isBare } : {}) }
  let x = 2 + gap
  for (const part of parts) {
    at[part] = Math.round(part === 'him' ? x + left : x)
    x += wideOf(part) + 2 + gap
  }
  return at
}

export type Flag = { x: number; state: Step['state'] }
export type Course = { flags: Flag[]; him: number }
const EACH = 15
// The flags he runs along, and where he is among them: before the one he works on, or
// at the last once all is done. Of more than fit, those around him. His pet runs
// behind him.
export const courseOf = (wide: number, steps: readonly Step[], hasPet: boolean): Course => {
  const first = 28 + (hasPet ? PET_WIDE + 2 : 0)
  const last = Math.max(first, wide - 12)
  const most = Math.max(1, Math.floor((last - first) / EACH) + 1)
  const open = steps.findIndex(({ state }) => state === 'now' || state === 'todo')
  const now = open < 0 ? steps.length - 1 : open
  const from = Math.max(0, Math.min(steps.length - most, now - Math.floor((most - 1) / 2)))
  const shown = steps.slice(from, from + most)
  const flags = shown.map(({ state }, i): Flag => ({ x: Math.round(shown.length === 1 ? (first + last) / 2 : first + ((last - first) * i) / (shown.length - 1)), state }))
  return { flags, him: (flags[now - from]?.x ?? first) - 14 }
}

const CLOTH: Record<Step['state'], string> = { done: '#3FA66A', now: '#F2C230', todo: '#8D8A80', gone: '#8D8A80' }
export const flagAt = ({ x, state }: Flag, t = 0): Rect[] => {
  const wave = state === 'now' && t % 8 >= 4 ? 1 : 0
  return [
    [x, 11, 1, 21, '#EFE3CC'], [x + 1, 12, 5, 6, CLOTH[state]], [x + 6, 12 + wave, 4, 6, CLOTH[state]],
    // Not by its color alone.
    ...(state === 'done' ? [[x + 3, 15, 1, 1, '#F5F4EE'], [x + 4, 16, 1, 1, '#F5F4EE'], [x + 5, 15, 1, 1, '#F5F4EE'], [x + 6, 14, 1, 1, '#F5F4EE'], [x + 7, 13, 1, 1, '#F5F4EE']] as Rect[] : []),
  ]
}

const each = <T,>(n: number, of: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => of(i))
type Scene = { part: DayPart; rank: Rank; feast: Holiday | ''; wide: number; flags: readonly Flag[]; isLit: boolean; flameAt?: number }
// Wall and floor as in his room, by the light of the day and as his rank has them.
export const stripOf = ({ part, rank, feast, wide, flags, isLit, flameAt: fire }: Scene): Rect[] => {
  const light = lightIn(part, rank)
  return [
    [0, 0, wide, 20, light.wall], ...each(Math.ceil(wide / 12), (i): Rect => [5 + i * 12, 0, 1, 20, light.stripe]),
    [0, 20, wide, 3, light.trim], [0, 23, wide, STRIP_TALL - 23, light.floor], [0, 23, wide, 1, light.seam], [0, 30, wide, 1, light.seam],
    ...each(Math.ceil(wide / 34) + 1, (i): Rect[] => [[8 + i * 34, 23, 1, 7, light.seam], [25 + i * 34, 30, 1, 6, light.seam]]).flat(),
    ...(rank === 'legend' ? each(Math.ceil(wide / 9), (i): Rect => [3 + i * 9 + ((i * 5) % 7), 2 + ((i * 11) % 16), 1, 1, '#F4F0D8']) : []),
    ...strungFor(feast).filter(([x, , w]) => x >= 0 && x + w <= wide).map(([x, y, w, tall, color]): Rect => [x, Math.max(0, y - 2), w, tall, color]),
    ...(light.isDark ? [[0, 0, wide, STRIP_TALL, '#07122A40'] as Rect] : []),
    ...(isLit && fire !== undefined ? [[fire - 8, 33, FLAME_WIDE + 16, 2, '#FFC27A38'], [fire - 3, 31, FLAME_WIDE + 6, 5, '#FFC27A2E']] as Rect[] : []),
    // On the bare floor its number would hardly be read.
    ...(fire === undefined || flags.length > 0 ? [] : [[fire, GROUND - 6, FLAME_WIDE, 7, '#1C1210D9']] as Rect[]),
    ...flags.flatMap(flag => (flag.state === 'now' ? [] : flagAt(flag))),
  ]
}

// The name of his pet over it, on a grid whose pixel is so many CSS pixels; empty
// where there are none for its letters, or no room for it beside him.
export const nameOver = (name: string, color: string, at: number, him: number, wide: number, pixel: number): Rect[] => {
  const by = DOT / pixel
  const said = spelled(name)
  if (said === undefined) return []
  // In two lines if it is too long for one.
  for (const lines of [[said], halved(said)]) {
    const drawn = lines.map(line => spell(line, nameInk(color)))
    const long = (Math.max(...drawn.map(one => one.wide)) + 2) * by
    const x = Math.min(wide - long - 1, at + PET_WIDE / 2 - long / 2)
    if (x < him + 15) continue
    const y = GROUND - PET_TALL - 2 - (9 + (lines.length - 1) * 8) * by
    const letters = drawn.flatMap((one, i) => shift(one.rects, 1 + Math.floor((long / by - 2 - one.wide) / 2), 3 + i * 8))
    return [...letters.map(([a, b, w, tall]): Rect => [a - 1, b - 1, w + 2, tall + 2, '#141413']), ...letters]
      .map(([a, b, w, tall, ink]): Rect => [x + a * by, y + b * by, w * by, tall * by, ink])
  }
  return []
}

// All that lives in it, for once keeping still.
type Still = Pick<BuddyProps, 'pet' | 'flame' | 'feast'> & { mode: Mode; look: Look; places: Places; course: Course | null; hasCup: boolean; isDozing: boolean }
export const stillStrip = ({ mode, look, pet, flame, feast, places, course, hasCup, isDozing }: Still): Rect[] => {
  const pose = hasCup ? 'cheer' : mode === 'sleep' && !course ? 'sleep' : 'idle'
  const at = course ? course.him - MIDDLE - 5 - PET_WIDE + 8 : places.pet
  return [
    ...(course?.flags ?? []).flatMap(flag => (flag.state === 'now' ? flagAt(flag) : [])),
    ...(flame && !course && places.flame !== undefined ? shift(flameAt(flame, 4), places.flame, GROUND - FLAME_TALL) : []),
    ...(pet && at !== undefined ? shift(petAt(pet.kind, pet.color, pose === 'sleep' || (isDozing && !course) ? 'asleep' : 'awake', 4), at, GROUND - PET_TALL) : []),
    ...(feast && !course && places.feast !== undefined ? shift(feast.isGift ? giftAt(feast.id, 8) : decoAt(feast.id, 4), places.feast, GROUND - DECO_TALL) : []),
    ...shift([...body(pose, 4, places.isBare ? { ...look, flag: '' } : look), ...(hasCup ? props('cheer', 7, asideOf(look), '') : [])], (course?.him ?? places.him) - MIDDLE, DOWN),
  ]
}
