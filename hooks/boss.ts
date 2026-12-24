import type { Rect } from './wardrobe'

// What makes a boss of him, in the grid of figure.ts. The first few lie on him,
// counted from his body's corner; the rest stands around him.

const DARK = '#141413'
const FLAME = '#FFC83D'
const RED = '#E5382C'

export const HORNS: readonly Rect[] = [0, 1].flatMap((side): Rect[] =>
  ([[-2, 0, 3, 3, '#8C6B43'], [-4, -2, 3, 3, '#A98654'], [-5, -5, 2, 4, '#C9A66B'], [-4, -7, 1, 2, '#E3C48A']] as const)
    .map(([x, y, w, h, color]): Rect => [side ? 16 - x - w : x, y, w, h, color]))

// Its hem flies.
export const CAPE = (t: number): Rect[] =>
  Array.from({ length: 13 }, (_, i): Rect => {
    const wave = [0, 1, 2, 1][(Math.floor(t / 2) + i) % 4] ?? 0
    return [-5 + i * 2, 1 + Math.max(0, 3 - i, i - 9), 2, 14 - wave - Math.max(0, 3 - i, i - 9), i % 2 ? '#8E1F2F' : '#A92638']
  })

// The bolt on his chest.
export const CORE = (t: number): Rect[] => {
  const color = t % 8 < 4 ? FLAME : '#FFE48A'
  return [[8, 6, 3, 1, color], [7, 7, 3, 1, color], [6, 8, 4, 1, color], [8, 9, 2, 1, color], [7, 10, 2, 1, color], [6, 11, 1, 1, color]]
}

// They glow under brows drawn down to the middle, even through his shades.
export const EYES = (isAsleep: boolean, glance: number, t: number): Rect[] => [2, 12].flatMap((x, i): Rect[] => {
  const at = x + glance
  if (isAsleep) return [[at, 3, 2, 1, FLAME]]
  return [
    [at - 1, 2, 4, 3, RED], [at, 2, 2, 2, t % 10 < 8 ? '#FFF1A8' : '#FFFFFF'],
    ...(i === 0 ? [[at - 1, 1, 2, 1, DARK], [at + 1, 2, 2, 1, DARK]] as const : [[at + 1, 1, 2, 1, DARK], [at - 1, 2, 2, 1, DARK]] as const),
  ]
})

// In a band of iron each. One he holds something up with stays as it is.
export const fists = (left: number, right: number | undefined, color: string): Rect[] => [[4, left], ...(right === undefined ? [] : [[31, right]])].flatMap(([x = 0, y = 0]): Rect[] => [
  [x, y - 1, 5, 6, color], [x === 4 ? 9 : 29, y - 1, 2, 6, '#4B5068'], [x === 4 ? 9 : 30, y - 2, 1, 1, '#C9CCD8'], [x === 4 ? 9 : 30, y + 5, 1, 1, '#C9CCD8'],
])

// The same for the same place and time: nothing here is left to chance.
const chance = (a: number, b: number) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43_758.5453
  return n - Math.floor(n)
}

// Fire all around him, see-through, so that it suits a light and a dark chat:
// tongues of their own height, lower to the sides, and sparks that fly off.
export const aura = (t: number): Rect[] => {
  const step = Math.floor(t / 2)
  const tongues = Array.from({ length: 32 }, (_, i) => i).flatMap((i): Rect[] => {
    const middle = 1 - (Math.abs(i - 15.5) / 16) ** 2
    const lick = Math.sin(i * 1.3 + step * 0.9) + Math.sin(i * 0.6 - step * 0.7)
    const tall = Math.max(1, Math.round(1 + middle * 20 + lick * 2.6 * middle + chance(i, step) * 3))
    const core = Math.round(tall * (0.45 + 0.2 * chance(step, i)))
    return [[4 + i, 28 - tall, 1, tall, '#FF5A1F66'], [4 + i, 28 - core, 1, core, '#FFC83D70']]
  })
  const sparks = Array.from({ length: 6 }, (_, i): Rect => {
    const rise = (t + i * 5) % 18
    return [Math.floor(3 + chance(i, Math.floor((t + i * 5) / 18)) * 33), 20 - rise, 1, 1, i % 2 ? '#FF7A2FCC' : '#FFC83DCC']
  })
  return [...tongues, ...sparks]
}

