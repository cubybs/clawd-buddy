import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Care, Owned, Pet } from '../types'
import { awardsNow, checkAwards } from './awards'
import { body, pictureOf, shift } from './figure'
import type { Look } from './figure'
import { FILL, PICKED } from './parts'
import type { Room, Table } from './parts'
import { todayNow } from './party'
import { PETS, PET_TALL, PET_WIDE, petAt } from './pets'
import type { PetKind } from './pets'
import { languageNow } from './speech'
import { lockOn } from './sprites'

// In the basket: his pet, what it is called, and how it is cared for.

const pet = atom({ plugin: 'clawd-buddy', key: 'pet' } as const, { kind: '', names: {} }, { shape: 'pet-1' })
const colors = atom({ plugin: 'clawd-buddy', key: 'colors' } as const, {}, { shape: 'colors-1' })

const care = atom({ plugin: 'clawd-buddy', key: 'care' } as const, { day: '', strokes: 0, meals: 0, n: 0 }, { shape: 'care-1' })

const LONGEST = 16
// As many of each make a heart, once a day.
const STROKES = 3
const MEALS = 2
export const HEARTS = STROKES + MEALS
const FRAME = [0, 0, PET_WIDE, PET_TALL] as const

// How the mascot's drawing is handed it: null is none.
export type Beside = { kind: Pet; color: string; name: string } | null

export async function petNow($: EngineInterface): Promise<Beside> {
  const { kind, names } = await read($, pet)
  const one = PETS.find(({ id }) => id === kind)
  if (one === undefined) return null
  const { words } = await languageNow($)
  return { kind: one.id, color: (await read($, colors))[`pet:${one.id}`] ?? one.color, name: names[one.id] ?? words.play.kinds[one.id] }
}

// Only if it was given one: what it is anyone can see.
export async function petNameNow($: EngineInterface): Promise<string | undefined> {
  const { kind, names } = await read($, pet)
  return names[kind]
}

export async function startPets($: EngineInterface): Promise<void> {
  const stored = await $.store.get('pet')
  if (stored !== undefined) await update($, pet, was => ({ ...was, ...(stored as Partial<Owned>) }))
}

// How well it was cared for today, of all the hearts it has.
export async function heartsNow($: EngineInterface): Promise<{ hearts: number; cares: number }> {
  const { day, strokes, meals, n } = await read($, care)
  return { hearts: day === ((await todayNow($)) ?? '') ? strokes + meals : 0, cares: n }
}

export async function startCare($: EngineInterface): Promise<void> {
  const stored = (await $.store.get('care')) as Partial<Care> | undefined
  if (stored !== undefined) await update($, care, was => ({ ...was, ...stored, n: was.n }))
}

export async function careFor($: EngineInterface, how: 'strokes' | 'meals'): Promise<void> {
  const one = await petNow($)
  if (one === null) return
  const day = (await todayNow($)) ?? ''
  const had = (await heartsNow($)).hearts
  await update($, care, was => {
    const now = was.day === day ? was : { ...was, day, strokes: 0, meals: 0 }
    return { ...now, n: now.n + 1, [how]: Math.min(how === 'meals' ? MEALS : STROKES, now[how] + 1) }
  })
  const { strokes, meals } = await read($, care)
  await $.store.set('care', { day, strokes, meals })
  const { room: { cared }, play } = (await languageNow($)).words
  if (had < HEARTS && strokes + meals === HEARTS) $.ui.toast(cared(one.name, play.games.run))
}

async function change($: EngineInterface, to: (was: Owned) => Owned): Promise<void> {
  await update($, pet, to)
  await $.store.set('pet', await read($, pet))
}

async function adopt($: EngineInterface, kind: Pet | ''): Promise<void> {
  await change($, was => ({ ...was, kind }))
  await checkAwards($)
}

async function rename($: EngineInterface, kind: Pet, text: string): Promise<void> {
  const name = text.replace(/\s+/g, ' ').trim().slice(0, LONGEST)
  await change($, was => ({
    ...was,
    names: { ...Object.fromEntries(Object.entries(was.names).filter(([id]) => id !== kind)), ...(name === '' ? {} : { [kind]: name }) },
  }))
}

