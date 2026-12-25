import type { Mode, Slot } from '../types'
import { CAPE, CORE, EYES, HORNS, fists } from './boss'
import { FLAGS, waving } from './flags'
import { HATS, OUTFITS, SHOES, shade } from './wardrobe'
import type { Rect } from './wardrobe'

// Measured off the app's own mascot, two pixels here to one of its: a body 8 by
// 6, square eyes one in from the corners, arms 2 by 2, legs 1 by 2. He stands
// in a grid 48 by 28, his body 12 from the left and from the top.

export const DARK = '#141413'
const PINK = '#E0647E'
const GOLD = '#E9B93A'
const BARK = '#9C7A54'
const FUR = '#E3DFD2'
const FLOOR = 28
const BODY = 12

export type Worn = { id: string; color: string }
export type Look = {
  hasBow: boolean
  color: string
  isSitting: boolean
  // By its name in flags.ts; empty is none.
  flag: string
  wear: Partial<Record<Slot, Worn>> & { extras: string[] }
  // Grown into the boss.
  isUltra?: boolean
}

export const shift = (rects: readonly Rect[], dx: number, dy: number) =>
  rects.map(([x, y, w, h, c]): Rect => [x + dx, y + dy, w, h, c])

export const beat = (t: number) => (t % 4 < 2 ? 0 : 1)
// Where nothing but breathing and blinking goes on, every other picture will do; the
// beats above are made of two.
export const evenAfter = (t: number) => (t + 2) & ~1
export const hop = (t: number) => [0, 1, 2, 1][t % 4] ?? 0

const bowAt = (x: number, y: number): Rect[] => [
  [x, y, 2, 4, PINK], [x + 2, y + 1, 1, 2, PINK],
  [x + 5, y + 1, 1, 2, PINK], [x + 6, y, 2, 4, PINK],
  [x + 3, y + 1, 2, 2, '#B83F60'],
]

// How far aside he holds the envelope: under a hat, clear of it.
export const asideOf = ({ wear }: Look) => (HATS.some(({ id }) => id === wear.hat?.id) ? 9 : 0)

// He flies his flag when his hands are free.
export const isFlying = (mode: Mode, { flag }: Pick<Look, 'flag'>) => flag in FLAGS && /^(idle|sleep|hello|poke)$/.test(mode)

// Sitting, he is this much lower, and only his feet show, in front of him.
const SEAT = 4

