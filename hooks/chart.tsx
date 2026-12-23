import type { ClientModule } from 'claude-code'

// Tokens by day, stacked by model. Point at a day to read it.

export type Bar = { name: string; total: string; parts: { series: number; tokens: number; text: string }[] }
export type ChartProps = {
  bars: Bar[]
  series: { name: string; color: string }[]
  ticks: { at: number; text: string }[]
  // How tall it is, in lines.
  rows: number
}

// In cells: the scale's narrowest column, the room above and below the plot, and a date's.
const SCALE = 6
const TOP = 0.6
const FOOT = 1.4
const DATE = 8
// About two pixels across and down.
const GAP_X = 0.27
const GAP_Y = 0.1
const WIDEST = 3

const DARK = '#141413'
const PAPER = '#F5F4EE'
const SOFT = '#B5B3A9'
const LINE = '#80808038'

type State = { at: number | undefined }

const Chart: ClientModule<ChartProps, State> = ({ bars, series, ticks, rows }, surface) => {
  const { Box, Text } = surface.elements
  const plot = rows - TOP - FOOT
  const scale = Math.max(SCALE, Math.max(0, ...ticks.map(tick => tick.text.length)) * 0.9 + 1.2)
  const room = Math.max(1, surface.columns - scale)
  const pitch = room / Math.max(1, bars.length)
  const wide = Math.min(WIDEST, Math.max(pitch * 0.6, pitch - GAP_X))
  const top = ticks.at(-1)?.at || 1
  const center = (i: number) => scale + (i + 0.5) * pitch

  // Set at every call, so that it measures by the bars now drawn.
  surface.onPointer(e => {
    const x = (e.fine?.x ?? e.x + 0.5) - scale
    const i = Math.floor(x / pitch)
    const at = e.type === 'leave' || x < 0 || i >= bars.length ? undefined : i
    if (at !== surface.state?.at) surface.setState({ at })
  })

  if (surface.columns === 0) return <Box height={rows} />

  const at = surface.state?.at
  const pointed = at === undefined ? undefined : bars[at]

  // Dates from the last day back, each where the one after leaves it room.
  const dates: { name: string; left: number }[] = []
  for (let i = bars.length - 1; i >= 0; i--) {
    const left = Math.min(surface.columns - DATE, Math.max(scale - 2, center(i) - DATE / 2))
    const after = dates.at(-1)
    if (after === undefined || left + DATE <= after.left) dates.push({ name: bars[i]?.name ?? '', left })
  }

  const column = (bar: Bar, i: number) => {
    let foot = TOP + plot
    return bar.parts.map((part, n) => {
      const tall = Math.max(0.08, (part.tokens / top) * plot)
      foot -= tall
      const gap = n > 0 && tall > GAP_Y * 2 ? GAP_Y : 0
      return <Box position="absolute" left={center(i) - wide / 2} top={foot} width={wide} height={tall - gap} backgroundColor={series[part.series]?.color} />
    })
  }

  return (
    <Box width="100%" height={rows}>
      {ticks.map(tick => {
        const y = TOP + plot * (1 - tick.at / top)
        return [
          <Box position="absolute" left={scale} right={0} top={y} height={0.05} backgroundColor={LINE} />,
          <Box position="absolute" left={0} top={y - 0.5} width={scale - 1} justifyContent="flex-end">
            <Text size="caption" color="inactive">{tick.text}</Text>
          </Box>,
        ]
      })}
      {at !== undefined && pointed !== undefined && (
        <Box position="absolute" left={scale + at * pitch} top={TOP} width={pitch} height={plot} backgroundColor={LINE} />
      )}
      {bars.map(column)}
      {dates.map(date => (
        <Box position="absolute" left={date.left} top={TOP + plot + 0.3} width={DATE} justifyContent="center">
          <Text size="caption" color="inactive">{date.name}</Text>
        </Box>
      ))}
      {at !== undefined && pointed !== undefined && (
        <Box
          position="absolute" top={0} flexDirection="column" paddingX={1} paddingY={0.3} backgroundColor={DARK}
          {...(at < bars.length / 2 ? { left: center(at) + pitch / 2 + 0.5 } : { right: surface.columns - center(at) + pitch / 2 + 0.5 })}
        >
          <Text weight="semibold" color={PAPER} wrap="truncate-end">{`${pointed.name}: ${pointed.total}`}</Text>
          {pointed.parts.map(part => (
            <Box gap={1} alignItems="center">
              <Box width={1} height={0.45} backgroundColor={series[part.series]?.color} />
              <Text size="footnote" color={SOFT} wrap="truncate-end">{`${series[part.series]?.name}: ${part.text}`}</Text>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}

export default Chart
