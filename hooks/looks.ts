import type { Wearing } from '../types'

// Whole outfits, put on with one click: the ids of wardrobe.ts.

export type LookId = 'gentleman' | 'wizard' | 'winter' | 'sailor' | 'cowboy' | 'beach' | 'hero' | 'space'
export const LOOKS: readonly { id: LookId; wear: Wearing }[] = [
  { id: 'gentleman', wear: { hat: 'top', outfit: 'suit', shoes: 'dress', extras: ['mustache'] } },
  { id: 'wizard', wear: { hat: 'wizard', outfit: 'cape', shoes: 'elf', extras: [] } },
  { id: 'winter', wear: { hat: 'beanie', outfit: 'scarf', shoes: 'boots', extras: [] } },
  { id: 'sailor', wear: { hat: 'cap', outfit: 'sailor', shoes: 'sneakers', extras: [] } },
  { id: 'cowboy', wear: { hat: 'cowboy', outfit: 'overalls', shoes: 'boots', extras: ['mustache'] } },
  { id: 'beach', wear: { hat: '', outfit: 'tee', shoes: 'slippers', extras: ['shades'] } },
  { id: 'hero', wear: { hat: 'crown', outfit: 'cape', shoes: 'rain', extras: [] } },
  { id: 'space', wear: { hat: 'helmet', outfit: 'space', shoes: 'sneakers', extras: [] } },
]

export const isWorn = (on: Wearing, { hat, outfit, shoes, extras }: Wearing): boolean =>
  on.hat === hat && on.outfit === outfit && on.shoes === shoes && on.extras.length === extras.length && extras.every(id => on.extras.includes(id))
