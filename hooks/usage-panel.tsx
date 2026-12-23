import { atom, read, update } from 'claude-code'
import type { EngineInterface, On } from 'claude-code'

import type { Range, Tab, UsageData } from '../types'
import type { ChartProps } from './chart'
import type { Look } from './figure'
import { FILL, GAP, pill } from './parts'
import { colorsNow, dressNow, drawSettings } from './settings'
import { PALETTE, RANGES, calendar, colorOf, daily, dayName, figures, hourName, modelIds, modelName, percent, short, ticks, topModels, whole } from './usage'

const FRESH_MS = 60_000
const COMMAND = 'buddy-usage'
const TABS: readonly (readonly [Tab, string])[] = [['overview', 'Overview'], ['days', 'Days'], ['models', 'Models']]

// A letter of the small text in columns, a little more than most take.
const SMALL = 0.75

const usage = atom({ plugin: 'clawd-buddy', key: 'usage' } as const, { isLoading: false }, { shape: 'usage-1' })
const view = atom({ plugin: 'clawd-buddy', key: 'view' } as const, { isOpen: false, tab: 'overview', range: 'all', last: 'overview' }, { shape: 'view-4' })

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
  await $.command.register({ name: COMMAND, description: "Open or fold the mascot's usage panel", immediate: true })
  // Already there when the plugin is loaded into a running session.
  if ((await $.session.surfaces()).includes('desktop')) await show($)
}

export async function refreshUsage($: EngineInterface): Promise<void> {
  if (isShown && (await $.clock.now()) - countedAt >= FRESH_MS) await refresh($)
}

// How he is drawn: dressed and colored as picked, and sitting while the panel is open.
export async function lookOf($: EngineInterface): Promise<Look> {
  return { ...(await dressNow($)), isSitting: (await read($, view)).isOpen }
}

export function registerUsage(on: On): void {
  on('command.run', { command: 'buddy-usage' }, async $ => ({ text: (await toggleUsage($)) ? 'Usage panel open.' : 'Usage panel folded.' }))

  on('session.attach', async ($, e, next) => {
    if (e.surface === 'desktop') await show($)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || e.props.hasSurvey) return next(e)

    const table = $.ui.resolve(e)
    const { Box, Text, Button, Svg, Client } = table
    const { data, isLoading, problem } = await read($, usage)
    const { isOpen, tab, range } = await read($, view)
    const picked = await colorsNow($)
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

    // Every tab is as tall as the others, so that nothing jumps. What a tab
    // holds is measured in lines and has to fit; only the width changes this.
    const isWide = columns >= 84
    const isTight = columns < 54
    const lines = isWide ? 10 : 11.5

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
      const across = isWide ? 6 : 3
      const rows = Array.from({ length: tiles.length / across }, (_, i) => tiles.slice(i * across, (i + 1) * across))
      // A week is 14 px wide, a column about 8.
      const weeks = Math.max(12, Math.min(52, Math.floor(columns * 0.59)))
      return (
        <Box flexDirection="column" gap={GAP}>
          {rows.map(row => (
            <Box gap={GAP}>
              {row.map(([label, value]) => (
                <Box flexDirection="column" justifyContent="center" flexGrow={1} width={`${Math.floor(90 / across)}%`} height={2.9} minWidth={0} paddingX={1} gap={0.2} backgroundColor={FILL}>
                  <Text size="footnote" color="inactive" wrap="truncate-end">{label}</Text>
                  <Text size="heading" weight="semibold" color="text" wrap="truncate-end">{value}</Text>
                </Box>
              ))}
            </Box>
          ))}
          <Box alignItems="flex-start"><Svg {...calendar(from, weeks, picked.calendar ?? PALETTE[0][1], isWide)} /></Box>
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
      const series = ids.map(id => ({ name: modelName(id), color: colorOf(from, picked, id) }))
      const said = `Average ${short(total / active.length)} per active day · Most ${short(peak.tokens)} on ${dayName(peak.day)}`
      // The chart takes the lines that the legend leaves.
      const legend = series.reduce((sum, one) => sum + one.name.length * SMALL + 2.8, 0)
      const isOneLine = legend + said.length * SMALL + 1 <= columns
      const below = isOneLine ? 1 : 1 + Math.ceil(legend / columns)
      const chart: ChartProps = {
        series,
        ticks: ticks(peak.tokens).map(at => ({ at, text: short(at) })),
        bars: list.map(day => ({
          name: dayName(day.day),
          total: short(day.tokens),
          parts: day.models.map(([id, tokens]) => ({ series: ids.indexOf(id), tokens, text: short(tokens) })),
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

    const models = (from: UsageData) => {
      const shares = topModels(figures(from, range).models, isWide ? 5 : 6)
      if (shares.length === 0) return <Text color="inactive">No usage in this time.</Text>
      return (
        <Box flexDirection="column" gap={GAP}>
          {shares.map(model => (
            <Box flexDirection="column" gap={0.3}>
              <Box justifyContent="space-between" gap={GAP}>
                <Box gap={GAP} alignItems="center" minWidth={0}>
                  <Box flexShrink={0}><Text color="text" weight="semibold" wrap="truncate-end">{model.name}</Text></Box>
                  <Text size="footnote" color="inactive" wrap="truncate-end">{`In ${short(model.input)} · Out ${short(model.output)} · Cache ${short(model.cache)}`}</Text>
                </Box>
                <Box flexShrink={0}><Text color="text" tabular wrap="truncate-end">{`${short(model.tokens)} · ${percent(model.percent)}`}</Text></Box>
              </Box>
              <Box height={0.3} backgroundColor={FILL}>
                <Box height={0.3} width={`${Math.max(1, Math.round(model.percent))}%`} backgroundColor={colorOf(from, picked, model.id)} />
              </Box>
            </Box>
          ))}
        </Box>
      )
    }

    const settings = tab === 'settings' ? await drawSettings($, table, data, { columns, isWide, isTight }) : undefined
    const body = settings ? settings.body
      : data === undefined ? <Text color="inactive">{problem ?? 'Counting…'}</Text>
      : tab === 'days' ? days(data) : tab === 'models' ? models(data) : overview(data)
    const foot = settings?.foot ?? problem ?? (data ? `As of ${data.time} · This computer only · Tokens include cache and subagents` : ' ')
    const toggleSettings = () => update($, view, was => ({ ...was, tab: was.tab === 'settings' ? was.last : 'settings', last: was.tab === 'settings' ? was.last : was.tab }))

    return (
      <Box flexDirection="column" gap={GAP}>
        <Box justifyContent="space-between" alignItems="center" gap="sm">
          {bar}
          <Box gap={0.5} alignItems="center">
            <Button key="refresh" dimColor onPress={() => refresh($)}>{isLoading ? 'Counting…' : 'Refresh'}</Button>
            {pill(table, 'settings', settings ? 'Close settings' : 'Settings', settings !== undefined, toggleSettings, '⚙\uFE0E')}
          </Box>
        </Box>
        <Box flexDirection={isTight ? 'column' : 'row'} justifyContent="space-between" gap={GAP / 2}>
          <Box gap={0.5}>{TABS.map(([key, label]) => pill(table, `tab-${key}`, label, tab === key, showTab(key)))}</Box>
          <Box gap={0.5}>
            {settings ? settings.tabs
              : RANGES.map(([key, label]) => pill(table, `range-${key}`, label, range === key, showRange(key)))}
          </Box>
        </Box>
        <Box flexDirection="column" height={lines} overflow="hidden">{body}</Box>
        <Text size="footnote" color="inactive" wrap="truncate-end">{foot}</Text>
      </Box>
    )
  })
}
