import { sprite } from './sprites'
import type { Rect } from './wardrobe'

// Whom he jumps over: the other chatbots, as little creatures of our own that
// look his way. None is drawn after a logo; the names belong to their makers.

export type Rival = 'chatgpt' | 'gemini' | 'copilot' | 'grok' | 'deepseek'
type Drawn = { id: Rival; name: string; rows: readonly string[]; inks: Record<string, string> }

export const RIVALS: readonly Drawn[] = [
  { id: 'chatgpt', name: 'ChatGPT', inks: { G: '#19A982', D: '#0E7C60', W: '#F5F4EE', K: '#141413' }, rows: [
    '....DDD....', '..GGGGGGG..', '.GGGGGGGGG.', 'GGWWGGWWGGG', 'GGKWGGKWGGG', 'GGGGGGGGGGG', 'GGWWWWWGGGG', '.GGWWWGGGG.', '..GGGGGGG..', '...GGGGG...', '..DD...DD..', '..DD...DD..',
  ] },
  { id: 'gemini', name: 'Gemini', inks: { B: '#4E8CF0', V: '#8E75E6', P: '#D9678A', W: '#F5F4EE', K: '#141413' }, rows: [
    '.....B.....', '.....B.....', '....BBB....', '...BBBBB...', '.BBWWBWWBB.', 'BBBKWBKWBVV', '.BBBBBVVVV.', '...VVVVV...', '....VVV....', '....VPV....', '...PP.PP...', '...PP.PP...',
  ] },
  { id: 'copilot', name: 'Copilot', inks: { T: '#2FB5C9', B: '#4E7FE0', V: '#9A62D8', P: '#E2689F', W: '#F5F4EE', K: '#141413' }, rows: [
    '..TTT..BBB..', '.TTTTTBBBBB.', 'TWWWTTBWWWBB', 'TKKWTTBKKWBB', 'TKKWTTBKKWBB', 'TWWWTTBWWWBB', '.PPPPPVVVVV.', '.PPPPPVVVVV.', '..PP....VV..', '..PP....VV..',
  ] },
  { id: 'grok', name: 'Grok', inks: { S: '#8B887E', K: '#141413', W: '#F5F4EE' }, rows: [
    '........S.', '.SSSSSSSS.', 'SKKKKKKKKS', 'SKKKKKKWKS', 'SWWKKWWKKS', 'SWWKWWWKKS', 'SKKWKKKKKS', 'SKWKKKKKKS', '.SSSSSSSS.', '..SS..SS..', '..SS..SS..',
  ] },
  { id: 'deepseek', name: 'DeepSeek', inks: { B: '#4D6BFE', S: '#9CC4F5', W: '#F5F4EE', K: '#141413' }, rows: [
    '..S.S.......', '...S.....B.B', '...S.....BBB', '.BBBBBB...B.', 'BBBBBBBB.BB.', 'BKWBBBBBBBB.', 'BKWBBBBBBB..', 'BBBBBBBBBB..', 'WWWWWBBBB...', '.WWWWWBB....',
  ] },
]
// A little larger than the pixels he is made of, or one could not tell them apart.
const BIG = 1.2

export const rivalOf = (id: Rival): Drawn => RIVALS.find(one => one.id === id) ?? (RIVALS[0] as Drawn)
export const sizeOf = (id: Rival): readonly [wide: number, tall: number] => {
  const { rows } = rivalOf(id)
  return [(rows[0]?.length ?? 0) * BIG, rows.length * BIG]
}

// Drawn once: a game asks for them twenty times a second.
const drawn = Object.fromEntries(RIVALS.map(({ id, rows, inks }) => [id, sprite(rows, inks).map(([x, y, w, h, color]): Rect => [x * BIG, y * BIG, w * BIG, h * BIG, color])])) as Record<Rival, Rect[]>
export const rivalRects = (id: Rival): readonly Rect[] => drawn[id]
