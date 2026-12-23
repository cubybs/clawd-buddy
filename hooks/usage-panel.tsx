import { atom, read, update } from 'claude-code'
import type { EngineInterface, On } from 'claude-code'

import type { Range, Tab, UsageData } from '../types'
import type { ChartProps } from './chart'
import { PICKER, WHEEL } from './color'
import { CLAY, PALETTE, RANGES, calendar, colorOf, daily, dayName, figures, hexOf, hourName, modelIds, modelName, percent, short, ticks, topModels, whole } from './usage'
import type { Colors } from './usage'
import type { Pick, WheelProps } from './wheel'

const FRESH_MS = 60_000
const COMMAND = 'buddy-usage'
const TABS: readonly (readonly [Tab, string])[] = [['overview', 'Overview'], ['days', 'Days'], ['models', 'Models'], ['colors', 'Colors']]

// See-through grays: they suit a light and a dark theme alike.
const FILL = '#80808029'
const PICKED = '#80808052'
// A gap down counts in half lines: this is 8 px either way.
const GAP = 0.8
const PILL = 1.5
// A letter of the small text in columns, a little more than most take.
const SMALL = 0.75

const usage = atom({ plugin: 'clawd-buddy', key: 'usage' } as const, { isLoading: false }, { shape: 'usage-1' })
const view = atom({ plugin: 'clawd-buddy', key: 'view' } as const, { isOpen: false, tab: 'overview', range: 'all', paint: 'mascot' }, { shape: 'view-3' })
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

// While the wheel is dragged the color shows at once, and is kept at the end.
async function paint($: EngineInterface, what: string, color: string, isDone: boolean): Promise<void> {
  await update($, colors, was => ({ ...was, [what]: color }))
  if (isDone) await $.store.set('colors', await read($, colors))
}

