import type { EngineInterface, On } from 'claude-code'

import type { Place } from '../types'
import { awardsNow, keepScore } from './awards'
import { countNow, refresh, show } from './counter'
import { feasts } from './feast-page'
import { body, pictureOf } from './figure'
import type { Frame, Look } from './figure'
import { spelled } from './flags'
import type { GameProps, Scored } from './game'
import { himNow, isAtWork, isDozingNow } from './him'
import { nameInk, spotOf, tagOf } from './name-tag'
import type { Neighbor } from './name-tag'
import { COLUMN, FILL, LINE, fit, pill, pillOf } from './parts'
import type { Room, Table } from './parts'
import { partNow, todayNow } from './party'
import { HEARTS, drawPets, heartsNow, petNameNow } from './pet-page'
import { standing } from './ranks'
import type { Trophy } from './ranks'
import { restNow, stilled } from './rest'
import { RIVALS } from './rivals'
import type { RoomProps } from './room'
import { BOSS_CLOSE, CALENDAR_WEEKS, FEET, FIRESIDE, GIFT, HOME, LIST, MANTEL, ROOM_TALL, ROOM_WIDE, SEAT, SPOTS, STATIONS, arenaOf, closeOf, isCloseTo, roomOf, standOf, wholeOf } from './room-art'
import { MIDDLE, stillOf } from './room-still'
import { colorsNow, drawColors, drawLanguages, drawLooks, drawPieces, openGift, resetColors } from './settings'
import { languageNow } from './speech'
import { BADGE, ICONS, badge } from './sprites'
import { drawStreak } from './streak-page'
import { drawStrip } from './strip-panel'
import { drawTrophies, shelfCount } from './trophies'
import { BOSS_NAME, drawSound, drawUltra, toggleUltra, ultraNow } from './ultra'
import { PALETTE, RANGES, dayName, figures, levelsOf, short } from './usage'
import { drawDays, drawModels, drawOverview } from './usage-page'
import { goTo, toggleNames, toggleRoom, toggleSmall, turnTo, viewNow } from './view'
import { drawWork, jobsNow, stepsIn, workCount, workNow } from './work'
import { yearOn } from './year'
import { showOf } from './year-page'

// His room above the prompt: folded to one line, all of it, or one thing in it with
// what it holds beside it.

// All of it is as tall whatever is opened, so that nothing jumps, and no taller than
// what the app shows of it at once: 15 lines and a little of a window that is large
// enough, half of it of any other. Below the least there is no room for the pages.
const MOST = 16
const LEAST = 12
const BAR = 1.5
// A gap of 0.8 half lines, as between everything here.
const SPACE = 0.4
const FOOT = 0.9
// From how many columns on the names fit into the picture, and he beside a page.
const NAMED = 80
// How tall a step is on the sheet at the wall.
const ROW = 0.78
const BESIDE = 72
const BETWEEN = 1.5
// The most a game grows to: taller, there would be too little of the way ahead.
const GAME = 11.5

const ULTRA = '#D97757'
const BOLT = '⚡\uFE0E'
const INK = '#F5F4EE'
const PLATE = '#141413D9'
const NONE = '#00000000'
const EDGE = '#FFE9B8'

const ALL = wholeOf(ROOM_WIDE, ROOM_TALL)
const GAMES = ['run', 'duel'] as const
const CHARTS = ['overview', 'days', 'models', 'feasts'] as const
const CLOSETS = ['looks', 'mascot', 'colors'] as const

type Tab = { key: string; label: string; isPicked: boolean; onPress: () => unknown }
type Page = { title?: string; tabs?: Tab[]; aside?: Tab[]; note?: string; foot: string; draw: (room: Room) => unknown }

// As dressed, for all that draws him somewhere else.
export function lookFrom({ hasBow, color, flag, wear }: Omit<Look, 'isSitting'>): Look {
  return { hasBow, color, flag, wear, isSitting: false }
}

