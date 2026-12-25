import type { Range, UsageData } from '../types'
import type { ChartProps } from './chart'
import { FILL, GAP, SMALL, fit } from './parts'
import type { Room, Table } from './parts'
import { PALETTE, calendar, colorOf, daily, dayName, figures, modelIds, modelName, percent, short, ticks, topModels, whole } from './usage'
import type { Colors } from './usage'
import type { Words } from './words'

// Behind the calendar: what was used in all, by day and by model.

export type Asked = { data: UsageData; range: Range; picked: Colors; words: Words }

// How tall a count is: its name over it, both closer, or both on one line.
const COUNTS = [2.9, 2.6, 2.3, 1.5] as const
const MONTHS = 6.7
const WEEKS = 4.8

export function drawOverview({ Box, Text, Svg }: Table, { columns, lines, isWide }: Room, { data, range, picked, words }: Asked) {
  const sum = figures(data, range)
  const tiles = [
    [words.sessions, whole(sum.sessions, words)],
    [words.messages, whole(sum.messages, words)],
    [words.tokens, short(sum.tokens, words)],
    [words.activeDays, whole(sum.activeDays, words)],
    [words.peakHour, sum.peakHour === undefined ? '–' : words.hour(sum.peakHour)],
    [words.favoriteModel, sum.models[0]?.name ?? '–'],
  ] as const
  const across = isWide ? 6 : 3
  const rows = Array.from({ length: tiles.length / across }, (_, i) => tiles.slice(i * across, (i + 1) * across))
  // A week is 14 px wide, a column about 8.
  const weeks = Math.max(12, Math.min(52, Math.floor(columns * 0.59)))
  // The counts get a little lower for the names of the months, and lower for it at all.
  const left = (deep: number) => lines - rows.length * (deep + GAP / 2)
  const fitting = COUNTS.slice(0, 2).find(deep => left(deep) >= MONTHS) ?? COUNTS.find(deep => left(deep) >= WEEKS)
  const deep = fitting ?? COUNTS[0]
  const isFlat = deep < 2
  return (
    <Box flexDirection="column" gap={GAP}>
      {rows.map(row => (
        <Box gap={GAP}>
          {row.map(([label, value]) => (
            <Box flexDirection={isFlat ? 'row' : 'column'} justifyContent={isFlat ? 'space-between' : 'center'} alignItems={isFlat ? 'center' : undefined} flexGrow={1} width={`${Math.floor(90 / across)}%`} height={deep} minWidth={0} paddingX={isFlat ? 0.6 : 1} gap={isFlat ? 0.6 : 0.2} backgroundColor={FILL}>
              <Text size="footnote" color="inactive" wrap="truncate-end">{label}</Text>
              <Box flexShrink={0}><Text size={isFlat ? undefined : 'heading'} weight="semibold" color="text" wrap="truncate-end">{value}</Text></Box>
            </Box>
          ))}
        </Box>
      ))}
      {fitting === undefined ? null : <Box alignItems="flex-start"><Svg {...calendar(data, weeks, picked.calendar ?? PALETTE[0][1], left(deep) >= MONTHS, words)} /></Box>}
    </Box>
  )
}

export function drawDays({ Box, Text, Client }: Table, { columns, lines }: Room, { data, range, picked, words }: Asked) {
  const amount = (n: number) => short(n, words)
  // Two bars to three columns are the thinnest still told apart.
  const list = daily(data, range).slice(-Math.max(7, Math.floor((columns - 8) * 1.5)))
  const active = list.filter(day => day.tokens > 0)
  if (active.length === 0) return <Text color="inactive">{words.noUsage}</Text>
  const total = active.reduce((sum, day) => sum + day.tokens, 0)
  const peak = active.reduce((most, day) => (day.tokens > most.tokens ? day : most))
  const ids = modelIds(data).filter(id => active.some(day => day.models.some(([model]) => model === id)))
  const series = ids.map(id => ({ name: modelName(id), color: colorOf(data, picked, id) }))
  const said = fit(words.average(amount(total / active.length), amount(peak.tokens), dayName(peak.day, words)), columns)
  // The chart takes the lines that the legend leaves.
  const legend = series.reduce((sum, one) => sum + one.name.length * SMALL + 2.8, 0)
  // With some room to spare: a name cut off would be a model left out.
  const isOneLine = legend + said.length * SMALL + 6 <= columns
  const below = isOneLine ? 1 : 1 + Math.ceil(legend / columns)
  const chart: ChartProps = {
    series,
    ticks: ticks(peak.tokens).map(at => ({ at, text: amount(at) })),
    bars: list.map(day => ({
      name: dayName(day.day, words),
      total: amount(day.tokens),
      parts: day.models.map(([id, tokens]) => ({ series: ids.indexOf(id), tokens, text: amount(tokens) })),
    })),
    rows: lines - below * 1.25,
  }
  return (
    <Box flexDirection="column" gap={GAP / 2}>
      <Client key="days" module="./chart.tsx" props={chart} width="100%" height={chart.rows} />
      <Box flexDirection={isOneLine ? 'row' : 'column'} justifyContent="space-between" gap={GAP / 2}>
        <Box flexWrap="wrap" columnGap={1.2} rowGap={0.2}>
          {series.map(one => (
            <Box gap={0.6} alignItems="center">
              <Box width={1} height={0.5} backgroundColor={one.color} />
              <Text size="footnote" color="inactive">{one.name}</Text>
            </Box>
          ))}
        </Box>
        <Text size="footnote" color="inactive" wrap="truncate-end">{said}</Text>
      </Box>
    </Box>
  )
}

export function drawModels({ Box, Text }: Table, { columns, lines, isTight }: Room, { data, range, picked, words }: Asked) {
  const amount = (n: number) => short(n, words)
  // Six of them, or as many as there is room for: one takes 1.45 lines and a gap.
  const shares = topModels(figures(data, range).models, Math.max(2, Math.min(6, Math.floor((lines + GAP / 2) / (1.45 + GAP / 2)))), words)
  if (shares.length === 0) return <Text color="inactive">{words.noUsage}</Text>
  return (
    <Box flexDirection="column" gap={GAP}>
      {shares.map(model => (
        <Box flexDirection="column" gap={0.3}>
          <Box justifyContent="space-between" gap={GAP}>
            <Box gap={GAP} alignItems="center" minWidth={0}>
              <Box flexShrink={0}><Text color="text" weight="semibold" wrap="truncate-end">{model.name}</Text></Box>
              <Text size="footnote" color="inactive" wrap="truncate-end">{fit(words.flow(amount(model.input), amount(model.output), amount(model.cache)), columns - model.name.length - (isTight ? 5 : 16))}</Text>
            </Box>
            <Box flexShrink={0}><Text color="text" tabular wrap="truncate-end">{`${isTight ? '' : `${amount(model.tokens)} · `}${percent(model.percent, words)}`}</Text></Box>
          </Box>
          <Box height={0.3} backgroundColor={FILL}>
            <Box height={0.3} width={`${Math.max(1, Math.round(model.percent))}%`} backgroundColor={colorOf(data, picked, model.id)} />
          </Box>
        </Box>
      ))}
    </Box>
  )
}
