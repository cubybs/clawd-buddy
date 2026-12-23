import { atom, read, update } from 'claude-code'
import type { EngineInterface, On } from 'claude-code'

import type { Range, Tab, UsageData } from '../types'
import type { ChartProps } from './chart'
import { CLAY, PALETTE, RANGES, calendar, colorOf, daily, dayName, figures, hexOf, hourName, modelIds, modelName, percent, short, ticks, whole } from './usage'
import type { Colors } from './usage'

const FRESH_MS = 60_000
const COMMAND = 'buddy-usage'
const TABS: readonly (readonly [Tab, string])[] = [['overview', 'Overview'], ['days', 'Days'], ['models', 'Models'], ['colors', 'Colors']]

// See-through grays: they suit a light and a dark theme alike.
const FILL = '#80808029'
const PICKED = '#80808052'

const usage = atom({ plugin: 'clawd-buddy', key: 'usage' } as const, { isLoading: false }, { shape: 'usage-1' })
const view = atom({ plugin: 'clawd-buddy', key: 'view' } as const, { isOpen: false, tab: 'overview', range: 'all' }, { shape: 'view-2' })
const colors = atom({ plugin: 'clawd-buddy', key: 'colors' } as const, {}, { shape: 'colors-1' })

let isCounting = false
let countedAt = 0
let isShown = false

async function refresh($: EngineInterface): Promise<void> {
  if (isCounting) return
  isCounting = true
  await update($, usage, now => ({ ...now, isLoading: true }))
  try {
    const ran = await $.process.run(['node', `${$.plugin.root}/scripts/usage.mjs`], { timeoutMs: 120_000 })
    if (ran.exitCode !== 0) throw new Error('failed')
    const data = JSON.parse(ran.stdout) as UsageData
    await update($, usage, () => ({ isLoading: false, data }))
    countedAt = await $.clock.now()
  } catch {
    // Older figures stay on show, with the line that they are not current.
    await update($, usage, now => ({ ...now, isLoading: false, problem: 'Could not count. Is Node.js installed?' }))
  } finally {
    isCounting = false
  }
}

export async function toggleUsage($: EngineInterface): Promise<boolean> {
  const isOpen = !(await read($, view)).isOpen
  await update($, view, was => ({ ...was, isOpen }))
  await $.store.set('isUsageOpen', isOpen)
  return isOpen
}

// Once the desktop app is there, which joins after the session has started.
async function show($: EngineInterface): Promise<void> {
  if (isShown) return
  isShown = true
  void refresh($)
}

export async function startUsage($: EngineInterface): Promise<void> {
  const isOpen = (await $.store.get('isUsageOpen')) === true
  await update($, view, was => ({ ...was, isOpen }))
  const stored = await $.store.get('colors')
  if (stored !== undefined) await update($, colors, () => stored as Colors)
  await $.command.register({ name: COMMAND, description: "Open or fold the mascot's usage panel", immediate: true })
  // Already there when the plugin is loaded into a running session.
  if ((await $.session.surfaces()).includes('desktop')) await show($)
}

export async function refreshUsage($: EngineInterface): Promise<void> {
  if (isShown && (await $.clock.now()) - countedAt >= FRESH_MS) await refresh($)
}

// How he is drawn: in the picked color, and sitting while the panel is open.
export async function lookOf($: EngineInterface): Promise<{ color: string; isSitting: boolean }> {
  return { color: (await read($, colors)).mascot ?? CLAY, isSitting: (await read($, view)).isOpen }
}

async function paint($: EngineInterface, what: string, color: string): Promise<void> {
  await update($, colors, was => ({ ...was, [what]: color }))
  await $.store.set('colors', await read($, colors))
}

async function resetColors($: EngineInterface): Promise<void> {
  await update($, colors, () => ({}))
  await $.store.set('colors', {})
}

