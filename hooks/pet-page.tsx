import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Owned, Pet } from '../types'
import { awardsNow, checkAwards } from './awards'
import { body, pictureOf, shift } from './figure'
import type { Look } from './figure'
import { FILL, PICKED } from './parts'
import type { Room, Table } from './parts'
import { PETS, PET_TALL, PET_WIDE, petAt } from './pets'
import type { PetKind } from './pets'
import { languageNow } from './speech'
import { lockOn } from './sprites'

// Behind the panel's gear: the pet beside him, and what it is called.

const pet = atom({ plugin: 'clawd-buddy', key: 'pet' } as const, { kind: '', names: {} }, { shape: 'pet-1' })
const colors = atom({ plugin: 'clawd-buddy', key: 'colors' } as const, {}, { shape: 'colors-1' })

const LONGEST = 16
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

export async function startPets($: EngineInterface): Promise<void> {
  const stored = await $.store.get('pet')
  if (stored !== undefined) await update($, pet, was => ({ ...was, ...(stored as Partial<Owned>) }))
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

export async function pets($: EngineInterface, table: Table, { columns, isWide, isTight }: Room, look: Look) {
  const { Box, Text, Button, Input, Svg } = table
  const { words } = await languageNow($)
  const { play } = words
  const { earned } = await awardsNow($)
  const picked = await read($, colors)
  const { names } = await read($, pet)
  const now = await petNow($)
  // Four to a row, beside him where there is room.
  const wide = (columns - (isWide ? 25 : 0) - 3 * 0.5 - 0.5) / 4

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
        <Box flexDirection="column" width={wide} height={isTight ? 3.8 : 3.7} padding={0} alignItems="center" justifyContent="center" gap={0.4} borderStyle="round" borderColor={isOn ? 'text' : '#00000000'} backgroundColor={isOn ? PICKED : FILL}>
          <Svg {...pictureOf(petAt(id, picked[`pet:${id}`] ?? color, 'awake', 1), FRAME, PET_WIDE * (isTight ? 3 : 4), isLocked ? lockOn(FRAME) : undefined)} alt={name} />
          <Text size="footnote" color={isOn ? 'text' : 'inactive'} wrap="truncate-end">{name}</Text>
        </Box>
      </Button>
    )
  }

  return (
    <Box gap={2}>
      {isWide ? (
        <Box width={23} height={9.8} flexShrink={0} alignItems="center" justifyContent="center" backgroundColor={FILL}>
          <Svg {...pictureOf([...shift(body('tool', 0, look), 14, 0), ...(now ? shift(petAt(now.kind, now.color, 'awake', 1), 0, 28 - PET_TALL) : [])], [-1, 0, 49, 29], 180)} alt={words.mirror} />
        </Box>
      ) : null}
      <Box flexDirection="column" flexGrow={1} minWidth={0} justifyContent="space-between" height={isWide ? 9.8 : 11.2}>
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
      </Box>
    </Box>
  )
}
