import type { EngineInterface } from 'claude-code'

import { pictureOf } from './figure'
import { spelled } from './flags'
import { himNow, isAtWork, isDozingNow } from './him'
import { COLUMN, LINE, fit } from './parts'
import type { Table } from './parts'
import { hourNow, partNow } from './party'
import { petNameNow } from './pet-page'
import type { Rank } from './ranks'
import { languageNow } from './speech'
import type { StripProps } from './strip'
import { STRIP_TALL, courseOf, nameOver, placesOf, stillStrip, stripOf } from './strip-art'
import { toggleRoom, toggleSmall } from './view'
import type { Rect } from './wardrobe'
import { workNow } from './work'

// Folded: a strip of his room with him in it, and what there is to say beside it.
// It is as tall whatever that is.

const TALL = 4.5
const LOW = 3.4
const FIELD = '#2E2A26'
const EDGE = '#453D36'
const OVER = '#574D44'
const TITLE = '#F2C230'
const INK = '#F1E8D4'
const DIM = '#C4BBA9'
const GREEN = '#4FB574'
// From when on he worries about a flame that is not lit yet.
const EVENING = 17
const ARROW: readonly Rect[] = [[4, 0, 1, 1, INK], [3, 1, 3, 1, INK], [2, 2, 2, 1, INK], [5, 2, 2, 1, INK], [1, 3, 2, 1, INK], [6, 3, 2, 1, INK], [0, 4, 2, 1, INK], [7, 4, 2, 1, INK]]

type Said = { title: string; note: string; share?: number; isDone?: boolean }
type Around = { columns: number; isLow: boolean; isResting: boolean; rank: Rank; brief: string }

export async function drawStrip($: EngineInterface, { Box, Text, Button, Svg, Client }: Table, { columns, isLow, isResting, rank, brief }: Around) {
  const { words } = await languageNow($)
  const { room: say } = words
  const him = await himNow($)
  const part = await partNow($)
  const { steps, took } = await workNow($)
  const isWorking = await isAtWork($)
  const petName = (await petNameNow($)) ?? ''
  const { mode, pet, flame, feast, words: doing, hello, helpers, ...look } = him

  const rows = isLow ? LOW : TALL
  const isTight = columns < 60
  const open = isTight ? 3.4 : 5
  const across = isTight ? Math.max(20, Math.round(columns * 0.45)) : Math.min(62, Math.round(columns * 0.5))
  const wide = (across * COLUMN * STRIP_TALL) / (rows * LINE)
  const hasCup = took !== undefined && !isWorking
  const course = steps.length > 0 && (isWorking || hasCup) ? courseOf(wide, steps, pet !== null) : null
  const places = placesOf(wide, him)

  const done = steps.filter(({ state }) => state === 'done').length
  const now = steps.find(({ state }) => state === 'now') ?? steps.find(({ state }) => state === 'todo') ?? steps.at(-1)
  const [today = brief, ...rest] = brief.split(' · ')
  const said = async (): Promise<Said> => {
    if (hasCup) return { title: words.modes.done, note: say.took(took.steps, took.minutes), share: 1, isDone: true }
    if (isWorking && mode === 'wait') return { title: words.modes.wait, note: now?.text ?? brief, ...(course ? { share: done / steps.length } : {}) }
    if (isWorking && course && now) {
      const at = say.step(steps.indexOf(now) + 1, steps.length)
      return { title: now.text, note: helpers > 0 ? `${at} · ${say.helpers(helpers)}` : `${at} · ${mode === 'poke' ? words.modes.think : words.modes[mode]}`, share: done / steps.length }
    }
    if (isWorking) return { title: words.modes[mode], note: helpers > 0 ? say.helpers(helpers) : brief }
    const hour = await hourNow($)
    if (flame && !flame.isLit && flame.days > 1 && hour >= EVENING) return { title: say.hoursLeft(24 - hour), note: say.streakEnds(flame.days) }
    return { title: today, note: rest.join(' · ') || say.title }
  }
  const { title, note, share, isDone } = await said()

  const isDozing = await isDozingNow($)
  const field = columns - across
  // What does not fit in the large letters is written in smaller ones.
  const isLarge = !isLow && title.length * 1.28 < field - open - 5
  const frame = [0, 0, wide, STRIP_TALL] as const
  const pixel = (rows * LINE) / STRIP_TALL
  const name = pet && !course && places.pet !== undefined ? petName : ''
  const tag = pet && places.pet !== undefined ? nameOver(name, pet.color, places.pet, places.him, wide, pixel) : []
  const plainName = name !== '' && spelled(name) === undefined ? name : ''
  const rects = [
    ...stripOf({ part, rank, feast: feast?.id ?? '', wide, flags: course?.flags ?? [], isLit: !course && flame?.isLit === true, ...(places.flame === undefined ? {} : { flameAt: places.flame }) }),
    ...tag,
    ...(isResting ? stillStrip({ mode, look: { ...look, isSitting: false }, pet, flame, feast, places, course, hasCup, isDozing }) : []),
  ]
  const props: StripProps = {
    mode, words: doing, hello, helpers, pet, flame, feast, ...look, columns: across, rows, places, course, hasCup, isDozing,
    plainName, isNamed: tag.length > 0 || plainName !== '',
  }

  return (
    <Box width={columns} height={rows} overflow="hidden" backgroundColor={FIELD}>
      <Box width={across} height={rows} flexShrink={0} overflow="hidden">
        <Box position="absolute" top={0} left={0} width={across} height={rows}><Svg {...pictureOf(rects, frame, Math.round(across * COLUMN))} alt={say.title} /></Box>
        <Box position="absolute" top={0} left={0} width={across} height={rows}><Client key="strip" module="./strip.tsx" props={props} width={across} height={rows} /></Box>
      </Box>
      <Box width={field} height={rows}>
        <Button key="usage-toggle" plain label={say.open} onPress={() => toggleRoom($)}>
          <Box key="folded-open" width={field} height={rows}>
            <Box width={field - open} height={rows} flexDirection="column" justifyContent="center" gap={isLow ? 0.1 : 0.3} paddingX={isTight ? 'sm' : 'md'}>
              <Text size={isLarge ? 'title' : 'heading'} weight="semibold" color={TITLE} wrap="truncate-end">{title}</Text>
              <Text size={isLow ? 'footnote' : undefined} color={mode === 'sleep' ? DIM : INK} wrap="truncate-end">{fit(note, field - open - 3)}</Text>
              {share === undefined ? null : (
                <Box height={0.35} width="100%" flexShrink={0} backgroundColor={EDGE}>
                  <Box height={0.35} width={`${Math.max(2, Math.round(share * 100))}%`} backgroundColor={isDone ? GREEN : TITLE} />
                </Box>
              )}
            </Box>
            <Box width={open} height={rows} flexShrink={0} alignItems="center" justifyContent="center" backgroundColor={EDGE} hover={{ backgroundColor: OVER }}>
              <Svg {...pictureOf(ARROW, [0, 0, 9, 5], 18)} alt={say.open} />
            </Box>
          </Box>
        </Button>
        <Box position="absolute" top={0.1} left={field - open - 2.6}>
          <Button key="folded-small" plain label={say.small} onPress={() => toggleSmall($)}>
            <Box key="folded-less" width={2.4} height={1.1} alignItems="center" justifyContent="center" hover={{ backgroundColor: EDGE }}><Svg {...pictureOf([[0, 0, 5, 1, DIM]], [0, 0, 5, 1], 12)} alt={say.small} /></Box>
          </Button>
        </Box>
      </Box>
    </Box>
  )
}
