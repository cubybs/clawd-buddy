import type { EngineInterface } from 'claude-code'

import { body, pictureOf, shift } from './figure'
import type { Look } from './figure'
import { DECO_TALL, DECO_WIDE, HOLIDAYS, birthdayOf, datesOf, decoAt } from './holidays'
import { FILL, LINE, PICKED } from './parts'
import type { Room, Table } from './parts'
import { festiveNow, partyNow, plan, todayNow, tryOut } from './party'
import { languageNow } from './speech'
import { dayName } from './usage'

// Behind the calendar, too: the holidays, to try out, and what is wanted of them.

const FRAME = [0, -1, DECO_WIDE, DECO_TALL + 1] as const

export async function feasts($: EngineInterface, table: Table, { columns, lines, isWide }: Room, look: Look) {
  const { Box, Text, Button, Input, Svg } = table
  const { words } = await languageNow($)
  const { feast } = words
  const { isOn, birthday } = await partyNow($)
  const now = await festiveNow($)
  const today = (await todayNow($)) ?? '2026-01-01'
  const year = Number(today.slice(0, 4))
  // Four to a row, beside him where there is room.
  const wide = (columns - (isWide ? 25 : 0) - 3 * 0.5 - 0.5) / 4
  // The longest name is one word, and has to fit beside its picture, or is left out.
  const isTight = wide < 14
  // Two rows of them over what is set beneath.
  const deep = Math.min(isTight ? 3.8 : 3.7, (lines - 0.2 - 1.7 - 0.8) / 2)
  const art = Math.min(isTight ? 26 : wide < 15 ? 28 : 39, Math.floor(((deep * LINE - (isTight ? 24 : 6)) * DECO_WIDE) / (DECO_TALL + 1)))

  // The day it comes next.
  const dayOf = (id: (typeof HOLIDAYS)[number]['id']) => {
    const next = [year - 1, year, year + 1].map(one => datesOf(id, one, birthday)).find(dates => dates !== undefined && dates[1] >= today)
    return next === undefined ? '–' : dayName(next[0], words)
  }
  const card = ({ id }: (typeof HOLIDAYS)[number]) => {
    const isPicked = now?.id === id
    return (
      <Button key={`feast-${id}`} plain label={`${feast.names[id]}: ${dayOf(id)}`} onPress={() => tryOut($, id)}>
        <Box flexDirection={isTight ? 'column' : 'row'} width={wide} height={deep} padding={0} alignItems="center" justifyContent="center" gap={isTight ? 0.2 : wide < 15 ? 0.4 : 0.8} borderStyle="round" borderColor={isPicked ? 'text' : '#00000000'} backgroundColor={isPicked ? PICKED : FILL}>
          <Box flexShrink={0}><Svg {...pictureOf(decoAt(id, 4), FRAME, art)} alt={feast.names[id]} /></Box>
          <Box flexDirection="column" minWidth={0} alignItems={isTight ? 'center' : 'flex-start'}>
            {isTight ? null : <Text size="footnote" color="text" maxLines={2}>{feast.names[id]}</Text>}
            <Text size={isTight ? 'caption' : 'footnote'} color="inactive" wrap="truncate-end">{dayOf(id)}</Text>
          </Box>
        </Box>
      </Button>
    )
  }
  const check = (key: string, label: string, isSet: boolean, change: () => Promise<void>) => (
    <Button key={key} plain label={label} onPress={change}>
      <Box height={1.5} alignItems="center" gap={0.7} paddingX="sm" backgroundColor={isSet ? PICKED : FILL}>
        <Text size="footnote" color={isSet ? 'text' : 'inactive'}>{isSet ? '✓' : '–'}</Text>
        <Text color={isSet ? 'text' : 'inactive'} wrap="truncate-end">{label}</Text>
      </Box>
    </Button>
  )

  return (
    <Box gap={2}>
      {isWide ? (
        <Box width={23} height={lines - 0.2} flexShrink={0} alignItems="center" justifyContent="center" backgroundColor={FILL}>
          <Svg {...pictureOf([...shift(body('tool', 0, look), 12, 0), ...(now ? shift(decoAt(now.id, 4), 0, 28 - DECO_TALL) : [])], [-1, 0, 49, 29], 180)} alt={words.mirror} />
        </Box>
      ) : null}
      <Box flexDirection="column" flexGrow={1} minWidth={0} justifyContent="space-between" height={lines - 0.2}>
        {[HOLIDAYS.slice(0, 4), HOLIDAYS.slice(4)].map(row => <Box gap={0.5}>{row.map(card)}</Box>)}
        <Box height={1.7} gap={0.8} alignItems="center">
          {check('feasts-on', feast.celebrate, isOn, () => plan($, was => ({ ...was, isOn: !was.isOn })))}
          <Box flexGrow={1} minWidth={0}>
            <Input
              key="birthday" placeholder={birthday === '' ? feast.askBirthday : feast.birthday(dayName(`${year}-${birthday}`, words))} submitLabel={words.set}
              onSubmit={async (text: string) => {
                const day = birthdayOf(text, feast.isMonthFirst)
                // Nothing at all takes it out again.
                if (day === undefined && text.trim() !== '') $.ui.toast(feast.badBirthday)
                else await plan($, was => ({ ...was, birthday: day ?? '' }))
              }}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
