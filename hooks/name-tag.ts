import { mixed } from './color'
import type { Frame } from './figure'
import { shift } from './figure'
import { spell, spelled } from './flags'
import { PET_WIDE } from './pets'
import { BED, FEET } from './room-art'
import { GROUND } from './room-still'
import type { Rect } from './wardrobe'

// The name a pet was given, over it: in the pixels of the room and the color of the
// pet, not on a plate as the names of the things are.

const INK = '#141413'
// A line of it with the marks over its letters and the dark around them.
const TALL = 9
const NEXT = 8
// A pixel of its letters in CSS pixels.
const DOT = 2
// How far aside it may go for him.
const ASIDE = 9
const MIDDLE = BED[0] + PET_WIDE / 2

export const nameInk = (color: string): string => mixed(color, '#FFFFFF', 0.5)

// Him, by where he stands and how far he reaches to the pet.
export type Neighbor = { at: number; reach: number }
type Spot = { x: number; y: number; isOver: boolean }

// Where it goes, from its left and its top; none where the pet is not to be seen.
export const spotOf = (wide: number, tall: number, [left, top, w]: Frame, { at, reach }: Neighbor): Spot | undefined => {
  if (BED[0] < left || BED[0] + PET_WIDE > left + w || Math.abs(at - MIDDLE) < reach) return undefined
  const x = Math.max(left + 1, Math.min(left + w - wide - 1, MIDDLE - wide / 2))
  const y = BED[1] - 1 - tall
  const end = at < MIDDLE ? left + w : at - reach
  if (x + wide <= end) return { x, y, isOver: false }
  if (end - wide >= Math.max(left + 1, MIDDLE - wide / 2 - ASIDE)) return { x: end - wide, y, isOver: false }
  // Too long to end before him, it goes over his head.
  return { x, y: Math.max(top + 1, FEET - GROUND - tall), isOver: true }
}

// Its words in two lines, as even as can be.
export const halved = (name: string): string[] => {
  const words = name.split(' ')
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
  const longest = (lines: string[]) => Math.max(...lines.map(line => line.length))
  return cuts.sort((a, b) => longest(a) - longest(b))[0] ?? [name]
}

// `pixel` is how many CSS pixels one of the room has.
export const tagOf = (name: string, color: string, frame: Frame, pixel: number, him: Neighbor): Rect[] => {
  const by = DOT / pixel
  const said = spelled(name)
  if (said === undefined) return []
  const laid = (lines: string[]) => {
    const drawn = lines.map(line => spell(line, nameInk(color)))
    const wide = Math.max(...drawn.map(one => one.wide))
    const letters = drawn.flatMap((one, i) => shift(one.rects, 1 + Math.floor((wide - one.wide) / 2), 3 + i * NEXT))
    return { letters, spot: spotOf((wide + 2) * by, (TALL + (lines.length - 1) * NEXT) * by, frame, him) }
  }
  const one = laid([said])
  const { letters, spot } = one.spot?.isOver ? laid(halved(said)) : one
  if (spot === undefined) return []
  // All around them dark, so that they can be read on any wall.
  return [...letters.map(([x, y, w, h]): Rect => [x - 1, y - 1, w + 2, h + 2, INK]), ...letters]
    .map(([x, y, w, h, c]): Rect => [spot.x + x * by, spot.y + y * by, w * by, h * by, c])
}
