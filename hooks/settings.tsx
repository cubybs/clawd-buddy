import { atom, read, update } from 'claude-code'
import type { EngineInterface, On } from 'claude-code'

import type { Slot, UsageData, Wearing } from '../types'
import { PICKER, WHEEL } from './color'
import { body, pictureOf } from './figure'
import type { Look } from './figure'
import { FILL, GAP, PICKED, pill } from './parts'
import type { Table } from './parts'
import { CLAY, PALETTE, colorOf, hexOf, modelIds, modelName } from './usage'
import type { Colors } from './usage'
import { EXTRAS, PIECES } from './wardrobe'
import type { Pick, WheelProps } from './wheel'

// Behind the panel's gear: what he wears, and every color.

const NOTHING: Wearing = { hat: '', outfit: '', shoes: '', extras: [] }
const bow = atom({ plugin: 'clawd-buddy', key: 'hasBow' } as const, false)
const wear = atom({ plugin: 'clawd-buddy', key: 'wear' } as const, NOTHING, { shape: 'wear-1' })
const colors = atom({ plugin: 'clawd-buddy', key: 'colors' } as const, {}, { shape: 'colors-1' })
const settings = atom({ plugin: 'clawd-buddy', key: 'settings' } as const, { page: 'mascot', paint: 'mascot' }, { shape: 'settings-1' })

const SLOTS: readonly (readonly [Slot, string])[] = [['hat', 'Hat'], ['outfit', 'Outfit'], ['shoes', 'Shoes']]
// The part of him a picture shows, all of one shape.
const CROPS = { hat: [9, 2, 22, 16], outfit: [8, 12, 24, 17.45], shoes: [11.5, 16, 18, 13.09], extras: [9, 9, 22, 16] } as const
// In both extras cover his eyes: one at a time.
const EYEWEAR = ['glasses', 'shades']

export async function colorsNow($: EngineInterface): Promise<Colors> {
  return read($, colors)
}

export async function dressNow($: EngineInterface): Promise<Omit<Look, 'isSitting'>> {
  const on = await read($, wear)
  const picked = await read($, colors)
  const worn: Look['wear'] = { extras: [...on.extras] }
  for (const [slot] of SLOTS) {
    const piece = PIECES[slot].find(({ id }) => id === on[slot])
    if (piece !== undefined) worn[slot] = { id: piece.id, color: picked[`${slot}:${piece.id}`] ?? piece.color }
  }
  return { hasBow: await read($, bow), color: picked.mascot ?? CLAY, wear: worn }
}

export async function startSettings($: EngineInterface): Promise<void> {
  const hasBow = (await $.store.get('hasBow')) === true
  await update($, bow, () => hasBow)
  const worn = await $.store.get('wear')
  if (worn !== undefined) await update($, wear, () => ({ ...NOTHING, ...(worn as Partial<Wearing>) }))
  const stored = await $.store.get('colors')
  if (stored !== undefined) await update($, colors, () => stored as Colors)
  await $.command.register({ name: 'bow', description: "Put the mascot's bow on or take it off" })
}

async function toggleBow($: EngineInterface): Promise<boolean> {
  const hasBow = !(await read($, bow))
  await update($, bow, () => hasBow)
  await $.store.set('hasBow', hasBow)
  return hasBow
}

