import type { EngineInterface } from 'claude-code'

import type { UsageData } from '../types'
import { pictureOf } from './figure'
import { FILL, PICKED } from './parts'
import type { Room, Table } from './parts'
import { partyNow, plan, runNow, todayNow } from './party'
import { languageNow } from './speech'
import { FLAME_WIDE, STAGES, dayAfter, flame, lengthOf, runsOf } from './streak'
import { dayName, short } from './usage'

// By the fire: how many days in a row, the last seven of them, and what color his
// flame has from when on.

const FLAME = [0, 0, FLAME_WIDE, 14] as const
const WEEK = 7

export async function drawStreak($: EngineInterface, { Box, Text, Button, Svg }: Table, data: UsageData | undefined, { lines, isTight }: Room) {
  const { words } = await languageNow($)
  const { feast, room: say } = words
  const { hasFlame } = await partyNow($)
  const now = await runNow($)
  const today = (await todayNow($)) ?? data?.today
  const longest = Math.max(now?.days ?? 0, ...(data ? runsOf(data).map(lengthOf) : [0]))
  const picture = (days: number, isLit: boolean, wide: number) => <Svg {...pictureOf(flame({ days, isLit }, 0), FLAME, wide)} alt={feast.flame} />

  const isLow = lines < 10.6
  const week = today === undefined ? [] : Array.from({ length: WEEK }, (_, i) => dayAfter(today, i - WEEK + 1))
  return (
    <Box flexDirection="column" justifyContent="space-between" height={lines - 0.2}>
      <Box gap={isTight ? 1.2 : 2} alignItems="center" height={isLow ? 2.7 : 3.6} paddingX={1} backgroundColor={FILL}>
        <Box flexShrink={0}>{picture(now?.days ?? 1, now?.isLit === true, isLow ? 38 : 52)}</Box>
        <Box flexDirection="column" minWidth={0} gap={0.2}>
          <Text size={isLow ? 'heading' : 'title'} weight="semibold" color="text" wrap="truncate-end">{now ? feast.streak(now.days) : say.noFlame}</Text>
          <Text size="footnote" color="inactive" wrap="truncate-end">{[...(now && !now.isLit ? [feast.notYet] : []), ...(longest > 0 ? [`${feast.year.longest}: ${feast.streak(longest)}`] : [])].join(' · ')}</Text>
        </Box>
      </Box>
      <Box gap={isTight ? 0.3 : 0.6}>
        {week.map(day => {
          const isActive = (data?.days[day]?.messages ?? 0) > 0 || (day === today && now?.isLit === true)
          const tokens = Object.values(data?.days[day]?.tokens ?? {}).flat().reduce((sum, n) => sum + n, 0)
          return (
            <Box flexDirection="column" flexGrow={1} width="12%" minWidth={0} height={isLow ? 3.3 : 3.5} alignItems="center" justifyContent="center" gap={0.2} backgroundColor={day === today ? PICKED : FILL}>
              {picture(now?.days ?? 1, isActive, 19)}
              <Text size="caption" color={isActive ? 'text' : 'inactive'} wrap="truncate-end">{tokens > 0 ? short(tokens, words) : '–'}</Text>
              <Text size="caption" color="inactive" wrap="truncate-end">{dayName(day, words)}</Text>
            </Box>
          )
        })}
      </Box>
      <Box gap={isTight ? 0.6 : 1.6} alignItems="center" height={1.7}>
        {STAGES.map(from => (
          <Box gap={0.7} alignItems="center">
            <Box flexShrink={0}>{picture(from, (now?.days ?? 0) >= from, 19)}</Box>
            <Text size="footnote" color={(now?.days ?? 0) >= from ? 'text' : 'inactive'} wrap="truncate-end">{isTight ? `${from}+` : say.fromDay(from)}</Text>
          </Box>
        ))}
        <Box flexGrow={1} justifyContent="flex-end">
          <Button key="flame-on" plain label={feast.flame} onPress={() => plan($, was => ({ ...was, hasFlame: !was.hasFlame }))}>
            <Box height={1.5} alignItems="center" gap={0.7} paddingX="sm" backgroundColor={hasFlame ? PICKED : FILL}>
              <Text size="footnote" color={hasFlame ? 'text' : 'inactive'}>{hasFlame ? '✓' : '–'}</Text>
              <Text color={hasFlame ? 'text' : 'inactive'} wrap="truncate-end">{feast.flame}</Text>
            </Box>
          </Button>
        </Box>
      </Box>
    </Box>
  )
}