async function unpaint($: EngineInterface, what: string): Promise<void> {
  await update($, colors, was => Object.fromEntries(Object.entries(was).filter(([key]) => key !== what)))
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

  on('ui.message', { element: 'wheel' }, async ($, e, next) => {
    const { what, color, isDone } = e.data as Pick
    if (hexOf(color) !== undefined) await paint($, what, color, isDone)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || e.props.hasSurvey) return next(e)

    const { Box, Text, Button, Input, Svg, Client } = $.ui.resolve(e)
    const { data, isLoading, problem } = await read($, usage)
    const { isOpen, tab, range, paint: painted } = await read($, view)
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

    // Every tab is as tall as the others, so that nothing jumps. What a tab
    // holds is measured in lines and has to fit; only the width changes this.
    const isWide = columns >= 84
    const isTight = columns < 54
    const lines = isWide ? 10 : 11.5

    const pill = (key: string, label: string, isPicked: boolean, onPress: () => Promise<unknown>) => (
      <Button key={key} plain label={label} onPress={onPress}>
        <Box height={PILL} alignItems="center" paddingX="sm" backgroundColor={isPicked ? PICKED : undefined}>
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

    // What to color on the one side, its color on the other.
    const palette = () => {
      const things = [
        ['mascot', 'Mascot', picked.mascot ?? CLAY],
        ['calendar', 'Calendar', picked.calendar ?? PALETTE[0][1]],
        // The newest ones: more would not fit.
        ...(data ? modelIds(data).slice(isWide ? -10 : -8).map(id => [id, modelName(id), colorOf(data, picked, id)] as const) : []),
      ] as const
      const [what, name, now] = things.find(([id]) => id === painted) ?? things[0]
      const pairs = Array.from({ length: Math.ceil(things.length / 2) }, (_, i) => things.slice(i * 2, i * 2 + 2))

      const list = (
        <Box flexDirection="column" gap={0.2} width={isWide ? 30 : undefined}>
          {pairs.map(pair => (
            <Box gap={0.5}>
              {pair.map(([id, label, color]) => (
                <Box width="50%">
                  <Button key={`paint-${id}`} plain label={`Color ${label}`} onPress={() => update($, view, was => ({ ...was, paint: id }))}>
                    <Box height={1.3} alignItems="center" gap={isTight ? 0.6 : 1} paddingX={isTight ? 0.3 : 0.8} backgroundColor={id === what ? PICKED : undefined}>
                      <Box width={isTight ? 1.2 : 1.7} height={isTight ? 0.5 : 0.7} flexShrink={0} backgroundColor={color} />
                      <Text color={id === what ? 'text' : 'inactive'} weight={id === what ? 'semibold' : 'regular'} wrap="truncate-end">{label}</Text>
                    </Box>
                  </Button>
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      )
      const swatches = (
        <Box flexWrap="wrap" columnGap={0.5} rowGap={0.4}>
          {[['Clay', CLAY] as const, ...PALETTE].map(([label, color]) => (
            <Button key={`swatch-${color}`} plain label={`${name}: ${label}`} onPress={() => paint($, what, color, true)}>
              <Box width={2.2} height={0.92} justifyContent="center" alignItems="center" backgroundColor={color}>
                <Text size="footnote" weight="bold" color="#FFFFFF">{now === color ? '✓' : ' '}</Text>
              </Box>
            </Button>
          ))}
        </Box>
      )
      const typed = (
        <Box gap={GAP} alignItems="center">
          <Box width={13}>
            <Input
              key="hex" placeholder={now} submitLabel="set"
              onSubmit={async (text: string) => {
                const color = hexOf(text)
                if (color === undefined) $.ui.toast('Type a color like #338CED.')
                else await paint($, what, color, true)
              }}
            />
          </Box>
          <Button key="color-default" dimColor onPress={() => unpaint($, what)}>Default</Button>
        </Box>
      )

      return (
        <Box gap={isTight ? 1.4 : 2.5}>
          <Box width={PICKER.columns} height={PICKER.rows} flexShrink={0}>
            <Box width={PICKER.columns} height={PICKER.wheelRows} alignItems="center" justifyContent="center">
              <Svg source={WHEEL} alt="Color wheel" />
            </Box>
            <Box position="absolute" top={0} left={0} width={PICKER.columns} height={PICKER.rows}>
              <Client key="wheel" module="./wheel.tsx" props={{ what, color: now } satisfies WheelProps} width={PICKER.columns} height={PICKER.rows} />
            </Box>
          </Box>
          {isWide ? list : null}
          <Box flexDirection="column" flexGrow={1} minWidth={0} gap={isWide ? 1.2 : GAP}>
            {isWide ? (
              <Box gap={1.2} alignItems="center">
                <Box width={4} height={1.7} backgroundColor={now} />
                <Box flexDirection="column">
                  <Text color="text" weight="semibold">{name}</Text>
                  <Text size="footnote" color="inactive">{now}</Text>
                </Box>
              </Box>
            ) : list}
            {swatches}
            {typed}
          </Box>
        </Box>
      )
    }

    const body = tab === 'colors' ? palette()
      : data === undefined ? <Text color="inactive">{problem ?? 'Counting…'}</Text>
      : tab === 'days' ? days(data) : tab === 'models' ? models(data) : overview(data)
    const foot = tab === 'colors' ? 'Drag on the wheel or pick a swatch. The bar below the wheel sets the brightness.'
      : problem ?? (data ? `As of ${data.time} · This computer only · Tokens include cache and subagents` : ' ')

    return (
      <Box flexDirection="column" gap={GAP}>
        <Box justifyContent="space-between" alignItems="center" gap="sm">
          {bar}
          <Button key="refresh" dimColor onPress={() => refresh($)}>{isLoading ? 'Counting…' : 'Refresh'}</Button>
        </Box>
        <Box flexDirection={isTight ? 'column' : 'row'} justifyContent="space-between" gap={GAP / 2}>
          <Box gap={0.5}>{TABS.map(([key, label]) => pill(`tab-${key}`, label, tab === key, showTab(key)))}</Box>
          <Box gap={0.5}>
            {tab === 'colors' ? pill('colors-reset', 'Reset all', false, () => resetColors($))
              : RANGES.map(([key, label]) => pill(`range-${key}`, label, range === key, showRange(key)))}
          </Box>
        </Box>
        <Box flexDirection="column" height={lines} overflow="hidden">{body}</Box>
        <Text size="footnote" color="inactive" wrap="truncate-end">{foot}</Text>
      </Box>
    )
  })
}