async function putOn($: EngineInterface, change: (was: Wearing) => Wearing): Promise<void> {
  await update($, wear, change)
  await $.store.set('wear', await read($, wear))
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

export function registerSettings(on: On): void {
  on('command.run', { command: 'bow' }, async $ => ({ text: (await toggleBow($)) ? 'Bow on.' : 'Bow off.' }))

  on('ui.message', { element: 'wheel' }, async ($, e, next) => {
    const { what, color, isDone } = e.data as Pick
    if (hexOf(color) !== undefined) await paint($, what, color, isDone)
    return next(e)
  })
}

export type Room = { columns: number; isWide: boolean; isTight: boolean }

async function wardrobe($: EngineInterface, table: Table, { columns, isWide, isTight }: Room) {
  const { Box, Text, Button, Svg } = table
  const on = await read($, wear)
  const hasBow = await read($, bow)
  const picked = await read($, colors)
  const look: Look = { ...(await dressNow($)), isSitting: false }
  const bare: Look = { hasBow: false, color: look.color, isSitting: false, wear: { extras: [] } }

  // Nine to a row, whatever its width: he himself fills up a wide one.
  const mirror = isWide ? 16 : 0
  const naming = isTight ? 7 : 9
  const between = isTight ? 0.3 : 0.5
  const tile = Math.min(6, (columns - mirror - (isWide ? 2 : 0) - naming - 1) / 9 - between)
  const wide = Math.floor(tile * 8.4) - 6
  const lines = (wide * 16) / 22 / 20 + 0.35

  const picture = (key: string, label: string, isOn: boolean, worn: Look, crop: keyof typeof CROPS, onPress: () => Promise<unknown>) => (
    <Button key={key} plain label={label} onPress={async () => { await onPress() }}>
      <Box width={tile} height={lines} padding={0} alignItems="center" justifyContent="center" borderStyle="round" borderColor={isOn ? 'text' : '#00000000'} backgroundColor={isOn ? PICKED : FILL}>
        <Svg {...pictureOf(body('tool', 0, worn), CROPS[crop], wide)} alt={label} />
      </Box>
    </Button>
  )
  const row = (title: string, said: string, pictures: unknown) => (
    <Box gap={1} alignItems="center">
      <Box flexDirection="column" width={naming} flexShrink={0}>
        <Text color="text" weight="semibold" wrap="truncate-end">{title}</Text>
        <Text size="footnote" color="inactive" wrap="truncate-end">{said}</Text>
      </Box>
      <Box gap={between}>{pictures as never}</Box>
    </Box>
  )

  const extras = [
    ...(hasBow ? ['Bow'] : []),
    ...EXTRAS.filter(([id]) => on.extras.includes(id)).map(([, name]) => name),
  ]
  // A second click takes a thing off again.
  const toggleExtra = (id: string) => putOn($, was => ({
    ...was,
    extras: was.extras.includes(id) ? was.extras.filter(one => one !== id)
      : [...was.extras.filter(one => !(EYEWEAR.includes(id) && EYEWEAR.includes(one))), id],
  }))

  return (
    <Box gap={2}>
      {isWide ? (
        <Box width={mirror} height={9.8} flexShrink={0} alignItems="center" justifyContent="center" backgroundColor={FILL}>
          <Svg {...pictureOf(body('tool', 0, look), [5, 0, 30, 29], 120)} alt="The mascot as he is dressed" />
        </Box>
      ) : null}
      <Box flexDirection="column" justifyContent="space-between" height={isWide ? 9.8 : 11.2}>
        {SLOTS.map(([slot, title]) => {
          const pieces = PIECES[slot]
          return row(title, pieces.find(({ id }) => id === on[slot])?.name ?? 'None', [
            picture(`${slot}-none`, `${title}: none`, on[slot] === '', bare, slot, () => putOn($, was => ({ ...was, [slot]: '' }))),
            ...pieces.map(({ id, name, color }) => picture(
              `${slot}-${id}`, `${title}: ${name}`, on[slot] === id,
              { ...bare, wear: { extras: [], [slot]: { id, color: picked[`${slot}:${id}`] ?? color } } }, slot,
              () => putOn($, was => ({ ...was, [slot]: was[slot] === id ? '' : id })),
            )),
          ])
        })}
        {row('Extras', extras.join(', ') || 'None', [
          picture('extra-none', 'Extras: none', extras.length === 0, bare, 'extras', async () => {
            if (await read($, bow)) await toggleBow($)
            await putOn($, was => ({ ...was, extras: [] }))
          }),
          picture('extra-bow', 'Extras: Bow', hasBow, { ...bare, hasBow: true }, 'extras', () => toggleBow($)),
          ...EXTRAS.map(([id, name]) => picture(`extra-${id}`, `Extras: ${name}`, on.extras.includes(id), { ...bare, wear: { extras: [id] } }, 'extras', () => toggleExtra(id))),
        ])}
      </Box>
    </Box>
  )
}

// What to color on the one side, its color on the other.
async function palette($: EngineInterface, table: Table, data: UsageData | undefined, { isWide, isTight }: Room) {
  const { Box, Text, Button, Input, Svg, Client } = table
  const picked = await read($, colors)
  const { paint: painted } = await read($, settings)
  const { wear: worn } = await dressNow($)

  const own = [
    ['mascot', 'Mascot', picked.mascot ?? CLAY] as const,
    ['calendar', 'Calendar', picked.calendar ?? PALETTE[0][1]] as const,
    ...SLOTS.flatMap(([slot]) => {
      const piece = PIECES[slot].find(({ id }) => id === worn[slot]?.id)
      return piece ? [[`${slot}:${piece.id}`, piece.name, worn[slot]?.color ?? piece.color] as const] : []
    }),
  ]
  const things = [
    ...own,
    // The newest models: more would not fit.
    ...(data ? modelIds(data).slice(own.length - (isWide ? 12 : 10)).map(id => [id, modelName(id), colorOf(data, picked, id)] as const) : []),
  ]
  const [what, name, now] = things.find(([id]) => id === painted) ?? own[0] ?? ['mascot', 'Mascot', CLAY]
  const pairs = Array.from({ length: Math.ceil(things.length / 2) }, (_, i) => things.slice(i * 2, i * 2 + 2))

  const list = (
    <Box flexDirection="column" gap={0.2} width={isWide ? 30 : undefined}>
      {pairs.map(pair => (
        <Box gap={0.5}>
          {pair.map(([id, label, color]) => (
            <Box width="50%">
              <Button key={`paint-${id}`} plain label={`Color ${label}`} onPress={() => update($, settings, was => ({ ...was, paint: id }))}>
                <Box height={isTight ? 1.2 : 1.3} alignItems="center" gap={isTight ? 0.6 : 1} paddingX={isTight ? 0.3 : 0.8} backgroundColor={id === what ? PICKED : undefined}>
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
    <Box gap={isTight ? 0.3 : 0.5}>
      {[['Clay', CLAY] as const, ...PALETTE].map(([label, color]) => (
        <Button key={`swatch-${color}`} plain label={`${name}: ${label}`} onPress={() => paint($, what, color, true)}>
          <Box width={isTight ? 1.9 : 2.2} height={isTight ? 0.8 : 0.92} justifyContent="center" alignItems="center" backgroundColor={color}>
            <Text size="footnote" weight="bold" color="#FFFFFF">{now === color ? '✓' : ' '}</Text>
          </Box>
        </Button>
      ))}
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
        <Box gap={GAP} alignItems="center">
          <Box width={12}>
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
          {isTight ? null : <Button key="colors-reset" dimColor onPress={() => resetColors($)}>Reset all</Button>}
        </Box>
      </Box>
    </Box>
  )
}

// The settings' own tabs, what the open one holds, and the line below it.
export async function drawSettings($: EngineInterface, table: Table, data: UsageData | undefined, room: Room) {
  const { page } = await read($, settings)
  const to = (next: 'mascot' | 'colors') => () => update($, settings, was => ({ ...was, page: next }))
  return {
    tabs: [
      pill(table, 'page-mascot', 'Mascot', page === 'mascot', to('mascot')),
      pill(table, 'page-colors', 'Colors', page === 'colors', to('colors')),
      // Where it is tight there is no room for it beside the color.
      room.isTight && page === 'colors' ? pill(table, 'colors-reset', 'Reset all', false, () => resetColors($)) : null,
    ],
    body: page === 'mascot' ? await wardrobe($, table, room) : await palette($, table, data, room),
    foot: page === 'mascot' ? (room.isTight ? 'Click to put on or take off' : 'Click a thing to put it on or take it off · Its color is under Colors')
      : room.isTight ? 'The bar below the wheel is brightness' : 'Drag on the wheel or pick a swatch · The bar below it is brightness',
  }
}
