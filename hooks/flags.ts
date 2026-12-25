import type { Rect } from './wardrobe'

// Flags as pixels, from their top left corner, about 12 by 9. Each goes by the
// name its own people give the country.

export type Flag = { name: string; w: number; h: number; rects: readonly Rect[] }

// White that is still seen on a light chat, and black on a dark one.
const W = '#E9E6DC'
const K = '#45443F'
const R = '#D0342C'
const G = '#1E8E4E'
const B = '#2B4DA0'
const Y = '#F2C230'

const down = (...colors: [string, string, string]) => colors.map((c, i): Rect => [i * 4, 0, 4, 9, c])
const across = (...colors: [string, string, string]) => colors.map((c, i): Rect => [0, i * 3, 12, 3, c])
// The same left and right, or above and below.
const mirrored = (w: number, h: number, rects: readonly Rect[]) =>
  rects.flatMap(([x, y, wide, tall, c]): Rect[] => [
    [x, y, wide, tall, c], [w - x - wide, y, wide, tall, c],
    [x, h - y - tall, wide, tall, c], [w - x - wide, h - y - tall, wide, tall, c],
  ])

export const FLAGS: Record<string, Flag> = {
  de: { name: 'Deutschland', w: 12, h: 9, rects: across(K, R, Y) },
  at: { name: 'Österreich', w: 12, h: 9, rects: across(R, W, R) },
  ch: { name: 'Schweiz', w: 9, h: 9, rects: [[0, 0, 9, 9, R], [3, 1, 3, 7, W], [1, 3, 7, 3, W]] },
  us: {
    name: 'United States', w: 13, h: 9,
    rects: [
      [0, 0, 13, 9, R], ...[1, 3, 5, 7].map((y): Rect => [0, y, 13, 1, W]), [0, 0, 6, 5, B],
      ...[[1, 1], [3, 1], [2, 2], [4, 2], [1, 3], [3, 3]].map(([x = 0, y = 0]): Rect => [x, y, 1, 1, W]),
    ],
  },
  gb: {
    name: 'United Kingdom', w: 13, h: 9,
    rects: [
      [0, 0, 13, 9, B], ...mirrored(13, 9, [[0, 0, 2, 1, W], [1, 1, 3, 1, W], [3, 2, 2, 1, W], [0, 0, 1, 1, R], [2, 1, 1, 1, R]]),
      [5, 0, 3, 9, W], [0, 3, 13, 3, W], [6, 0, 1, 9, R], [0, 4, 13, 1, R],
    ],
  },
  ca: { name: 'Canada', w: 13, h: 9, rects: [[0, 0, 13, 9, W], [0, 0, 3, 9, R], [10, 0, 3, 9, R], [6, 1, 1, 7, R], [5, 3, 3, 3, R], [4, 4, 5, 1, R]] },
  ie: { name: 'Ireland', w: 12, h: 9, rects: down(G, W, '#EE8434') },
  es: { name: 'España', w: 12, h: 9, rects: [[0, 0, 12, 9, R], [0, 2, 12, 5, Y], [3, 3, 2, 3, '#A8412F'], [3, 3, 2, 1, W]] },
  mx: { name: 'México', w: 12, h: 9, rects: [...down(G, W, R), [5, 3, 2, 2, '#8A6236'], [5, 5, 2, 1, G]] },
  ar: { name: 'Argentina', w: 13, h: 9, rects: [[0, 0, 13, 9, '#74ACDF'], [0, 3, 13, 3, W], [6, 3, 1, 3, Y], [5, 4, 3, 1, Y]] },
  co: { name: 'Colombia', w: 12, h: 8, rects: [[0, 0, 12, 4, Y], [0, 4, 12, 2, B], [0, 6, 12, 2, R]] },
  fr: { name: 'France', w: 12, h: 9, rects: down(B, W, R) },
  be: { name: 'Belgique', w: 12, h: 9, rects: down(K, Y, R) },
  it: { name: 'Italia', w: 12, h: 9, rects: down(G, W, R) },
  br: {
    name: 'Brasil', w: 13, h: 9,
    rects: [[0, 0, 13, 9, G], [5, 1, 3, 7, Y], [3, 2, 7, 5, Y], [2, 3, 9, 3, Y], [1, 4, 11, 1, Y], [5, 3, 3, 3, B], [5, 4, 2, 1, W]],
  },
  pt: { name: 'Portugal', w: 13, h: 9, rects: [[0, 0, 13, 9, R], [0, 0, 5, 9, G], [3, 3, 4, 3, Y], [4, 2, 2, 5, Y], [4, 3, 2, 3, R], [4, 4, 2, 1, W]] },
  tr: { name: 'Türkiye', w: 13, h: 9, rects: [[0, 0, 13, 9, R], [3, 2, 3, 1, W], [2, 3, 2, 3, W], [3, 6, 3, 1, W], [7, 4, 3, 1, W], [8, 3, 1, 3, W]] },
  pl: { name: 'Polska', w: 12, h: 8, rects: [[0, 0, 12, 4, W], [0, 4, 12, 4, R]] },
}

