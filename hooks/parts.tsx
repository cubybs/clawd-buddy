import type { Elements } from 'claude-code'

import { pictureOf } from './figure'
import type { Rect } from './wardrobe'

// What the panel and its settings are both built from.

export type Table = Elements['desktop']
export type Room = { columns: number; lines: number; isWide: boolean; isTight: boolean }
// What the desktop app draws a line and a column as, in CSS pixels.
export const LINE = 20
export const COLUMN = 8.4

// See-through grays: they suit a light and a dark theme alike.
export const FILL = '#80808029'
export const PICKED = '#80808052'
// A gap down counts in half lines: this is 8 px either way.
export const GAP = 0.8
const PILL = 1.5
// A letter of the small text in columns, a little more than most take.
export const SMALL = 0.75

// What has no room is left out from the last dot on, not cut within a word.
export const fit = (text: string, columns: number): string => {
  const parts = text.split(' · ')
  while (parts.length > 1 && parts.join(' · ').length * SMALL >= columns) parts.pop()
  return parts.join(' · ')
}

// What opens his room and what folds it: one arrow, at the right end of all of it, so
// that it is where it was after a click on it.
export const EDGE = '#453D36'
export const OVER = '#574D44'
const INK = '#F1E8D4'
export const UP: readonly Rect[] = [[4, 0, 1, 1, INK], [3, 1, 3, 1, INK], [2, 2, 2, 1, INK], [5, 2, 2, 1, INK], [1, 3, 2, 1, INK], [6, 3, 2, 1, INK], [0, 4, 2, 1, INK], [7, 4, 2, 1, INK]]
const DOWN = UP.map(([x, y, w, tall, color]): Rect => [x, 4 - y, w, tall, color])
export const foldWide = (columns: number): number => (columns < 60 ? 3.4 : 5)
export const foldArrow = ({ Box, Button, Svg }: Table, columns: number, isOpen: boolean, label: string, onPress: () => unknown) => (
  <Button key="usage-toggle" plain label={label} onPress={async () => { await onPress() }}>
    <Box key="fold" width={foldWide(columns)} height={PILL} flexShrink={0} alignItems="center" justifyContent="center" backgroundColor={EDGE} hover={{ backgroundColor: OVER }}>
      <Svg {...pictureOf(isOpen ? DOWN : UP, [0, 0, 9, 5], 18)} alt={label} />
    </Box>
  </Button>
)

// About how wide a pill is, in columns.
export const pillOf = (label: string): number => label.length * 0.92 + 2
export const pill = ({ Box, Text, Button }: Table, key: string, label: string, isPicked: boolean, onPress: () => unknown, mark?: string) => (
  <Button key={key} plain label={label} onPress={async () => { await onPress() }}>
    <Box height={PILL} alignItems="center" paddingX="sm" backgroundColor={isPicked ? PICKED : undefined}>
      <Text size={mark ? 'heading' : undefined} color={isPicked ? 'text' : 'inactive'} weight={isPicked && !mark ? 'semibold' : 'regular'}>{mark ?? label}</Text>
    </Box>
  </Button>
)