export async function drawPets($: EngineInterface, table: Table, { columns, lines, isWide, isTight }: Room, look: Look) {
  const { Box, Text, Button, Input, Svg } = table
  const { words } = await languageNow($)
  const { play } = words
  const { earned } = await awardsNow($)
  const picked = await read($, colors)
  const { names } = await read($, pet)
  const now = await petNow($)
  const { hearts } = await heartsNow($)
  // Four to a row, beside him where there is room.
  const wide = (columns - (isWide ? 25 : 0) - 3 * 0.5 - 0.5) / 4
  // Two rows of them over two of buttons. In a low window the names go beside them,
  // and in the lowest he is cared for in his room only.
  const isLowest = lines < 8.4
  const deep = Math.min(isTight ? 3.8 : 3.7, (lines - 0.2 - (isLowest ? 1.7 + 0.8 : 3.4 + 1.2)) / 2)
  const isFlat = deep < 2.9
  const scale = isFlat ? (deep >= 2.1 && !isTight ? 3 : 2) : isTight || deep < 3.5 ? 3 : 4

  const card = ({ id, color, lock }: PetKind) => {
    const isOn = now?.kind === id
    const isLocked = lock !== undefined && earned[lock] === undefined
    const name = names[id] ?? play.kinds[id]
    const how = lock === undefined ? '' : play.locked(play.awards[lock][1])
    return (
      <Button
        key={`pet-${id}`} plain label={isLocked ? `${name}. ${how}` : name}
        onPress={async () => {
          // Asked anew: it may have been won since this was drawn.
          if (lock !== undefined && (await awardsNow($)).earned[lock] === undefined) $.ui.toast(how)
          else await adopt($, isOn ? '' : id)
        }}
      >
        <Box flexDirection={isFlat ? 'row' : 'column'} width={wide} height={deep} padding={0} alignItems="center" justifyContent="center" gap={isFlat ? 0.6 : 0.4} borderStyle="round" borderColor={isOn ? 'text' : '#00000000'} backgroundColor={isOn ? PICKED : FILL}>
          <Box flexShrink={0}><Svg {...pictureOf(petAt(id, picked[`pet:${id}`] ?? color, 'awake', 1), FRAME, PET_WIDE * scale, isLocked ? lockOn(FRAME) : undefined)} alt={name} /></Box>
          <Text size="footnote" color={isOn ? 'text' : 'inactive'} wrap="truncate-end">{name}</Text>
        </Box>
      </Button>
    )
  }

  return (
    <Box gap={2}>
      {isWide ? (
        <Box width={23} height={lines - 0.2} flexShrink={0} alignItems="center" justifyContent="center" backgroundColor={FILL}>
          <Svg {...pictureOf([...shift(body('tool', 0, look), 14, 0), ...(now ? shift(petAt(now.kind, now.color, 'awake', 1), 0, 28 - PET_TALL) : [])], [-1, 0, 49, 29], 180)} alt={words.mirror} />
        </Box>
      ) : null}
      <Box flexDirection="column" flexGrow={1} minWidth={0} justifyContent="space-between" height={lines - 0.2}>
        {[PETS.slice(0, 4), PETS.slice(4)].map(row => <Box gap={0.5}>{row.map(card)}</Box>)}
        <Box height={1.7} gap={1} alignItems="center">
          {now === null ? <Text size="footnote" color="inactive">{words.none}</Text> : [
            <Box flexShrink={0}><Text color="inactive">{play.petName}</Text></Box>,
            <Box width={isTight ? 17 : 22}>
              <Input key={`pet-name-${now.kind}`} placeholder={now.name} submitLabel={words.set} onSubmit={(text: string) => rename($, now.kind, text)} />
            </Box>,
            <Button key="pet-none" dimColor onPress={() => adopt($, '')}>{words.none}</Button>,
          ]}
        </Box>
        {isLowest ? null : (
          <Box height={1.7} gap={1} alignItems="center">
            {now === null ? null : [
              <Button key="pet-stroke" dimColor onPress={() => careFor($, 'strokes')}>{words.room.stroke}</Button>,
              <Button key="pet-feed" dimColor onPress={() => careFor($, 'meals')}>{words.room.feed}</Button>,
              <Box gap={0.3}>{Array.from({ length: HEARTS }, (_, i) => <Text size="heading" color={i < hearts ? '#E0647E' : 'inactive'}>{i < hearts ? '♥' : '♡'}</Text>)}</Box>,
            ]}
          </Box>
        )}
      </Box>
    </Box>
  )
}
