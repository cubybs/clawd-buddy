import type { Holiday, Mode } from '../types'
import { body, shift } from './figure'
import type { Look } from './figure'
import { giftAt } from './holidays'
import { petAt } from './pets'
import { BED, FEET, FIRE, GIFT, SEAT } from './room-art'
import { flameAt } from './streak'
import type { Burning } from './streak'
import type { Rect } from './wardrobe'

// The middle of his body, and the ground, in the grid of figure.ts.
export const MIDDLE = 20
export const GROUND = 28

// Out of his flame, the fire still glows.
export const embers = (t: number): Rect[] => [[162, 77, 3, 2, '#C4502A'], [167, 76, 4, 3, t % 8 < 4 ? '#E8622A' : '#C4502A'], [173, 77, 3, 2, '#C4502A'], [166, 74 - (t % 6), 1, 1, '#F2A72E88']]

// Him in the grid of the room, with his middle at `x` and so many times his size.
export const placed = (rects: readonly Rect[], x: number, size = 1, feet: number = FEET): Rect[] =>
  rects.map(([rx, ry, rw, rh, color]): Rect => [x + (rx - MIDDLE) * size, feet + (ry - GROUND) * size, rw * size, rh * size, color])
// At his desk, which hides the rest of him.
export const seated = (rects: readonly Rect[]): Rect[] =>
  placed(rects, SEAT.at, 1, SEAT.ground).map(([x, y, w, tall, color]): Rect => [x, y, w, Math.min(tall, SEAT.top - y), color]).filter(([, , , tall]) => tall > 0)

// All that lives in it, for once keeping still.
type Still = { mode: Mode; look: Look; pet: { kind: string; color: string } | null; flame: Burning | null; gift?: Holiday; isDozing: boolean; isManned: boolean; at: number; size: number; isArena: boolean }
export const stillOf = ({ mode, look, pet, flame, gift, isDozing, isManned, at, size, isArena }: Still): Rect[] => [
  ...(isArena ? [] : [
    ...(flame ? shift(flameAt(flame, 4), FIRE[0], FIRE[1]) : embers(4)),
    ...(pet ? shift(petAt(pet.kind, pet.color, isDozing || mode === 'sleep' ? 'asleep' : 'awake', 4), BED[0], BED[1]) : []),
    ...(gift ? shift(giftAt(gift, 8), GIFT[0] + 1, GIFT[1]) : []),
  ]),
  ...(isManned ? seated(body('idle', 4, look)) : placed(body(mode === 'sleep' ? 'sleep' : 'idle', 4, look), at, size)),
]
