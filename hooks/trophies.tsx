import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Game } from '../types'
import { awardsNow, knownNow } from './awards'
import { pictureOf } from './figure'
import { FILL, GAP, PICKED } from './parts'
import type { Room, Table } from './parts'
import { PETS } from './pets'
import { RANKS, TROPHIES, countOf, standing } from './ranks'
import type { Trophy, TrophySpec } from './ranks'
import { languageNow } from './speech'
import { BADGE, ICONS, badge, faded, rankColor, sprite } from './sprites'
import { dayName, short, whole } from './usage'
import { PIECES } from './wardrobe'
import type { Words } from './words'

// On the mantel: the rank, every trophy, and more about the one picked.

const shelf = atom({ plugin: 'clawd-buddy', key: 'shelf' } as const, { picked: '' }, { shape: 'shelf-1' })

const ACROSS = 10
const ICON = [0, 0, 11, 11] as const
const DONE = '#4FA85E'

const rewardOf = (id: Trophy, words: Words): string | undefined => {
  const piece = Object.values(PIECES).flat().find(({ lock }) => lock === id)
  const pet = PETS.find(({ lock }) => lock === id)
  return piece ? words.pieces[piece.id] : pet && words.play.kinds[pet.id]
}

export async function drawTrophies($: EngineInterface, table: Table, { columns, lines, isWide, isTight }: Room, play: (game: Game) => Promise<void>) {
  const { Box, Text, Button, Svg } = table
  const { words } = await languageNow($)
  const say = words.play
  const won = await awardsNow($)
  const known = { ...(await knownNow($)), scores: won.scores }
  const amount = (n: number) => short(n, words)
  const { rank, at, next: above, share } = standing(won.tokens)

  const shareOf = (one: TrophySpec) => Math.min(1, one.of(known) / one.goal)
  // Nothing picked yet: the one that is closest.
  const closest = TROPHIES.filter(one => won.earned[one.id] === undefined).sort((a, b) => shareOf(b) - shareOf(a))[0]
  const { picked } = await read($, shelf)
  const now = TROPHIES.find(({ id }) => id === picked) ?? closest ?? TROPHIES[0]
  if (now === undefined) return null

  const bar = (part: number, color: string) => (
    <Box height={0.3} backgroundColor={FILL}>
      <Box height={0.3} width={`${Math.max(1, Math.round(part * 100))}%`} backgroundColor={color} />
    </Box>
  )
  const emblem = (wide: number) => <Svg {...pictureOf(badge(rank), BADGE, wide)} alt={say.ranks[rank]} />
  // One for each rank there is, lit up to the one reached.
  const ladder = (
    <Box gap={0.4}>
      {RANKS.map(([one], i) => <Box flexGrow={1} height={0.3} backgroundColor={i <= at ? rankColor(one) : FILL} />)}
    </Box>
  )
  const nearer = above ? say.next(amount(above[1] - won.tokens), say.ranks[above[0]]) : say.top

  const side = isWide ? 24 : 0
  const between = isTight ? 0.3 : 0.5
  const tile = Math.min(6, (columns - side - (isWide ? 2 : 0) + between) / ACROSS - between)
  // In a low window they are smaller, and of the rank only a line is left, or none.
  const isLow = !isWide && lines < 10.6
  const isLowest = isLow && lines < 8.4
  const tall = isTight || isLow ? 1.7 : isWide ? 2.2 : 2.1
  const shown = (one: TrophySpec, wide: number) => {
    const rects = sprite(ICONS[one.id])
    return pictureOf(won.earned[one.id] === undefined ? faded(rects) : rects, ICON, wide)
  }
  const nameOf = (one: TrophySpec) => say.awards[one.id][0]

  const grid = (
    <Box flexDirection="column" gap={between * 0.84}>
      {[0, 1].map(row => (
        <Box gap={between}>
          {TROPHIES.slice(row * ACROSS, (row + 1) * ACROSS).map(one => (
            <Button key={`trophy-${one.id}`} plain label={`${nameOf(one)}: ${say.awards[one.id][1]}`} onPress={() => update($, shelf, () => ({ picked: one.id }))}>
              <Box width={tile} height={tall} padding={0} alignItems="center" justifyContent="center" borderStyle="round" borderColor={one === now ? 'text' : '#00000000'} backgroundColor={one === now ? PICKED : FILL}>
                <Svg {...shown(one, isTight || isLow ? 22 : 33)} alt={nameOf(one)} />
              </Box>
            </Button>
          ))}
        </Box>
      ))}
    </Box>
  )

  const day = won.earned[now.id]
  const reward = rewardOf(now.id, words)
  const has = Math.min(now.goal, now.of(known))
  const { game } = now
  const detail = (
    <Box flexGrow={1} minHeight={0} gap={isTight ? 1 : 1.6} alignItems="center" paddingX={isTight ? 0.8 : 1.4} backgroundColor={FILL}>
      <Box flexShrink={0}><Svg {...shown(now, isTight ? 33 : 44)} alt={nameOf(now)} /></Box>
      <Box flexDirection="column" flexGrow={1} minWidth={0} gap={isLowest ? 0 : 0.2}>
        <Text color="text" weight="semibold" wrap="truncate-end">{nameOf(now)}</Text>
        <Text size="footnote" color="inactive">{day === undefined && reward ? `${say.awards[now.id][1]} · ${say.reward(reward)}` : say.awards[now.id][1]}</Text>
        {day !== undefined ? (
          <Box gap={0.7} alignItems="center">
            <Box flexShrink={0}><Text size="footnote" weight="semibold" color={DONE}>{`✓ ${dayName(day, words)}`}</Text></Box>
            {reward ? <Text size="footnote" color="inactive" wrap="truncate-end">{say.reward(reward)}</Text> : null}
          </Box>
        ) : (
          <Box gap={1} alignItems="center">
            <Box flexGrow={1} minWidth={0} flexDirection="column">{bar(shareOf(now), rankColor(rank))}</Box>
            <Box flexShrink={0}><Text size="footnote" color="text" tabular>{now.isTokens ? `${amount(has)} / ${amount(now.goal)}` : `${whole(has, words)} / ${whole(now.goal, words)}`}</Text></Box>
          </Box>
        )}
      </Box>
      {game ? <Box flexShrink={0}><Button key="play" onPress={() => play(game)}>{`▶ ${say.games[game]}`}</Button></Box> : null}
    </Box>
  )

  if (isWide) {
    return (
      <Box gap={2} height={lines - 0.2}>
        <Box width={side} flexShrink={0} flexDirection="column" alignItems="center" justifyContent="center" gap={0.8} backgroundColor={FILL}>
          {emblem(84)}
          <Text size="heading" weight="semibold" color="text">{say.ranks[rank]}</Text>
          <Box width={side - 2} flexDirection="column" gap={0.7}>
            {bar(share, rankColor(rank))}
            <Box justifyContent="center"><Text size="footnote" color="inactive" wrap="truncate-end">{nearer}</Text></Box>
            {ladder}
          </Box>
        </Box>
        <Box flexDirection="column" flexGrow={1} minWidth={0} gap={GAP}>{grid}{detail}</Box>
      </Box>
    )
  }
  return (
    <Box flexDirection="column" gap={GAP} height={lines - 0.2}>
      {isLowest ? null : (
        <Box height={isLow ? 1.1 : 2.2} gap={isLow ? 0.8 : 1.4} alignItems="center">
          <Box flexShrink={0}>{emblem(isLow ? 25 : 51)}</Box>
          <Box flexDirection="column" flexGrow={1} minWidth={0} gap={0.4}>
            <Box justifyContent="space-between" alignItems="center" gap={1}>
              <Box flexShrink={0}><Text weight="semibold" color="text">{say.ranks[rank]}</Text></Box>
              <Text size="footnote" color="inactive" wrap="truncate-end">{nearer}</Text>
            </Box>
            {isLow ? null : bar(share, rankColor(rank))}
            {isLow ? null : ladder}
          </Box>
        </Box>
      )}
      {grid}
      {detail}
    </Box>
  )
}

export async function shelfCount($: EngineInterface): Promise<string> {
  const { earned } = await awardsNow($)
  return `${countOf(earned)} / ${TROPHIES.length}`
}
