import { atom, read, update } from 'claude-code'
import type { EngineInterface, On } from 'claude-code'

import type { Game, Range, Tab, UsageData } from '../types'
import { awardsNow, checkAwards, keepScore } from './awards'
import type { ChartProps } from './chart'
import type { Look } from './figure'
import type { GameProps, Scored } from './game'
import { FILL, GAP, SMALL, fit, pill } from './parts'
import { checkStreak, festiveNow } from './party'
import { petNow } from './pet-page'
import { RIVALS } from './rivals'
import { colorsNow, dressNow, drawSettings } from './settings'
import type { SkyProps } from './sky'
import { languageNow } from './speech'
import { drawTrophies, shelfCount } from './trophies'
import { drawSound, drawUltra, toggleUltra, ultraNow } from './ultra'
import { PALETTE, RANGES, calendar, colorOf, daily, dayName, figures, modelIds, modelName, percent, short, ticks, topModels, whole } from './usage'
import { yearOn } from './year'
import { showOf } from './year-page'

// How tall the strip of a holiday's weather is, in the panel's first row.
const SKY = 1.6

// The boss's button.
const ULTRA = '#D97757'
const BOLT = '⚡\uFE0E'

const FRESH_MS = 60_000
const TABS = ['overview', 'days', 'models', 'trophies', 'games'] as const
const GAMES = ['run', 'duel'] as const

const usage = atom({ plugin: 'clawd-buddy', key: 'usage' } as const, { isLoading: false }, { shape: 'usage-1' })
const view = atom({ plugin: 'clawd-buddy', key: 'view' } as const, { isOpen: false, tab: 'overview', range: 'all', last: 'overview', game: 'run' }, { shape: 'view-6' })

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
    countedAt = await $.clock.now()
    await update($, usage, () => ({ isLoading: false, data, at: countedAt }))
  } catch {
    // Older figures stay on show, with the line that they are not current.
    await update($, usage, now => ({ ...now, isLoading: false, problem: 'failed' }))
  } finally {
    isCounting = false
  }
  await checkStreak($)
  await checkAwards($)
}

export async function toggleUsage($: EngineInterface): Promise<boolean> {
  const isOpen = !(await read($, view)).isOpen
  await update($, view, was => ({ ...was, isOpen }))
  await $.store.set('isUsageOpen', isOpen)
  return isOpen
}

// Where the days are that his flame counts.
export async function showDays($: EngineInterface): Promise<void> {
  const { isOpen, tab } = await read($, view)
  if (!isOpen || tab === 'overview') await toggleUsage($)
  await update($, view, was => ({ ...was, tab: 'overview' as const }))
}