export const body = (mode: Mode, t: number, look: Look): Rect[] => {
  const { hasBow, color, isSitting, wear, isUltra } = look
  const b = beat(t)
  const isTapping = mode === 'edit' || mode === 'juggle'
  // How far the body sinks onto its legs, and the whole of him sideways.
  const sunk = mode === 'sleep' ? 2 + (t % 24 < 12 ? 0 : 1) : mode === 'poke' ? 2 * b : mode === 'idle' && t % 24 < 12 ? 1 : 0
  const sink = isSitting ? SEAT - (sunk > 0 ? 0 : 1) : sunk
  const jump = mode === 'done' || mode === 'cheer' ? hop(t) - 1 : 0
  const y = 12 + sink - Math.max(0, jump)
  const dx = mode === 'error' ? (t % 2 ? 1 : -1) : mode === 'ponder' ? [0, 1, 2, 1, 0, -1, -2, -1][Math.floor(t / 2) % 8] ?? 0 : 0
  const step = mode === 'run' || mode === 'ponder' ? b : 0
  // Idle, he glances left, then right, then gives a little wave.
  const spell = mode === 'idle' ? t % 110 : 0
  const glance = spell > 30 && spell < 42 ? -1 : spell > 50 && spell < 62 ? 1 : mode === 'read' ? 1 : 0
  const isWaving = mode === 'hello' || spell > 85
  const left = y + 5 - (isTapping ? 2 * b : 0)
  const flag = isFlying(mode, look) ? FLAGS[look.flag] : undefined
  const right = y + 5 - (isTapping ? 2 - 2 * b : isWaving ? (flag ? 0 : 4) + 2 * b : 0)
  const isHolding = mode === 'done' || mode === 'wait' || mode === 'cheer'

  const eye = (x: number): Rect[] =>
    mode === 'sleep' || (mode === 'idle' && t % 40 === 0) ? [[x, y + 3, 2, 1, DARK]]
    : mode === 'error' ? [[x, y + 2, 1, 1, DARK], [x + 1, y + 3, 1, 1, DARK]]
    : mode === 'poke' ? [[x, y + 2, 2, 3, DARK]]
    : [[x, y + 2, 2, 2, DARK]]

  const hat = HATS.find(({ id }) => id === wear.hat?.id)
  const outfit = OUTFITS.find(({ id }) => id === wear.outfit?.id)
  const shoe = SHOES.find(({ id }) => id === wear.shoes?.id)
  const dye = (slot: Slot) => wear[slot]?.color ?? color
  // On him, and never through the box he stands or sits on.
  const on = (rects: readonly Rect[]) =>
    shift(rects, BODY, y).map(([x, top, w, h, c]): Rect => [x, top, w, Math.min(h, FLOOR - top), c]).filter(([, , , h]) => h > 0)

  // The arm that holds it, beside him rather than before him then.
  const held = asideOf(look) > 0 ? 28 : 24
  // A sleeve leaves the hand free.
  const hand = 4 - (outfit?.sleeve ?? 0)
  const cloth = outfit?.sleeveColor ?? dye('outfit')
  const reach: Rect[] = outfit === undefined || outfit.sleeve === 0 ? [] : [
    [8 + hand, left, 6 - hand, 4, cloth],
    isHolding ? [held, 8 + hand, 4, 8 + sink - hand, cloth] : [26, right, 6 - hand, 4, cloth],
  ]
  const arms: Rect[] = [
    [8, left, 6, 4, color],
    // The arm under the envelope goes straight up, as the app's own does.
    isHolding ? [held, 8, 4, 8 + sink, color] : [26, right, 6, 4, color],
    ...reach,
  ]
  const legs = isSitting ? [] : [12, 16, 22, 26].flatMap((x, i): Rect[] => {
    const foot = FLOOR - (i % 2 ? step : 0) - Math.max(0, jump)
    return [[x, y + 10, 2, foot - (y + 10), color], ...(shoe ? shift(shoe.draw(dye('shoes')), x, foot) : [])]
  })
  // He kicks his feet in turn, and lets them rest asleep.
  const feet = !isSitting ? [] : [13, 23].flatMap((x, i): Rect[] => {
    const top = 25 - Math.max(0, jump) - (mode !== 'sleep' && Math.floor(t / 6) % 2 === i ? 1 : 0)
    if (shoe === undefined) return [[x, top, 4, 3, shade(color)]]
    return [[x, top, 4, 3, dye('shoes')], [x, top + 2, 4, 1, shoe.sole], ...(shoe.dot ? [[x + 1, top, 2, 1, shoe.dot] as const] : [])]
  })

  const has = (extra: string) => wear.extras.includes(extra)
  const frame = '#4B5068'
  // Blue: black ones would look like a hole in him on a dark chat.
  const tint = '#3F56A6'

  // The pole is in his right hand. The flag keeps below what else is over
  // there: his greeting, the heart, the letters of his sleep.
  const top = mode === 'hello' ? 11 - b : mode === 'sleep' ? 14 : mode === 'poke' ? 13 : Math.max(1, right - 13)
  const standard: Rect[] = flag === undefined ? [] : [
    [32, top, 1, Math.min(FLOOR, right + 6) - top, '#A98A62'], [32, top - 1, 1, 1, '#E5B94E'],
    ...shift(waving(flag, mode === 'sleep' ? 0 : mode === 'hello' ? t * 2 : t), 33, top),
  ]

  // Limbs run under the body so no seam shows where they meet.
  return shift([
    ...standard,
    ...(isUltra ? on(CAPE(t)) : []),
    ...(outfit?.behind ? on(outfit.behind(dye('outfit'))) : []),
    ...arms,
    ...(isUltra ? fists(left, isHolding ? undefined : right, color) : []),
    ...legs,
    [12, y, 16, 12, color],
    ...(outfit ? on(outfit.draw(dye('outfit'))) : []),
    ...(isUltra ? on(CORE(t)) : []),
    ...feet,
    ...(has('mustache') ? on([[5, 5, 6, 1, '#5A4030'], [4, 6, 3, 1, '#5A4030'], [9, 6, 3, 1, '#5A4030']]) : []),
    ...(has('glasses') ? on([[0, 1, 6, 5, frame], [10, 1, 6, 5, frame], [6, 2, 4, 1, frame], [1, 2, 4, 3, '#DCEBF2'], [11, 2, 4, 3, '#DCEBF2']]) : []),
    ...eye(14 + glance),
    ...eye(24 + glance),
    ...(has('shades') ? on([[0, 1, 16, 1, tint], [0, 2, 6, 3, tint], [10, 2, 6, 3, tint], [1, 2, 2, 1, '#B9C8F5'], [3, 3, 1, 1, '#B9C8F5'], [11, 2, 2, 1, '#B9C8F5'], [13, 3, 1, 1, '#B9C8F5']]) : []),
    ...(has('stars') ? on([0, 9].flatMap((x): Rect[] => [[x + 3, 0, 1, 1, GOLD], [x, 1, 7, 2, GOLD], [x + 1, 3, 5, 1, GOLD], [x + 1, 4, 2, 1, GOLD], [x + 4, 4, 2, 1, GOLD], [x + 3, 1, 1, 2, '#FFF7D6']]).concat([[7, 2, 2, 1, GOLD]])) : []),
    ...(has('antlers') ? on([...[[2, -7], [3, -5]].flatMap(([x = 0, y = 0]): Rect[] => [[x, y, 1, 3, BARK], [15 - x, y, 1, 3, BARK]]), ...[[0, -6, 2], [4, -4, 2], [3, -2, 1]].flatMap(([x = 0, y = 0, w = 0]): Rect[] => [[x, y, w, 1, BARK], [16 - x - w, y, w, 1, BARK]]), [0, -7, 1, 1, BARK], [15, -7, 1, 1, BARK], [5, -5, 1, 1, BARK], [10, -5, 1, 1, BARK], [3, -1, 1, 1, BARK], [12, -1, 1, 1, BARK], [7, 4, 2, 2, '#E0342C']]) : []),
    ...(has('ears') ? on([2, 10].flatMap((x): Rect[] => [[x + 1, -9, 2, 1, FUR], [x, -8, 4, 8, FUR], [x + 1, -7, 2, 6, '#F2A7C0']])) : []),
    ...(isUltra ? [...on(HORNS), ...on(EYES(mode === 'sleep', glance, t))] : []),
    ...(hat ? on(hat.draw(dye('hat'))) : []),
    ...(has('pumpkin') ? on([[-7, 9, 1, 2, '#6B6862'], [-3, 9, 1, 2, '#6B6862'], [-6, 8, 3, 1, '#6B6862'], [-8, 11, 7, 5, '#EE8434'], [-7, 12, 1, 1, DARK], [-3, 12, 1, 1, DARK], [-6, 14, 3, 1, DARK]]) : []),
    // Under a hat the bow has no room on his head: he wears it as a tie.
    ...(hasBow ? bowAt(hat ? 16 : 10, hat ? y + 7 : y - 3) : []),
  ], dx, 0)
}