// Every now and then lightning strikes beside him.
export const lightning = (t: number): Rect[] => {
  const strike = Math.floor(t / 28)
  if (t % 28 > 3 || strike === 0) return []
  let x = strike % 2 ? 3 : 37
  return Array.from({ length: 9 }, (_, i): Rect[] => {
    const was = x
    x += chance(strike, i) < 0.5 ? -1 : 1
    return [[Math.min(was, x), 1 + i * 3, 2, 1, '#4DB5FF'], [x, 1 + i * 3, 1, 3, '#4DB5FF']]
  }).flat()
}

export type Attack = 'laser' | 'stomp' | 'roar'
export const ATTACKS = ['laser', 'stomp', 'roar'] as const
export const ATTACK_LONG = 16

const eyes = 15

// What one looks like so far into it: how far he is off the ground, how all of
// it shakes, and what flies about.
export const strikeAt = (attack: Attack, at: number): { up: number; shake: number; front: Rect[] } => {
  const none = { up: 0, shake: 0, front: [] as Rect[] }
  if (at < 0 || at >= ATTACK_LONG) return none

  if (attack === 'laser') {
    if (at < 4) return { ...none, front: [0, 1, 2].map((i): Rect => [2 + ((i * 5 + at * 2) % 9), eyes - 3 + i * 3, 1, 1, RED]) }
    const wide = at % 2 ? 2 : 3
    return {
      up: 0, shake: at % 2,
      front: [
        [0, eyes, 13, wide, '#FF3B2FCC'], [0, eyes + 1, 13, 1, '#FFE9C7'], [18, eyes, 5, wide, '#FF3B2FCC'],
        ...[0, 1, 2, 3].map((i): Rect => [Math.floor(chance(i, at) * 5), eyes - 3 + Math.floor(chance(at, i) * 8), 1, 1, FLAME]),
      ],
    }
  }
  if (attack === 'stomp') {
    if (at < 6) return { ...none, up: [2, 5, 7, 8, 7, 4][at] ?? 0 }
    const far = (at - 6) * 2
    return {
      up: 0, shake: at < 11 ? (at % 2 ? 1 : -1) : 0,
      front: [0, 1].flatMap(side => [0, 1, 2].map((i): Rect => {
        const tall = Math.max(1, 6 - i * 2 - Math.floor((at - 6) / 3))
        const x = side ? 29 + far - i * 2 : 9 - far + i * 2
        return [x, 28 - tall, 2, tall, i ? '#A8A69C' : FLAME]
      })),
    }
  }
  // Rings of sound to both sides of his open mouth.
  return {
    up: 0, shake: at > 2 && at % 2 ? 1 : 0,
    front: [
      [17, eyes + 4, 6, 4, DARK], [18, eyes + 4, 1, 1, '#FFFFFF'], [21, eyes + 4, 1, 1, '#FFFFFF'], [18, eyes + 7, 4, 1, RED],
      ...[0, 1, 2].flatMap((i): Rect[] => {
        const far = at - 2 - i * 4
        if (far < 0 || far > 9) return []
        return [[10 - far, eyes - 1 - Math.floor(far / 3), 1, 7 + 2 * Math.floor(far / 3), FLAME], [29 + far, eyes - 1 - Math.floor(far / 3), 1, 7 + 2 * Math.floor(far / 3), FLAME]]
      }),
    ],
  }
}

// How large he is so far into growing, of 0 for himself to 1 for the boss. He
// flickers between the two before he stays: the taller one is there ever longer.
export const GROW_LONG = 22
export const grown = (at: number): number => {
  if (at >= GROW_LONG) return 1
  const share = Math.max(0, at) / GROW_LONG
  return at % 3 === 0 ? share * share * 0.6 : Math.min(1, share * 1.15)
}
export const LEAVE_LONG = 8
export const shrunk = (at: number): number => Math.max(0, 1 - at / LEAVE_LONG)