async function playGame($: EngineInterface, game: Game): Promise<void> {
  await update($, view, was => ({ ...was, tab: 'games' as const, game }))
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
  on('command.run', { command: 'buddy-usage' }, async $ => {
    const { words } = await languageNow($)
    return { text: (await toggleUsage($)) ? words.panelOpen : words.panelFolded }
  })

  on('session.attach', async ($, e, next) => {
    if (e.surface === 'desktop') await show($)
    return next(e)
  })

  on('ui.message', { element: 'game' }, async ($, e, next) => {
    const { game, score } = e.data as Scored
    await keepScore($, game, score)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || e.props.hasSurvey) return next(e)

    const table = $.ui.resolve(e)
    const { Box, Text, Button, Svg, Client } = table
    const { data, isLoading, problem: failure } = await read($, usage)
    const { words } = await languageNow($)
    const problem = failure && words.problem
    const amount = (n: number) => short(n, words)
    const { isOpen, range, game, ...shown } = await read($, view)
    const isUltra = (await ultraNow($)).phase === 'on'
    // His page is there as long as he is.
    const tab = shown.tab === 'ultra' && !isUltra ? shown.last : shown.tab
    const picked = await colorsNow($)
    const columns = e.props.bodyColumns
    const isWide = columns >= 84
    const isTight = columns < 54
    // Its tabs, and beside them the ranges, are two rows where one is too short.
    const isStacked = columns < 74

    const brief = data && words.brief(
      amount(figures({ ...data, days: { [data.today]: data.days[data.today] ?? { messages: 0, hours: [], tokens: {}, sessions: [] } } }, 'all').tokens),
      amount(figures(data, '7').tokens),
    )
    // While there is music, how loud it is can be changed from everywhere.
    const hasSound = isUltra && (!isOpen || tab !== 'ultra')
    // Beside it are its title, and the buttons at the right.
    const free = columns - words.usage.length - (isOpen ? (isTight ? 15 : isStacked ? 22 : 21 + words.refresh.length) : isUltra ? 14 : 5) - (hasSound ? 15 : 0)
    const bar = (
      <Button key="usage-toggle" plain label={isOpen ? words.foldUsage : words.openUsage} onPress={() => toggleUsage($)}>
        <Box gap="sm" alignItems="center">
          <Box flexShrink={0}><Text color="inactive">{isOpen ? '▾' : '▸'}</Text></Box>
          <Box flexShrink={0}><Text color="text" weight="semibold" wrap="truncate-end">{words.usage}</Text></Box>
          {free < 12 ? null : <Text size="footnote" color="inactive" wrap="truncate-end">{fit(brief ?? problem ?? words.counting, free)}</Text>}
        </Box>
      </Button>
    )
    const toggleBoss = async () => {
      const isOn = await toggleUltra($)
      await update($, view, was => (isOn ? { ...was, tab: 'ultra' as const, last: was.tab === 'settings' || was.tab === 'ultra' ? was.last : was.tab } : { ...was, tab: was.tab === 'ultra' ? was.last : was.tab }))
    }
    const boss = (
      <Button key="ultra" plain label={isUltra ? words.boss.off : words.boss.on} onPress={toggleBoss}>
        <Box height={1.5} alignItems="center" paddingX="sm" backgroundColor={isUltra ? ULTRA : `${ULTRA}40`}>
          <Text color={isUltra ? '#141413' : 'text'} weight="semibold" wrap="truncate-end">{isTight ? BOLT : `${BOLT} Ultra`}</Text>
        </Box>
      </Button>
    )
    const sound = hasSound ? await drawSound($, table, 10) : null
    // Folded, it still has what ends the noise.
    if (!isOpen) return !isUltra ? bar : (
      <Box justifyContent="space-between" alignItems="center" gap="sm">
        {bar}
        <Box gap={0.5} alignItems="center">{sound}{boss}</Box>
      </Box>
    )

    // Every tab is as tall as the others, so that nothing jumps. What a tab
    // holds is measured in lines and has to fit; only the width changes this.
    const lines = isWide ? 10 : 11.5

    const showTab = (to: Tab) => () => update($, view, was => ({ ...was, tab: to }))
    const showRange = (to: Range) => () => update($, view, was => ({ ...was, range: to, tab: was.tab === 'year' || was.tab === 'ultra' ? 'overview' : was.tab }))

    const overview = (from: UsageData) => {
      const sum = figures(from, range)
      const tiles = [
        [words.sessions, whole(sum.sessions, words)],
        [words.messages, whole(sum.messages, words)],
        [words.tokens, amount(sum.tokens)],
        [words.activeDays, whole(sum.activeDays, words)],
        [words.peakHour, sum.peakHour === undefined ? '–' : words.hour(sum.peakHour)],
        [words.favoriteModel, sum.models[0]?.name ?? '–'],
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
          <Box alignItems="flex-start"><Svg {...calendar(from, weeks, picked.calendar ?? PALETTE[0][1], isWide, words)} /></Box>
        </Box>
      )
    }

    const days = (from: UsageData) => {
      // Two bars to three columns are the thinnest still told apart.
      const list = daily(from, range).slice(-Math.max(7, Math.floor((columns - 8) * 1.5)))
      const active = list.filter(day => day.tokens > 0)
      if (active.length === 0) return <Text color="inactive">{words.noUsage}</Text>
      const total = active.reduce((sum, day) => sum + day.tokens, 0)
      const peak = active.reduce((most, day) => (day.tokens > most.tokens ? day : most))
      const ids = modelIds(from).filter(id => active.some(day => day.models.some(([model]) => model === id)))
      const series = ids.map(id => ({ name: modelName(id), color: colorOf(from, picked, id) }))
      const said = fit(words.average(amount(total / active.length), amount(peak.tokens), dayName(peak.day, words)), columns)
      // The chart takes the lines that the legend leaves.
      const legend = series.reduce((sum, one) => sum + one.name.length * SMALL + 2.8, 0)
      const isOneLine = legend + said.length * SMALL + 1 <= columns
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

    const models = (from: UsageData) => {
      const shares = topModels(figures(from, range).models, isWide ? 5 : 6, words)
      if (shares.length === 0) return <Text color="inactive">{words.noUsage}</Text>
      return (
        <Box flexDirection="column" gap={GAP}>
          {shares.map(model => (
            <Box flexDirection="column" gap={0.3}>
              <Box justifyContent="space-between" gap={GAP}>
                <Box gap={GAP} alignItems="center" minWidth={0}>
                  <Box flexShrink={0}><Text color="text" weight="semibold" wrap="truncate-end">{model.name}</Text></Box>
                  <Text size="footnote" color="inactive" wrap="truncate-end">{fit(words.flow(amount(model.input), amount(model.output), amount(model.cache)), isTight ? columns - model.name.length - 5 : columns)}</Text>
                </Box>
                <Box flexShrink={0}><Text color="text" tabular wrap="truncate-end">{`${columns < 60 ? '' : `${amount(model.tokens)} · `}${percent(model.percent, words)}`}</Text></Box>
              </Box>
              <Box height={0.3} backgroundColor={FILL}>
                <Box height={0.3} width={`${Math.max(1, Math.round(model.percent))}%`} backgroundColor={colorOf(from, picked, model.id)} />
              </Box>
            </Box>
          ))}
        </Box>
      )
    }

    const { play } = words
    const room = { columns, isWide, isTight }
    const settings = tab === 'settings' ? await drawSettings($, table, data, room) : undefined
    const arcade = async () => {
      const { start, again, score, best, yours, his, youWon, heWon, draw } = play
      const props: GameProps = {
        game, look: await lookOf($), pet: await petNow($), best: (await awardsNow($)).scores[game], rows: lines,
        words: { start, again, score, best, yours, his, youWon, heWon, draw },
        hits: Object.fromEntries(RIVALS.map(({ id, name }) => [id, play.hit(name)])),
      }
      return <Client key="game" module="./game.tsx" props={props} width="100%" height={lines} />
    }
    const body = settings ? settings.body
      : tab === 'ultra' ? await drawUltra($, table, data, room, lines)
      : tab === 'games' ? await arcade()
      : tab === 'year' && data ? await showOf($, table, data, await lookOf($), lines)
      : tab === 'trophies' ? await drawTrophies($, table, room, lines, to => playGame($, to))
      : data === undefined ? <Text color="inactive">{problem ?? words.counting}</Text>
      : tab === 'days' ? days(data) : tab === 'models' ? models(data) : overview(data)
    const foot = fit(settings?.foot ?? (tab === 'ultra' ? words.boss.foot : undefined) ?? (tab === 'games' ? play.help[game] : undefined) ?? (tab === 'trophies' ? play.shelfHint : undefined) ?? (tab === 'year' && data ? words.feast.year.foot(dayName(Object.keys(data.days).filter(day => day.startsWith(String(yearOn(data)))).sort()[0] ?? data.today, words)) : undefined) ?? problem ?? (data ? words.foot(data.time) : ' '), columns)
    const toggleSettings = () => update($, view, was => ({ ...was, tab: was.tab === 'settings' ? was.last : 'settings', last: was.tab === 'settings' || was.tab === 'ultra' ? was.last : was.tab }))

    // Beside the settings' own there is room for these in a wide panel alone; a
    // narrow one has two rows for the settings' own.
    const back = pill(table, 'settings-back', words.closeSettings, false, toggleSettings, '‹')
    const tabs = settings && columns < 88 ? [back, ...(isStacked ? settings.tabs.slice(0, 3) : [])]
      : TABS.map(key => pill(table, `tab-${key}`, key === 'trophies' ? play.trophies : key === 'games' ? play.arcade : words[key], tab === key, showTab(key)))
    const beside = settings ? (isStacked ? settings.tabs.slice(3) : settings.tabs)
      : tab === 'trophies' ? <Box height={1.5} alignItems="center" paddingX="sm"><Text color="inactive" tabular>{await shelfCount($)}</Text></Box>
      : tab === 'games' ? GAMES.map(one => pill(table, `game-${one}`, play.games[one], one === game, () => playGame($, one)))
      : [
        ...RANGES.map((key, i) => pill(table, `range-${key}`, words.ranges[i] ?? key, range === key && tab !== 'year' && tab !== 'ultra', showRange(key))),
        data ? pill(table, 'tab-year', `✦ ${yearOn(data)}`, tab === 'year', showTab('year')) : null,
      ]

    const festive = await festiveNow($)
    return (
      <Box flexDirection="column" gap={GAP}>
        <Box justifyContent="space-between" alignItems="center" gap="sm">
          {bar}
          {/* In room of its own: over the panel it would take the clicks of every button. */}
          {festive && !isTight ? (
            <Box width={0} flexGrow={1} height={SKY} overflow="hidden">
              <Client key="sky" module="./sky.tsx" props={{ id: festive.id, rows: SKY } satisfies SkyProps} width="100%" height={SKY} />
            </Box>
          ) : null}
          <Box gap={0.5} alignItems="center">
            {sound}
            {boss}
            {isStacked ? pill(table, 'refresh', words.refresh, isLoading, () => refresh($), '↻')
              : <Button key="refresh" dimColor onPress={() => refresh($)}>{isLoading ? words.counting : words.refresh}</Button>}
            {pill(table, 'settings', settings ? words.closeSettings : words.settings, settings !== undefined, toggleSettings, '⚙\uFE0E')}
          </Box>
        </Box>
        <Box flexDirection={isStacked ? 'column' : 'row'} justifyContent="space-between" gap={GAP / 2}>
          <Box gap={0.5}>{tabs}</Box>
          <Box gap={0.5}>{beside}</Box>
        </Box>
        <Box flexDirection="column" height={lines} overflow="hidden">{body}</Box>
        <Text size="footnote" color="inactive" wrap="truncate-end">{foot}</Text>
      </Box>
    )
  })
}