// A part of the grid: its left, its top, how wide and how tall.
export type Frame = readonly [number, number, number, number]

const cut = (n: number) => Math.round(n * 100) / 100

// Neighbors of one color share a path, and what lies outside is left out: many
// pictures have to fit into one drawing.
const pathsOf = (rects: readonly Rect[], [x, y, w, h]: Frame): string => {
  const parts: { color: string; d: string }[] = []
  for (const [left, top, wide, tall, color] of rects) {
    if (left >= x + w || left + wide <= x || top >= y + h || top + tall <= y) continue
    const d = `M${cut(left)} ${cut(top)}h${cut(wide)}v${cut(tall)}h${cut(-wide)}z`
    const last = parts.at(-1)
    if (last?.color === color) last.d += d
    else parts.push({ color, d })
  }
  return parts.map(({ color, d }) => `<path fill="${color}" d="${d}"/>`).join('')
}

// As a picture this many CSS pixels wide, faint if something lies over it.
export const pictureOf = (rects: readonly Rect[], frame: Frame, width: number, over?: readonly Rect[]): { source: string; width: number; height: number } => {
  const [x, y, w, h] = frame
  const height = Math.round((width * h) / w)
  const paths = pathsOf(rects, frame)
  return {
    source: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${x} ${y} ${w} ${h}" shape-rendering="crispEdges">${over ? `<g opacity=".35">${paths}</g>${pathsOf(over, frame)}` : paths}</svg>`,
    width,
    height,
  }
}