export function registerUsage(on: On): void {
  on('command.run', { command: 'buddy-usage' }, async $ => ({ text: (await toggleUsage($)) ? 'Usage panel open.' : 'Usage panel folded.' }))

  on('session.attach', async ($, e, next) => {
    if (e.surface === 'desktop') await show($)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || e.props.hasSurvey) return next(e)

    const { Box, Text, Button, Input, Svg, Client } = $.ui.resolve(e)
    const { data, isLoading, problem } = await read($, usage)
    const { isOpen, tab, range } = await read($, view)
    const picked = await read($, colors)
    const columns = e.props.bodyColumns

    const brief = data && `Today ${short(figures({ ...data, days: { [data.today]: data.days[data.today] ?? { messages: 0, hours: [], tokens: {}, sessions: [] } } }, 'all').tokens)} · 7 days ${short(figures(data, '7').tokens)}`
    const bar = (
      <Button key="usage-toggle" plain label={isOpen ? 'Fold usage' : 'Open usage'} onPress={() => toggleUsage($)}>
        <Box gap="sm" alignItems="center">
          <Text color="inactive">{isOpen ? '▾' : '▸'}</Text>
          <Text color="text" weight="semibold">Usage</Text>
          <Text size="footnote" color="inactive" wrap="truncate-end">{brief ?? problem ?? 'Counting…'}</Text>
        </Box>
      </Button>
    )
    if (!isOpen) return bar

    const pill = (key: string, label: string, isPicked: boolean, onPress: () => Promise<unknown>) => (
      <Button key={key} plain label={label} onPress={onPress}>
        <Box paddingX="sm" paddingY="xs" backgroundColor={isPicked ? PICKED : undefined}>
          <Text color={isPicked ? 'text' : 'inactive'} weight={isPicked ? 'semibold' : 'regular'}>{label}</Text>
        </Box>
      </Button>
    )
    const showTab = (to: Tab) => () => update($, view, was => ({ ...was, tab: to }))
    const showRange = (to: Range) => () => update($, view, was => ({ ...was, range: to }))

    const overview = (from: UsageData) => {
      const sum = figures(from, range)
      const tiles = [
        ['Sessions', whole(sum.sessions)],
        ['Messages', whole(sum.messages)],
        ['Total tokens', short(sum.tokens)],
        ['Active days', whole(sum.activeDays)],
        ['Peak hour', sum.peakHour === undefined ? '–' : hourName(sum.peakHour)],
        ['Favorite model', sum.models[0]?.name ?? '–'],
      ] as const
      const across = columns < 44 ? 2 : columns < 84 ? 3 : 6
      const rows = Array.from({ length: tiles.length / across }, (_, i) => tiles.slice(i * across, (i + 1) * across))
      // A square and its gap are 14 px, about two columns.
      const weeks = Math.max(12, Math.min(52, Math.floor((columns - 4) / 2)))
      return (
        <Box flexDirection="column" gap="sm">
          {rows.map(row => (
            <Box gap="sm">
              {row.map(([label, value]) => (
                <Box flexDirection="column" flexGrow={1} width={`${Math.floor(90 / across)}%`} minWidth={0} padding="sm" gap="xs" backgroundColor={FILL}>
                  <Text size="footnote" color="inactive" wrap="truncate-end">{label}</Text>
                  <Text size="heading" weight="semibold" color="text" wrap="truncate-end">{value}</Text>
                </Box>
              ))}
            </Box>
          ))}
          <Svg {...calendar(from, weeks, picked.calendar ?? PALETTE[0][1])} />
        </Box>
      )
    }

    const days = (from: UsageData) => {
      // Two bars to three columns are the thinnest still told apart.
      const list = daily(from, range).slice(-Math.max(7, Math.floor((columns - 8) * 1.5)))
      const active = list.filter(day => day.tokens > 0)
      if (active.length === 0) return <Text color="inactive">No usage in this time.</Text>
      const total = active.reduce((sum, day) => sum + day.tokens, 0)
      const peak = active.reduce((most, day) => (day.tokens > most.tokens ? day : most))
      const ids = modelIds(from).filter(id => active.some(day => day.models.some(([model]) => model === id)))
      const chart: ChartProps = {
        series: ids.map(id => ({ name: modelName(id), color: colorOf(from, picked, id) })),
        ticks: ticks(peak.tokens).map(at => ({ at, text: short(at) })),
        bars: list.map(day => ({
          name: dayName(day.day),
          total: short(day.tokens),
          parts: day.models.map(([id, tokens]) => ({ series: ids.indexOf(id), tokens, text: short(tokens) })),
        })),
      }
      return (
        <Box flexDirection="column" gap="sm">
          <Client key="days" module="./chart.tsx" props={chart} width="100%" height={9} />
          <Box justifyContent="space-between" flexWrap="wrap" gap="sm">
            <Box flexWrap="wrap" gap="sm">
              {chart.series.map(one => (
                <Box gap="xs" alignItems="center">
                  <Box width={1} height={0.5} backgroundColor={one.color} />
                  <Text size="footnote" color="inactive">{one.name}</Text>
                </Box>
              ))}
            </Box>
            <Text size="footnote" color="inactive">{`Average ${short(total / active.length)} per active day · Most ${short(peak.tokens)} on ${dayName(peak.day)}`}</Text>
          </Box>
        </Box>
      )
    }

    const models = (from: UsageData) => {
      const shares = figures(from, range).models
      if (shares.length === 0) return <Text color="inactive">No usage in this time.</Text>
      return (
        <Box flexDirection="column" gap="sm">
          {shares.map(model => (
            <Box flexDirection="column" gap="xs">
              <Box justifyContent="space-between" gap="sm">
                <Box gap="sm" alignItems="center" minWidth={0}>
                  <Text color="text" weight="semibold">{model.name}</Text>
                  <Text size="footnote" color="inactive" wrap="truncate-end">{`In ${short(model.input)} · Out ${short(model.output)} · Cache ${short(model.cache)}`}</Text>
                </Box>
                <Text color="text" tabular>{`${short(model.tokens)} · ${percent(model.percent)}`}</Text>
              </Box>
              <Box height={0.3} backgroundColor={FILL}>
                <Box height={0.3} width={`${Math.max(1, Math.round(model.percent))}%`} backgroundColor={colorOf(from, picked, model.id)} />
              </Box>
            </Box>
          ))}
        </Box>
      )
    }

    const palette = (from: UsageData | undefined) => {
      const rows = [
        ['mascot', 'Mascot', picked.mascot ?? CLAY],
        ['calendar', 'Calendar', picked.calendar ?? PALETTE[0][1]],
        ...(from ? modelIds(from).map(id => [id, modelName(id), colorOf(from, picked, id)] as const) : []),
      ] as const
      return (
        <Box flexDirection="column" gap="sm">
          {rows.map(([what, name, now]) => (
            <Box gap="sm" alignItems="center" flexWrap="wrap">
              <Box width={12}><Text color="text" wrap="truncate-end">{name}</Text></Box>
              {[...(what === 'mascot' ? [['Clay', CLAY] as const] : []), ...PALETTE].map(([label, color]) => (
                <Button key={`${what}-${color}`} plain label={`${name}: ${label}`} onPress={() => paint($, what, color)}>
                  <Box width={3} height={1.1} justifyContent="center" alignItems="center" backgroundColor={color}>
                    <Text size="footnote" weight="bold" color="#FFFFFF">{now === color ? '✓' : ' '}</Text>
                  </Box>
                </Button>
              ))}
              <Box width={16}>
                <Input
                  key={`hex-${what}`} placeholder={now} submitLabel="set"
                  onSubmit={async (text: string) => {
                    const color = hexOf(text)
                    if (color === undefined) $.ui.toast('Type a color like #338CED.')
                    else await paint($, what, color)
                  }}
                />
              </Box>
            </Box>
          ))}
          <Box><Button key="colors-reset" dimColor onPress={() => resetColors($)}>Reset colors</Button></Box>
        </Box>
      )
    }

    const body = tab === 'colors' ? palette(data)
      : data === undefined ? <Text color="inactive">{problem ?? 'Counting…'}</Text>
      : tab === 'days' ? days(data) : tab === 'models' ? models(data) : overview(data)

    return (
      <Box flexDirection="column" gap="sm">
        <Box justifyContent="space-between" alignItems="center" gap="sm">
          {bar}
          <Button key="refresh" dimColor onPress={() => refresh($)}>{isLoading ? 'Counting…' : 'Refresh'}</Button>
        </Box>
        <Box justifyContent="space-between" flexWrap="wrap" gap="sm">
          <Box gap="xs">{TABS.map(([key, label]) => pill(`tab-${key}`, label, tab === key, showTab(key)))}</Box>
          {tab !== 'colors' && <Box gap="xs">{RANGES.map(([key, label]) => pill(`range-${key}`, label, range === key, showRange(key)))}</Box>}
        </Box>
        {body}
        {data && tab !== 'colors' && (
          <Text size="footnote" color="inactive">{problem ?? `As of ${data.time} · This computer only · Tokens include cache and subagents`}</Text>
        )}
      </Box>
    )
  })
}