// It ripples from the pole outward, in strips of three pixels.
export const waving = ({ rects }: Flag, t: number): Rect[] =>
  rects.flatMap(([x, y, w, h, c]) => {
    const strips: Rect[] = []
    for (let left = x; left < x + w;) {
      const strip = Math.floor(left / 3)
      const right = Math.min(x + w, (strip + 1) * 3)
      strips.push([left, y + (strip > 0 && (((strip - Math.floor(t / 2)) % 4) + 4) % 4 > 1 ? 1 : 0), right - left, h, c])
      left = right
    }
    return strips
  })

// The letters of his greetings and of a pet's name, five pixels tall.
const LETTERS: Record<string, readonly string[]> = {
  A: [' # ', '# #', '###', '# #', '# #'], C: ['###', '#  ', '#  ', '#  ', '###'], E: ['###', '#  ', '## ', '#  ', '###'],
  H: ['# #', '# #', '###', '# #', '# #'], I: ['#', '#', '#', '#', '#'], J: ['  #', '  #', '  #', '# #', '###'],
  L: ['#  ', '#  ', '#  ', '#  ', '###'], M: ['#   #', '## ##', '# # #', '#   #', '#   #'], O: ['###', '# #', '# #', '# #', '###'],
  S: ['###', '#  ', '###', '  #', '###'], T: ['###', ' # ', ' # ', ' # ', ' # '], U: ['# #', '# #', '# #', '# #', '###'],
  B: ['## ', '# #', '## ', '# #', '## '], K: ['# #', '# #', '## ', '# #', '# #'],
  0: ['###', '# #', '# #', '# #', '###'], 1: [' # ', '## ', ' # ', ' # ', '###'], 2: ['###', '  #', '###', '#  ', '###'], 3: ['###', '  #', '###', '  #', '###'], 4: ['# #', '# #', '###', '  #', '  #'],
  5: ['###', '#  ', '###', '  #', '###'], 6: ['###', '#  ', '###', '# #', '###'], 7: ['###', '  #', '  #', '  #', '  #'], 8: ['###', '# #', '###', '# #', '###'], 9: ['###', '# #', '###', '  #', '###'],
  '.': [' ', ' ', ' ', ' ', '#'], ',': ['  ', '  ', '  ', ' #', '# '], ':': [' ', '#', ' ', '#', ' '], '♥': [' # # ', '#####', '#####', ' ### ', '  #  '],
  '!': ['#', '#', '#', ' ', '#'], '¡': ['#', ' ', '#', '#', '#'],
  D: ['## ', '# #', '# #', '# #', '## '], F: ['###', '#  ', '## ', '#  ', '#  '], G: ['###', '#  ', '# #', '# #', '###'], N: ['#  #', '## #', '# ##', '#  #', '#  #'],
  P: ['###', '# #', '###', '#  ', '#  '], Q: ['### ', '# # ', '# # ', '# # ', '####'], R: ['## ', '# #', '## ', '# #', '# #'], V: ['# #', '# #', '# #', '# #', ' # '],
  W: ['#   #', '#   #', '# # #', '## ##', '#   #'], X: ['# #', '# #', ' # ', '# #', '# #'], Y: ['# #', '# #', ' # ', ' # ', ' # '], Z: ['###', '  #', ' # ', '#  ', '###'],
  Ä: [' # ', '# #', '###', '# #', '# #'], Ö: ['###', '# #', '# #', '# #', '###'], Ü: ['# #', '# #', '# #', '# #', '###'],
  ' ': ['  ', '  ', '  ', '  ', '  '], '-': ['  ', '  ', '##', '  ', '  '], "'": ['#', '#', ' ', ' ', ' '], '?': ['###', '  #', ' ##', '   ', ' # '], '&': [' #  ', '# # ', ' #  ', '# # ', ' # #'],
}
const PLAIN: Record<string, string> = { Ł: 'L', Ø: 'O', Đ: 'D', Æ: 'AE', Œ: 'OE', '’': "'", '–': '-', _: '-', '❤': '♥' }
// As it is spelled with them: without most marks, and none if there is no letter for
// one of its own.
export const spelled = (text: string): string | undefined => {
  const letters = [...text.toUpperCase().normalize('NFC')].map(one => (one in LETTERS ? one : PLAIN[one] ?? one.normalize('NFD').replace(/[\u0300-\u036F\uFE0F]/g, ''))).join('')
  return letters.trim() !== '' && [...letters].every(one => one in LETTERS) ? letters : undefined
}
export const canSay = (words: string) => [...words.replace('Á', 'A')].every(letter => letter in LETTERS)

