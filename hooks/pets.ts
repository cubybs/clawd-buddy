import type { Pet } from '../types'
import type { Trophy } from './ranks'
import { shade } from './wardrobe'
import type { Rect } from './wardrobe'

// His pets as pixels, 13 wide and 12 tall, standing on the bottom edge and
// looking right, at him. Each takes one color a person may change.

export type Mood = 'awake' | 'asleep' | 'glad' | 'running'
export const PET_WIDE = 13
export const PET_TALL = 12

const DARK = '#141413'
const WHITE = '#E9E6DC'
const GOLD = '#E5B94E'
const BEAK = '#EE8434'
const PINK = '#E0647E'

// What a drawing goes by: a beat of 0 or 1, and whether the eyes are shut.
type Draw = (color: string, b: number, isShut: boolean) => Rect[]
export type PetKind = { id: Pet; color: string; lock?: Trophy; isFloating?: true; draw: Draw }

const eye = (x: number, y: number, isShut: boolean): Rect => (isShut ? [x - 1, y + 1, 2, 1, '#00000066'] : [x, y, 1, 2, DARK])
// Four legs, two and two in turn.
const legs = (color: string, b: number, top: number, xs: readonly [number, number, number, number]): Rect[] =>
  xs.map((x, i) => [x, top, 1, PET_TALL - top - (i % 2 === b ? 0 : 1), i % 2 ? shade(color, 0.8) : color])