export async function openStreak($: EngineInterface): Promise<void> {
  if (!(await viewNow($)).isOpen) await toggleRoom($)
  await goTo($, 'streak')
}

export function registerRoom(on: On): void {
  on('command.run', { command: 'buddy-usage' }, async $ => {
    const { words } = await languageNow($)
    return { text: (await toggleRoom($)) ? words.panelOpen : words.panelFolded }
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

    const isResting = await restNow($)
    const table: Table = stilled($.ui.resolve(e), isResting)
    const { Box, Text, Button, Svg, Client } = table
    const { data, isLoading, problem: failure } = await countNow($)
    const { words } = await languageNow($)
    const { room: say, play } = words
    const problem = failure && words.problem
    const { isOpen, isSmall, from, range, chart, closet, game, hasNames, ...shown } = await viewNow($)
    const { phase, strikes } = await ultraNow($)
    const isUltra = phase === 'on'
    // The boss's page is there as long as he is.
    const at = shown.at === 'ultra' && !isUltra ? '' : shown.at
    const columns = e.props.bodyColumns
    const isTight = columns < 54
    // `maxRows` is the same in every window; this is what is seen without scrolling.
    // Until the app has measured it, it says 1.
    const seen = e.props.scroll.bodyRows
    const height = seen <= 1 ? MOST : Math.max(LEAST, Math.min(MOST, seen))
    const tallest = height - BAR - SPACE

    const today = data?.days[data.today]
    const brief = data && words.brief(short(today ? figures({ ...data, days: { [data.today]: today } }, 'all').tokens : 0, words), short(figures(data, '7').tokens, words))
    const { tokens, earned, scores } = await awardsNow($)
    const { rank } = standing(tokens)

    const toggleBoss = async () => {
      const isOn = await toggleUltra($)
      // Where there is no room for him beside it, his page would hide him.
      if (!isOn) await goTo($, '')
      else if (columns >= BESIDE) await goTo($, 'ultra')
    }
    const boss = (
      <Button key="ultra" plain label={isUltra ? words.boss.off : words.boss.on} onPress={toggleBoss}>
        <Box height={BAR} alignItems="center" paddingX="sm" backgroundColor={ULTRA}>
          <Text color="#141413" weight="semibold" wrap="truncate-end">{isTight ? `${BOLT} ✕` : `${BOLT} Ultra ✕`}</Text>
        </Box>
      </Button>
    )
    // While there is music, how loud it is can be changed from everywhere.
    const hasSound = isUltra && (!isOpen || at !== 'ultra')
    const hasRank = isOpen && columns >= 60
    // How far he is with the list, while he is at it.
    const count = isOpen && at === '' && columns >= 60 ? await workCount($) : ''
    // Beside it are its title, and the buttons at the right.
    const free = columns - say.title.length - 3
      - (isOpen ? 9 + (hasRank ? play.ranks[rank].length : 0) + (columns >= NAMED ? pillOf(say.names) : 0) + (count === '' ? 0 : count.length + 10) : 0)
      - (isUltra ? 12 : 0) - (hasSound ? 15 : 0)
    const bar = (
      <Button key="usage-toggle" plain label={isOpen ? say.fold : say.open} onPress={() => toggleRoom($)}>
        <Box gap="sm" alignItems="center">
          <Box flexShrink={0}><Text color="inactive">{isOpen ? '▾' : '▸'}</Text></Box>
          <Box flexShrink={0}><Text color="text" weight="semibold" wrap="truncate-end">{say.title}</Text></Box>
          {free < 12 ? null : <Text size="footnote" color="inactive" wrap="truncate-end">{fit(brief ?? problem ?? words.counting, free)}</Text>}
        </Box>
      </Button>
    )
    const sound = hasSound ? await drawSound($, table, 10) : null
    if (!isOpen && !isSmall && phase === 'off') return drawStrip($, table, { columns, isLow: seen > 1 && seen < LEAST, isResting, rank, brief: brief ?? problem ?? words.counting })
    // One line: him it has beside the prompt then. It still has what ends the noise.
    if (!isOpen) return (
      <Box justifyContent="space-between" alignItems="center" gap="sm">
        {bar}
        <Box gap={0.5} alignItems="center">{isUltra ? [sound, boss] : phase === 'off' ? pill(table, 'folded-large', say.large, false, () => toggleSmall($), '+') : null}</Box>
      </Box>
    )

    const picked = await colorsNow($)
    const him = await himNow($)
    const look = lookFrom(him)
    const petName = await petNameNow($)
    const { hearts, cares } = await heartsNow($)
    const part = await partNow($)
    const year = data ? yearOn(data) : Number(((await todayNow($)) ?? '2026').slice(0, 4))
    const isWorking = await isAtWork($)
    const { steps } = await workNow($)
    const jobs = await jobsNow($)
    // At his desk while there is something to do; at night he sleeps by the fire.
    const isManned = isWorking && phase === 'off' && (at === '' || at === 'desk')
    const isByFire = at === 'streak' || (at === '' && phase === 'off' && part === 'night' && him.mode === 'sleep')
    const isDozing = await isDozingNow($)
    const stations = isManned ? STATIONS[at === 'desk' ? 'desk' : 'room'].slice(0, him.helpers) : []

    const nameAt = (name: string, color: string, wide: number, tall: number, frame: Frame, beside: Neighbor) => {
      const by = wide / frame[2]
      const down = tall / frame[3]
      const place = spotOf((name.length + 1) / by, 0.9 / down, frame, beside)
      if (place === undefined) return null
      const text = (dx: number, dy: number, ink: string) => (
        <Box position="absolute" left={(place.x - frame[0]) * by + dx} top={(place.y - frame[1]) * down + dy}><Text size="caption" weight="bold" color={ink} wrap="truncate-end">{name}</Text></Box>
      )
      return [text(-0.12, 0, '#141413'), text(0.12, 0, '#141413'), text(0, -0.05, '#141413'), text(0, 0.05, '#141413'), text(0, 0, nameInk(color))]
    }

    // The picture, and what lives in it over that.
    const picture = (wide: number, tall: number, frame: Frame, isArena = false) => {
      const won = Object.entries(earned).sort(([, a], [, b]) => (a < b ? 1 : a > b ? -1 : 0)).map(([id]) => id).filter((id): id is Trophy => id in ICONS).slice(0, MANTEL)
      const rects = isArena ? arenaOf() : roomOf({
        part, rank, year, best: scores.run, levels: data ? levelsOf(data, CALENDAR_WEEKS) : [], color: picked.calendar ?? PALETTE[0][1], won,
        isWorking, isManned, helpers: stations, hasList: at === '' && steps.length > 0, hasFire: him.flame?.isLit === true, feast: him.feast?.id ?? '', isUltra,
      })
      const to = isArena ? HOME : at !== '' ? standOf(at, frame) : isManned ? SEAT.at : isByFire ? FIRESIDE : standOf(at, frame)
      const size = phase === 'off' ? 1 : isArena ? 1.6 : at === '' ? 1.7 : BOSS_CLOSE
      const lives = isResting ? stillOf({ mode: him.mode, look: { ...look, ...(phase === 'off' ? {} : { flag: '', isUltra: true }) }, pet: him.pet, flame: him.flame, ...(him.feast?.isGift ? { gift: him.feast.id } : {}), isDozing, isManned, at: to, size, isArena }) : []
      const beside: Neighbor = { at: to, reach: (MIDDLE - Math.min(...body('idle', 0, look).map(([x]) => x))) * size }
      const tag = petName === undefined || him.pet === null || isArena ? [] : tagOf(petName, him.pet.color, frame, (tall * LINE) / frame[3], beside)
      // Where there are no pixels for its letters it is written as all else, still without a plate.
      const plain = petName === undefined || him.pet === null || isArena || spelled(petName) !== undefined ? null : nameAt(petName, him.pet.color, wide, tall, frame, beside)
      // Beside a page he comes from where he was; in the open room, back from it.
      const props: RoomProps = {
        ...him, frame, columns: wide, rows: tall, at, cares, isArena, isDozing, isByFire, isManned, stations, isNamed: tag.length > 0 || plain !== null,
        from: isArena ? HOME : standOf(from, ALL), to,
        boss: phase === 'off' ? null : { name: BOSS_NAME, attacks: words.boss.attacks, isLeaving: phase === 'bye', size, asked: strikes },
      }
      return [
        <Box position="absolute" top={0} left={0} width={wide} height={tall}><Svg {...pictureOf([...rects, ...tag, ...lives], frame, Math.round(wide * COLUMN))} alt={say.title} /></Box>,
        <Box position="absolute" top={0} left={0} width={wide} height={tall}>{plain}<Client key="room" module="./room.tsx" props={props} width={wide} height={tall} /></Box>,
      ]
    }

    const nameOf = (id: Place): string => ({
      language: say.languages, pet: play.pets, wardrobe: say.wardrobe, usage: words.usage, desk: say.desk, year: `✦ ${year}`,
      trophies: play.trophies, streak: say.streak, games: play.arcade, ultra: 'Ultra',
    })[id]
    // The button is pressed first, and has a page only then.
    const enter = (id: Place) => () => (id === 'ultra' && !isUltra ? toggleBoss() : goTo($, id))

    const wholeRoom = () => {
      const isNamed = columns >= NAMED
      // The boss stands before half of them.
      const isShown = hasNames && !isUltra
      const across = isTight ? 4 : 5
      const names = isNamed ? [] : Array.from({ length: Math.ceil(SPOTS.length / across) }, (_, i) => SPOTS.slice(i * across, (i + 1) * across))
      const tall = tallest - names.length * (BAR + 0.2)
      const frame = wholeOf(columns * COLUMN, tall * LINE)
      const by = columns / frame[2]
      const down = tall / frame[3]
      // What Claude has to do, on the sheet at the wall, and under each helper what it does.
      const sheet = () => {
        const [x, y, w, high] = LIST
        const most = Math.max(1, Math.min(4, Math.floor(((high - 3) * down) / ROW)))
        return (
          <Box position="absolute" left={(x + 3 - frame[0]) * by} top={(y + 1.5 - frame[1]) * down} width={(w - 5) * by} height={(high - 3) * down} flexDirection="column" justifyContent="center">
            {stepsIn(steps, most).map(({ text, state }) => (
              <Box height={ROW} gap={0.6} alignItems="center">
                <Box width={0.9} height={0.38} flexShrink={0} backgroundColor={state === 'done' ? '#3FA66A' : state === 'now' ? '#E0A100' : '#8A8375'} />
                <Text size="caption" color={state === 'now' ? '#141413' : '#4A463E'} weight={state === 'now' ? 'semibold' : 'regular'} wrap="truncate-end">{text}</Text>
              </Box>
            ))}
          </Box>
        )
      }
      const jobOf = (middle: number, i: number) => {
        const wide = 32 * by
        return (
          <Box position="absolute" left={(middle - 1 - frame[0]) * by - wide / 2} top={Math.min(tall - 0.9, (FEET + 1.5 - frame[1]) * down)} width={wide} height={0.9} justifyContent="center">
            <Box paddingX="xs" height={0.9} alignItems="center" backgroundColor={PLATE}><Text size="caption" color={INK} wrap="truncate-end">{words.modes[jobs[i] ?? 'think']}</Text></Box>
          </Box>
        )
      }
      const spot = (key: string, label: string, [x, y, w, tallAt]: Frame, onPress: () => unknown, name?: string, isTop = false) => {
        const wide = w * by
        const high = tallAt * down
        return (
          <Box position="absolute" left={(x - frame[0]) * by} top={(y - frame[1]) * down} width={wide} height={high}>
            <Button key={key} plain label={label} onPress={async () => { await onPress() }}>
              <Box key={`at-${key}`} width={wide} height={high} padding={0} flexDirection="column" justifyContent={isTop ? 'flex-start' : 'flex-end'} alignItems="center" borderStyle="round" borderColor={NONE} hover={{ borderColor: EDGE, backgroundColor: `${EDGE}26` }}>
                {name === undefined ? null : (
                  <Box height={0.9} paddingX="xs" alignItems="center" backgroundColor={isShown ? PLATE : NONE} hover={{ backgroundColor: PLATE }}>
                    <Text size="caption" color={isShown ? INK : `${INK}00`} hover={{ color: INK }} wrap="truncate-end">{name}</Text>
                  </Box>
                )}
              </Box>
            </Button>
          </Box>
        )
      }
      return (
        <Box flexDirection="column" height={tallest} justifyContent="space-between">
          <Box width={columns} height={tall} overflow="hidden">
            {picture(columns, tall, frame)}
            {SPOTS.map(({ id, at: where, isTop }) => spot(`spot-${id}`, nameOf(id), where, enter(id), isNamed ? nameOf(id) : undefined, isTop))}
            {him.feast?.isGift ? spot('spot-gift', words.feast.gift, GIFT, () => openGift($)) : null}
            {stations.map(jobOf)}
            {steps.length === 0 ? null : [sheet(), spot('spot-list', say.desk, LIST, enter('desk'))]}
          </Box>
          {names.map(row => (
            <Box gap={0.4}>
              {row.map(({ id }) => (
                <Box flexGrow={1} width={`${Math.floor(96 / across)}%`} minWidth={0} flexDirection="column">
                  <Button key={`name-${id}`} plain label={nameOf(id)} onPress={async () => { await enter(id)() }}>
                    <Box height={BAR} padding={0} alignItems="center" justifyContent="center" backgroundColor={FILL}>
                      <Text size="footnote" color="text" wrap="truncate-end">{nameOf(id)}</Text>
                    </Box>
                  </Button>
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      )
    }

    const counting = <Text color="inactive">{problem ?? words.counting}</Text>
    const arcade = ({ lines }: Room) => {
      const { start, again, score, best, yours, his, youWon, heWon, draw } = play
      const rows = Math.min(lines, GAME)
      const props: GameProps = {
        game, look, pet: him.pet, isHelped: hearts === HEARTS, best: scores[game], rows,
        words: { start, again, score, best, yours, his, youWon, heWon, draw },
        hits: Object.fromEntries(RIVALS.map(({ id, name }) => [id, play.hit(name)])),
      }
      return <Box flexDirection="column" justifyContent="center" height={lines}><Client key="game" module="./game.tsx" props={props} width="100%" height={rows} /></Box>
    }
    const usedFoot = problem ?? (data ? words.foot(data.time) : ' ')
    const asked = data && { data, range, picked, words }
    const pages: Record<Place, () => Page | Promise<Page>> = {
      usage: () => ({
        tabs: CHARTS.map(key => ({ key: `chart-${key}`, label: key === 'feasts' ? words.feast.feasts : words[key], isPicked: chart === key, onPress: () => turnTo($, { chart: key }) })),
        ...(chart === 'feasts' ? {} : { aside: RANGES.map((key, i) => ({ key: `range-${key}`, label: words.ranges[i] ?? key, isPicked: range === key, onPress: () => turnTo($, { range: key }) })) }),
        foot: chart === 'feasts' ? words.feast.hint : usedFoot,
        draw: room => (chart === 'feasts' ? feasts($, table, room, look) : asked === undefined ? counting : (chart === 'days' ? drawDays : chart === 'models' ? drawModels : drawOverview)(table, room, asked)),
      }),
      wardrobe: () => ({
        tabs: CLOSETS.map(key => ({ key: `closet-${key}`, label: key === 'looks' ? say.looks : key === 'mascot' ? say.pieces : words.colors, isPicked: closet === key, onPress: () => turnTo($, { closet: key }) })),
        foot: closet === 'looks' ? say.lookHint : closet === 'mascot' ? words.dressHint : words.colorHint,
        draw: room => (closet === 'looks' ? drawLooks($, table, room) : closet === 'mascot' ? drawPieces($, table, room) : drawColors($, table, data, room)),
      }),
      desk: async () => ({ title: say.desk, note: await workCount($), foot: say.deskHint, draw: room => drawWork($, table, room) }),
      year: () => ({
        title: `✦ ${year}`,
        foot: data ? words.feast.year.foot(dayName(Object.keys(data.days).filter(day => day.startsWith(String(year))).sort()[0] ?? data.today, words)) : ' ',
        draw: ({ lines }) => (data ? showOf($, table, data, look, lines) : counting),
      }),
      trophies: async () => ({ title: play.trophies, note: await shelfCount($), foot: play.shelfHint, draw: room => drawTrophies($, table, room, async to => { await turnTo($, { game: to }); await goTo($, 'games') }) }),
      streak: () => ({ title: say.streak, foot: say.streakHint, draw: room => drawStreak($, table, data, room) }),
      games: () => ({
        tabs: GAMES.map(key => ({ key: `game-${key}`, label: play.games[key], isPicked: game === key, onPress: () => turnTo($, { game: key }) })),
        foot: play.help[game], draw: arcade,
      }),
      language: () => ({ title: say.languages, foot: words.languageHint, draw: room => drawLanguages($, table, room) }),
      pet: () => ({ title: play.pets, foot: play.petHint, draw: room => drawPets($, table, room, look) }),
      ultra: () => ({ title: 'Ultra', foot: words.boss.foot, draw: room => drawUltra($, table, data, room, columns >= BESIDE) }),
    }

    // One thing of it, he before it, and what it holds beside him.
    const onePage = async (id: Place) => {
      const isArena = id === 'ultra'
      const beside = columns < BESIDE || !(isArena || isCloseTo(id)) ? 0 : isArena ? Math.min(38, columns - 46) : Math.min(columns - 56, Math.max(26, Math.round(columns * 0.3)))
      const wide = beside === 0 ? columns : columns - beside - BETWEEN
      const { title, tabs = [], aside = [], note, foot, draw } = await pages[id]()
      const isTightHere = wide < 54
      const more = id === 'wardrobe' && closet === 'colors' && isTightHere ? pill(table, 'colors-reset', words.resetAll, false, () => resetColors($), '↺') : null
      const pills = (list: Tab[]) => list.map(({ key, label, isPicked, onPress }) => pill(table, key, label, isPicked, onPress))
      const long = (list: Tab[]) => list.reduce((sum, { label }) => sum + pillOf(label) + 0.5, 0)
      // One bar for all of it. What does not fit at its right end has one of its own.
      const hasRefresh = id === 'usage' && chart !== 'feasts'
      const front = 7 + (title === undefined ? 0 : title.length + 1) + long(tabs) + (more ? 3.5 : 0)
      const end = long(aside) + (note ? note.length + 2 : 0) + (isUltra ? (isTight ? 6.5 : 10.5) : 0) + (hasRefresh ? 3.5 : 0)
      const loud = sound ? 15 : 0
      const isStacked = front + end + loud > columns
      const isHeard = !isStacked || end + loud <= wide
      const last = end === 0 ? null : (
        <Box gap={0.5} alignItems="center" height={BAR} flexShrink={0} justifyContent={isStacked ? 'space-between' : 'flex-end'}>
          {aside.length > 0 || isStacked ? <Box gap={0.5}>{pills(aside)}</Box> : null}
          <Box gap={0.5} alignItems="center">
            {note ? <Box paddingX="sm"><Text color="inactive" tabular>{note}</Text></Box> : null}
            {isHeard ? sound : null}
            {isUltra ? boss : null}
            {hasRefresh ? pill(table, 'refresh', words.refresh, isLoading, () => refresh($), '↻') : null}
          </Box>
        </Box>
      )
      const lines = tallest - (isStacked ? BAR + SPACE : 0) - FOOT - SPACE
      // Of the boss as much as he is tall, with his name over him.
      const across = (beside * COLUMN * 80) / (tallest * LINE)
      const frame = isArena ? [HOME - across / 2, 27, across, 80] as const : closeOf(id, beside * COLUMN, tallest * LINE)
      return (
        <Box flexDirection="column" gap={0.8}>
          <Box justifyContent="space-between" alignItems="center" height={BAR}>
            <Box gap={0.5} alignItems="center">
              <Button key="usage-toggle" plain label={say.fold} onPress={() => toggleRoom($)}>
                <Box height={BAR} width={2} alignItems="center"><Text color="inactive">▾</Text></Box>
              </Button>
              <Button key="room-back" plain label={say.back} onPress={() => goTo($, '')}>
                <Box height={BAR} alignItems="center" paddingX="sm" backgroundColor={FILL}><Text size="heading" weight="semibold" color="text">‹</Text></Box>
              </Button>
              {title === undefined ? null : <Box paddingX="xs"><Text color="text" weight="semibold" wrap="truncate-end">{title}</Text></Box>}
              {pills(tabs)}
              {more}
            </Box>
            {isStacked ? null : last}
          </Box>
          <Box gap={BETWEEN}>
            {beside === 0 ? null : <Box width={beside} height={tallest} flexShrink={0} overflow="hidden">{picture(beside, tallest, frame, isArena)}</Box>}
            <Box flexDirection="column" width={wide} height={tallest} justifyContent="space-between">
              {isStacked ? last : null}
              <Box flexDirection="column" height={lines} overflow="hidden">{(await draw({ columns: wide, lines, isWide: wide >= 84, isTight: isTightHere })) as never}</Box>
              <Text size="footnote" color="inactive" wrap="truncate-end">{fit(foot, wide)}</Text>
            </Box>
          </Box>
        </Box>
      )
    }

    if (at !== '') return onePage(at)
    return (
      <Box flexDirection="column" gap={0.8}>
        <Box justifyContent="space-between" alignItems="center" gap="sm" height={BAR}>
          {bar}
          <Box gap={0.5} alignItems="center" flexShrink={0}>
            {count === '' ? null : (
              <Box gap={0.8} alignItems="center" paddingX="xs">
                <Text size="footnote" color="text" tabular>{count}</Text>
                <Box width={7} height={0.35} backgroundColor={FILL}><Box height={0.35} width={`${Math.round((steps.filter(({ state }) => state === 'done').length / steps.length) * 100)}%`} backgroundColor={steps.every(({ state }) => state === 'done') ? '#4FA85E' : '#E0A100'} /></Box>
              </Box>
            )}
            {sound}
            {isUltra ? boss : null}
            <Button key="rank" plain label={`${play.trophies}: ${play.ranks[rank]}`} onPress={() => goTo($, 'trophies')}>
              <Box height={BAR} alignItems="center" gap={0.6} paddingX="xs">
                <Svg {...pictureOf(badge(rank), BADGE, 25)} alt={play.ranks[rank]} />
                {hasRank ? <Text size="footnote" color="inactive" wrap="truncate-end">{play.ranks[rank]}</Text> : null}
              </Box>
            </Button>
            {columns >= NAMED ? pill(table, 'names', say.names, hasNames, () => toggleNames($)) : null}
            {pill(table, 'refresh', words.refresh, isLoading, () => refresh($), '↻')}
          </Box>
        </Box>
        {wholeRoom()}
      </Box>
    )
  })
}