// A number, or what else has letters here, from the top left and five tall.
export const spell = (text: string, ink: string): { rects: Rect[]; wide: number } => {
  const rects: Rect[] = []
  let x = 0
  for (const letter of text) {
    const shape = LETTERS[letter] ?? []
    shape.forEach((row, y) => {
      for (const run of row.matchAll(/#+/g)) rects.push([x + (run.index ?? 0), y, run[0].length, 1, ink])
    })
    if (/[ÄÖÜ]/.test(letter)) rects.push([x, -2, 1, 1, ink], [x + 2, -2, 1, 1, ink])
    x += (shape[0]?.length ?? 0) + 1
  }
  return { rects, wide: Math.max(0, x - 1) }
}

// A bubble at the right edge of the grid, as wide as what it says.
export const bubble = (words: string, paper: string, ink: string): Rect[] => {
  const rects: Rect[] = []
  let x = 0
  for (const letter of words) {
    const isMark = /[!¡♥]/.test(letter)
    if (letter === '!') x++
    const shape = LETTERS[letter === 'Á' ? 'A' : letter] ?? []
    if (letter === 'Á') rects.push([x + 1, -1, 2, 1, ink])
    shape.forEach((row, y) => {
      for (const run of row.matchAll(/#+/g)) rects.push([x + (run.index ?? 0), y, run[0].length, 1, isMark ? R : ink])
    })
    x += (shape[0]?.length ?? 0) + (letter === '¡' ? 2 : 1)
  }
  const wide = x - 1
  // A long word has a narrow edge, so that it leaves his face free.
  const edge = wide > 12 ? 1 : 2
  const left = 47 - wide - edge * 2
  return [
    [left, 0, wide + edge * 2, 9, paper], [Math.min(33, Math.max(29, left - 1)), 9, 2, 1, paper],
    ...rects.map(([a, b, w, h, c]): Rect => [left + edge + a, b + 2, w, h, c]),
  ]
}
