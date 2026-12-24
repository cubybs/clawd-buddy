import type { Elements } from 'claude-code'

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

// About how wide a pill is, in columns.
export const pillOf = (label: string): number => label.length * 0.92 + 2
export const pill = ({ Box, Text, Button }: Table, key: string, label: string, isPicked: boolean, onPress: () => unknown, mark?: string) => (
  <Button key={key} plain label={label} onPress={async () => { await onPress() }}>
    <Box height={PILL} alignItems="center" paddingX="sm" backgroundColor={isPicked ? PICKED : undefined}>
      <Text size={mark ? 'heading' : undefined} color={isPicked ? 'text' : 'inactive'} weight={isPicked && !mark ? 'semibold' : 'regular'}>{mark ?? label}</Text>
    </Box>
  </Button>
)