export const PETS: readonly PetKind[] = [
  { id: 'duck', color: '#F2C230', draw: (c, b, shut) => [
    [5, 10, 1, 1 + (1 - b), BEAK], [8, 10, 1, 1 + b, BEAK], [5, 11, 2, 1, BEAK], [8, 11, 2, 1, BEAK],
    [1, 5, 2, 2, c], [2, 6, 8, 4, c], [3, 10, 6, 1, shade(c, 0.85)], [6, 1, 5, 6, c], [3, 7, 4, 2, shade(c, 0.8)], [11, 3, 2, 2, BEAK], eye(9, 2, shut),
  ] },
  { id: 'cat', color: '#8A90A8', draw: (c, b, shut) => [
    ...legs(c, b, 10, [2, 4, 7, 9]), [0, 3 + b, 1, 4, c], [1, 6, 1, 2, c], [0, 2 + b, 1, 1, WHITE],
    [2, 7, 8, 4, c], [3, 7, 1, 2, shade(c, 0.75)], [5, 7, 1, 2, shade(c, 0.75)],
    [6, 1, 2, 2, c], [11, 1, 2, 2, c], [6, 3, 7, 5, c], [10, 6, 1, 1, PINK], eye(8, 4, shut), eye(11, 4, shut),
  ] },
  { id: 'dog', color: '#B98550', draw: (c, b, shut) => [
    ...legs(c, b, 10, [2, 4, 7, 9]), [0, 4 - b, 1, 3, c], [1, 6, 1, 1, c], [2, 6, 8, 4, c], [3, 6, 3, 2, WHITE],
    [6, 1, 6, 6, c], [11, 4, 2, 2, WHITE], [12, 3, 1, 1, DARK], [6, 2, 2, 5, shade(c, 0.65)], [7, 7, 4, 1, '#C9453F'], eye(9, 2, shut),
  ] },
  { id: 'snail', color: '#C9748F', draw: (c, b, shut) => [
    [0, 11, 12, 1, '#D9C08A'], [1, 10, 11, 1, '#D9C08A'], [9, 6, 4, 5, '#D9C08A'], [9, 3 + b, 1, 3 - b, '#D9C08A'], [12, 4 - b, 1, 2 + b, '#D9C08A'], [9, 2 + b, 1, 1, '#B98A4A'], [12, 3 - b, 1, 1, '#B98A4A'],
    [3, 3, 5, 8, c], [2, 4, 7, 6, c], [3, 5, 5, 4, shade(c, 0.72)], [4, 6, 3, 2, c], [5, 7, 2, 1, shade(c, 0.72)],
    eye(11, 7, shut),
  ] },
  { id: 'owl', color: '#8C6A4A', lock: 'owl', draw: (c, b, shut) => [
    [4, 11, 2, 1, GOLD], [8, 11, 2, 1, GOLD], [3, 1, 8, 10, c], [2, 0, 2, 2, c], [10, 0, 2, 2, c], [5, 7, 4, 3, WHITE], [6, 8, 1, 1, c], [8, 7, 1, 1, c],
    [1, 5 - b, 2, 5, shade(c, 0.7)], [11, 5 - b, 2, 5, shade(c, 0.7)], [3, 2, 4, 4, WHITE], [7, 2, 4, 4, WHITE], [6, 5, 2, 2, BEAK], eye(5, 3, shut), eye(9, 3, shut),
  ] },
  { id: 'ghost', color: '#B9C4EA', lock: 'dizzy', isFloating: true, draw: (c, b, shut) => [
    [4, 0, 5, 1, c], [3, 1, 7, 1, c], [2, 2, 9, 7, c], [2 + b, 9, 2, 1, c], [5 + b, 9, 2, 1, c], [8 + b, 9, 2, 1, c],
    [2, 2, 1, 6, shade(c, 0.85)], eye(6, 3, shut), eye(9, 3, shut), [7, 6, 2, 1, DARK], [4, 5, 1, 1, PINK],
  ] },
  { id: 'dragon', color: '#4FA36C', lock: 'bigday', draw: (c, b, shut) => [
    [0, 8 - b, 1, 2, c], [1, 9, 2, 1, c], ...legs(c, b, 10, [3, 5, 7, 9]), [2, 6, 8, 4, c], [5, 8, 4, 2, GOLD],
    ...(b ? [[1, 2, 5, 2, shade(c, 0.7)], [2, 4, 4, 2, shade(c, 0.7)]] : [[1, 5, 5, 1, shade(c, 0.7)], [2, 6, 4, 2, shade(c, 0.7)]]) as Rect[],
    [7, 1, 4, 6, c], [11, 3, 2, 3, c], [12, 3, 1, 1, shade(c, 0.6)], [6, 0, 1, 2, GOLD], [9, 0, 1, 1, GOLD], [6, 3, 1, 1, GOLD], [5, 5, 1, 1, GOLD], eye(9, 2, shut),
  ] },
  { id: 'unicorn', color: '#DCD3EE', lock: 'month', draw: (c, b, shut) => [
    ...legs(c, b, 9, [2, 4, 7, 9]), [0, 6, 1, 3 + b, PINK], [1, 6, 1, 3, '#9887EF'], [2, 6, 8, 4, c],
    [7, 2, 4, 6, c], [10, 4, 3, 3, c], [12, 5, 1, 1, shade(c, 0.75)], [10, 0, 1, 2, GOLD], [6, 1, 3, 1, PINK], [6, 2, 1, 2, '#9887EF'], [5, 4, 2, 2, '#338CED'], [5, 6, 2, 1, '#00A888'], eye(9, 3, shut),
  ] },
]

// From the top left corner of its 13 by 12.
export const petAt = (id: string, color: string, mood: Mood, t: number): Rect[] => {
  const pet = PETS.find(one => one.id === id)
  if (pet === undefined) return []
  const isShut = mood === 'asleep' || (mood === 'awake' && t % 34 === 0)
  // A tail wags slowly, legs run fast.
  const b = mood === 'asleep' ? 0 : mood === 'awake' ? Math.floor(t / 5) % 2 : Math.floor(t / 2) % 2
  const up = mood === 'glad' ? [0, 1, 2, 1][t % 4] ?? 0 : pet.isFloating && mood !== 'asleep' ? Math.floor(t / 4) % 2 : 0
  return pet.draw(color, b, isShut).map(([x, y, w, h, c]): Rect => [x, y - up, w, h, c])
}
