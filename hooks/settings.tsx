import { atom, read, update } from 'claude-code'
import type { EngineInterface, On } from 'claude-code'

import type { Slot, Tongue, UsageData, Wearing } from '../types'
import { awardsNow, checkAwards } from './awards'
import { PICKER, WHEEL } from './color'
import { body, pictureOf } from './figure'
import type { Look } from './figure'
import { FLAGS, bubble } from './flags'
import { giftOf, specOf } from './holidays'
import { LOOKS, isWorn } from './looks'
import { FILL, GAP, PICKED } from './parts'
import type { Room, Table } from './parts'
import { costumeNow, dressMyself, giftNow, giftsNow, plan } from './party'
import { petNow } from './pet-page'
import { strike } from './pose'
import type { Trophy } from './ranks'
import { languageNow } from './speech'
import { lockOn } from './sprites'
import { CLAY, PALETTE, colorOf, hexOf, modelIds, modelName } from './usage'
import type { Colors } from './usage'
import { EXTRAS, EYEWEAR, PIECES } from './wardrobe'
import type { Pick, WheelProps } from './wheel'
import { LANGUAGES } from './words'

// In the wardrobe: what he wears, and every color. By the globe: the language.

const NOTHING: Wearing = { hat: '', outfit: '', shoes: '', extras: [] }
const bow = atom({ plugin: 'clawd-buddy', key: 'hasBow' } as const, false)
const wear = atom({ plugin: 'clawd-buddy', key: 'wear' } as const, NOTHING, { shape: 'wear-1' })
const colors = atom({ plugin: 'clawd-buddy', key: 'colors' } as const, {}, { shape: 'colors-1' })
const tongue = atom({ plugin: 'clawd-buddy', key: 'tongue' } as const, { language: 'en', flag: '' }, { shape: 'tongue-1' })
const settings = atom({ plugin: 'clawd-buddy', key: 'settings' } as const, { paint: 'mascot' }, { shape: 'settings-2' })

const SLOTS: readonly Slot[] = ['hat', 'outfit', 'shoes']
// How wide the titles before the pictures are.
const namingOf = (titles: readonly string[], isTight: boolean) => Math.max(isTight ? 7.8 : 10.5, ...titles.map(title => title.length * (isTight ? 1 : 1.05)))
// The part of him a picture shows, all of one shape.
const CROPS = { hat: [9, 2, 22, 16], outfit: [8, 12, 24, 17.45], shoes: [11.5, 16, 18, 13.09], extras: [9, 9, 22, 16], head: [9, 2, 22, 16], hand: [3, 13, 22, 16] } as const
const CROP_OF: Record<string, keyof typeof CROPS> = { antlers: 'head', ears: 'head', pumpkin: 'hand' }

export async function colorsNow($: EngineInterface): Promise<Colors> {
  return read($, colors)
}

export async function dressNow($: EngineInterface): Promise<Omit<Look, 'isSitting'>> {
  const on = await read($, wear)
  const picked = await read($, colors)
  const worn: Look['wear'] = { extras: [...on.extras] }
  for (const slot of SLOTS) {
    const piece = PIECES[slot].find(({ id }) => id === on[slot])
    if (piece !== undefined) worn[slot] = { id: piece.id, color: picked[`${slot}:${piece.id}`] ?? piece.color }
  }
  // On a holiday he has dressed up for it.
  const day = await costumeNow($)
  const spec = day && specOf(day)
  if (spec?.hat === '') delete worn.hat
  const hat = PIECES.hat.find(({ id }) => id === spec?.hat)
  if (hat !== undefined) worn.hat = { id: hat.id, color: picked[`hat:${hat.id}`] ?? hat.color }
  if (spec?.extra !== undefined && !worn.extras.includes(spec.extra)) worn.extras.push(spec.extra)
  return { hasBow: await read($, bow), color: spec?.color ?? picked.mascot ?? CLAY, flag: (await read($, tongue)).flag, wear: worn }
}

export async function startSettings($: EngineInterface): Promise<void> {
  const hasBow = (await $.store.get('hasBow')) === true
  await update($, bow, () => hasBow)
  const worn = await $.store.get('wear')
  if (worn !== undefined) await update($, wear, () => ({ ...NOTHING, ...(worn as Partial<Wearing>) }))
  const stored = await $.store.get('colors')
  if (stored !== undefined) await update($, colors, () => stored as Colors)
  const spoken = await $.store.get('tongue')
  if (spoken !== undefined) await update($, tongue, was => ({ ...was, ...(spoken as Partial<Tongue>) }))
  await registerCommands($)
}

// Once more in another language, it replaces what was there.
async function registerCommands($: EngineInterface): Promise<void> {
  const { words } = await languageNow($)
  await $.command.register({ name: 'bow', description: words.bowCommand })
  await $.command.register({ name: 'buddy-usage', description: words.panelCommand, immediate: true })
}

const HELLO_MS = 3_000

async function speak($: EngineInterface, change: Partial<Tongue>): Promise<void> {
  await update($, tongue, was => ({ ...was, ...change }))
  await $.store.set('tongue', await read($, tongue))
  if (change.language !== undefined) await registerCommands($)
  // He says hello with his flag.
  if (change.flag !== '') await strike($, 'hello', HELLO_MS)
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
  await checkAwards($)
}

// A second click takes a thing off again.
const toggled = (extras: readonly string[], id: string): string[] =>
  extras.includes(id) ? extras.filter(one => one !== id) : [...extras.filter(one => !(EYEWEAR.includes(id) && EYEWEAR.includes(one))), id]

const GLAD_MS = 4_500

// He puts on at once what was in his present.
export async function openGift($: EngineInterface): Promise<void> {
  const gift = await giftNow($)
  if (gift === undefined) return
  await plan($, was => ({ ...was, gifts: [...new Set([...was.gifts, gift])] }))
  await putOn($, was => ({ ...was, extras: was.extras.includes(gift) ? was.extras : toggled(was.extras, gift) }))
  const { words } = await languageNow($)
  $.ui.toast(words.feast.giftIn(words.pieces[gift as keyof typeof words.pieces]))
  await strike($, 'cheer', GLAD_MS)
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

export async function resetColors($: EngineInterface): Promise<void> {
  await update($, colors, () => ({}))
  await $.store.set('colors', {})
}

export function registerSettings(on: On): void {
  on('command.run', { command: 'bow' }, async $ => {
    const { words } = await languageNow($)
    return { text: (await toggleBow($)) ? words.bowOn : words.bowOff }
  })

  on('ui.message', { element: 'wheel' }, async ($, e, next) => {
    const { what, color, isDone } = e.data as Pick
    if (hexOf(color) !== undefined) await paint($, what, color, isDone)
    return next(e)
  })
}

export async function drawPieces($: EngineInterface, table: Table, { columns, lines: tall, isWide, isTight }: Room) {
  const { Box, Text, Button, Svg } = table
  const { words } = await languageNow($)
  const on = await read($, wear)
  const hasBow = await read($, bow)
  const picked = await read($, colors)
  const { earned } = await awardsNow($)
  const gifts = await giftsNow($)
  const { awards } = words.play
  const look: Look = { ...(await dressNow($)), isSitting: false }
  const bare: Look = { hasBow: false, color: look.color, isSitting: false, flag: '', wear: { extras: [] } }

  // As many to a row whatever its width: he himself fills up a wide one. Where it
  // is tight there is none to take a thing off, which a second click does too.
  const across = isTight ? 9 : 10
  const mirror = isWide ? 16 : 0
  const naming = namingOf([...SLOTS.map(slot => words[slot]), words.extras], isTight)
  const between = isTight ? 0.3 : 0.5
  const tile = Math.min(6, (columns - mirror - (isWide ? 2 : 0) - naming - 1) / across - between)
  const wide = Math.floor(tile * 8.4) - 6
  const lines = (wide * 16) / 22 / 20 + 0.35

  const picture = (key: string, label: string, isOn: boolean, worn: Look, crop: keyof typeof CROPS, onPress: () => Promise<unknown>, lock?: Trophy, isWrapped = false) => (
    <Button
      key={key} plain label={label}
      onPress={async () => {
        // Asked anew: it may have been won since this was drawn.
        if (lock !== undefined && (await awardsNow($)).earned[lock] === undefined) $.ui.toast(words.play.locked(awards[lock][1]))
        else await onPress()
      }}
    >
      <Box width={tile} height={lines} padding={0} alignItems="center" justifyContent="center" borderStyle="round" borderColor={isOn ? 'text' : '#00000000'} backgroundColor={isOn ? PICKED : FILL}>
        <Svg {...pictureOf(body('tool', 0, worn), CROPS[crop], wide, isWrapped || (lock !== undefined && earned[lock] === undefined) ? lockOn(CROPS[crop]) : undefined)} alt={label} />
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

  // Another hat than the holiday's is his from then on.
  const wearIt = async (slot: Slot, to: (was: string) => string) => {
    if (slot === 'hat') await dressMyself($)
    await putOn($, was => ({ ...was, [slot]: to(was[slot]) }))
  }

  const extras = [
    ...(hasBow ? [words.pieces.bow] : []),
    ...EXTRAS.filter(id => on.extras.includes(id)).map(id => words.pieces[id]),
  ]
  const toggleExtra = async (id: string) => {
    const day = giftOf(id)
    if (day !== undefined && !(await giftsNow($)).includes(id)) $.ui.toast(words.feast.giftWhen(words.feast.names[day]))
    else await putOn($, was => ({ ...was, extras: toggled(was.extras, id) }))
  }

  return (
    <Box gap={2}>
      {isWide ? (
        <Box width={mirror} height={tall - 0.2} flexShrink={0} alignItems="center" justifyContent="center" backgroundColor={FILL}>
          <Svg {...pictureOf(body('tool', 0, look), [5, 0, 30, 29], 120)} alt={words.mirror} />
        </Box>
      ) : null}
      <Box flexDirection="column" justifyContent="space-between" height={tall - 0.2}>
        {SLOTS.map(slot => {
          const title = words[slot]
          const pieces = PIECES[slot]
          const worn = pieces.find(({ id }) => id === on[slot])
          return row(title, worn ? words.pieces[worn.id] : words.none, [
            isTight ? null : picture(`${slot}-none`, `${title}: ${words.none}`, on[slot] === '', bare, slot, () => wearIt(slot, () => '')),
            ...pieces.map(({ id, color, lock }) => picture(
              `${slot}-${id}`, `${title}: ${words.pieces[id]}`, on[slot] === id,
              { ...bare, wear: { extras: [], [slot]: { id, color: picked[`${slot}:${id}`] ?? color } } }, slot,
              () => wearIt(slot, was => (was === id ? '' : id)), lock,
            )),
          ])
        })}
        {row(words.extras, extras.join(', ') || words.none, [
          picture('extra-none', `${words.extras}: ${words.none}`, extras.length === 0, bare, 'extras', async () => {
            if (await read($, bow)) await toggleBow($)
            await putOn($, was => ({ ...was, extras: [] }))
          }),
          picture('extra-bow', `${words.extras}: ${words.pieces.bow}`, hasBow, { ...bare, hasBow: true }, 'extras', () => toggleBow($)),
          ...EXTRAS.map(id => picture(`extra-${id}`, `${words.extras}: ${words.pieces[id]}`, on.extras.includes(id), { ...bare, wear: { extras: [id] } }, CROP_OF[id] ?? 'extras', () => toggleExtra(id), undefined, giftOf(id) !== undefined && !gifts.includes(id))),
        ])}
      </Box>
    </Box>
  )
}

// Whole outfits, each as he looks in it.
export async function drawLooks($: EngineInterface, { Box, Text, Button, Svg }: Table, { columns, lines }: Room) {
  const { words } = await languageNow($)
  const { room: say, pieces, play } = words
  const on = await read($, wear)
  const picked = await read($, colors)
  const { earned } = await awardsNow($)
  const { color } = await dressNow($)
  const wide = (columns - 3 * 0.5 - 0.5) / 4
  const tall = (lines - 0.8) / 2
  const art = Math.floor(Math.min(wide * 8.4 - 12, ((tall * 20 - 30) * 30) / 29))

  const card = ({ id, wear: set }: (typeof LOOKS)[number]) => {
    const isOn = isWorn(on, set)
    const parts = SLOTS.flatMap(slot => PIECES[slot].filter(piece => piece.id === set[slot]).map(piece => ({ slot, piece })))
    const locksOf = (won: Record<string, string>) => parts.filter(({ piece: { lock } }) => lock !== undefined && won[lock] === undefined).map(({ piece }) => piece)
    const worn: Look['wear'] = { extras: set.extras, ...Object.fromEntries(parts.map(({ slot, piece }) => [slot, { id: piece.id, color: picked[`${slot}:${piece.id}`] ?? piece.color }])) }
    const isLocked = locksOf(earned).length > 0
    return (
      <Button
        key={`look-${id}`} plain label={say.sets[id]}
        onPress={async () => {
          // Asked anew: they may have been won since this was drawn.
          const missing = locksOf((await awardsNow($)).earned)
          if (missing.length > 0) $.ui.toast(say.lockedSet(missing.map(({ id: piece, lock }) => `${pieces[piece]} (${lock ? play.awards[lock][1] : ''})`).join(', ')))
          else {
            await dressMyself($)
            await putOn($, was => (isWorn(was, set) ? NOTHING : { ...set, extras: [...set.extras] }))
          }
        }}
      >
        <Box flexDirection="column" width={wide} height={tall} padding={0} alignItems="center" justifyContent="center" gap={0.3} borderStyle="round" borderColor={isOn ? 'text' : '#00000000'} backgroundColor={isOn ? PICKED : FILL}>
          <Svg {...pictureOf(body('tool', 0, { hasBow: false, color, isSitting: false, flag: '', wear: worn }), [5, 0, 30, 29], art, isLocked ? lockOn([5, 0, 30, 29]) : undefined)} alt={say.sets[id]} />
          <Text size="footnote" color={isOn ? 'text' : 'inactive'} wrap="truncate-end">{say.sets[id]}</Text>
        </Box>
      </Button>
    )
  }
  return (
    <Box flexDirection="column" justifyContent="space-between" height={lines - 0.2}>
      {[LOOKS.slice(0, 4), LOOKS.slice(4)].map(row => <Box gap={0.5}>{row.map(card)}</Box>)}
    </Box>
  )
}

// What to color on the one side, its color on the other.
export async function drawColors($: EngineInterface, table: Table, data: UsageData | undefined, { columns, lines, isWide, isTight }: Room) {
  const { Box, Text, Button, Input, Svg, Client } = table
  const { words } = await languageNow($)
  const picked = await read($, colors)
  const { paint: painted } = await read($, settings)
  const { wear: worn } = await dressNow($)
  const pet = await petNow($)

  const own = [
    ['mascot', words.mascot, picked.mascot ?? CLAY] as const,
    ['calendar', words.calendar, picked.calendar ?? PALETTE[0][1]] as const,
    ...SLOTS.flatMap(slot => {
      const piece = PIECES[slot].find(({ id }) => id === worn[slot]?.id)
      return piece ? [[`${slot}:${piece.id}`, words.pieces[piece.id], worn[slot]?.color ?? piece.color] as const] : []
    }),
    ...(pet ? [[`pet:${pet.kind}`, pet.name, pet.color] as const] : []),
  ]
  // In a low window the list is closer, and in the lowest there is no code to type.
  const isLow = lines < 10.6
  const isLowest = lines < 8.4
  const row = isTight ? 1.2 : isLow ? 1.1 : 1.3
  const beneath = isWide ? 0 : 0.92 + GAP / 2 + (isLowest ? 0 : 1.6 + GAP / 2)
  const most = 2 * Math.min(isWide ? 6 : 5, Math.floor((lines - beneath) / (row + 0.1)))
  const things = [
    ...own,
    // The newest models: more would not fit.
    ...(data && own.length < most ? modelIds(data).slice(own.length - most).map(id => [id, modelName(id), colorOf(data, picked, id)] as const) : []),
  ]
  const [what, name, now] = things.find(([id]) => id === painted) ?? own[0] ?? ['mascot', words.mascot, CLAY]
  const pairs = Array.from({ length: Math.ceil(things.length / 2) }, (_, i) => things.slice(i * 2, i * 2 + 2))

  const list = (
    <Box flexDirection="column" gap={0.2} width={isWide ? 31 : undefined} flexShrink={0}>
      {pairs.map(pair => (
        <Box gap={0.5}>
          {pair.map(([id, label, color]) => (
            <Box width="50%">
              <Button key={`paint-${id}`} plain label={`${words.colors}: ${label}`} onPress={() => update($, settings, was => ({ ...was, paint: id }))}>
                <Box height={row} alignItems="center" gap={isTight ? 0.6 : 0.8} paddingX={isTight ? 0.3 : 0.6} backgroundColor={id === what ? PICKED : undefined}>
                  <Box width={isTight ? 1.2 : 1.5} height={isTight ? 0.5 : 0.63} flexShrink={0} backgroundColor={color} />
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
      {[CLAY, ...PALETTE.map(([, color]) => color)].map((color, i) => (
        <Button key={`swatch-${color}`} plain label={`${name}: ${words.swatches[i] ?? color}`} onPress={() => paint($, what, color, true)}>
          <Box width={isTight ? 1.9 : 2.2} height={isTight ? 0.8 : 0.92} justifyContent="center" alignItems="center" backgroundColor={color}>
            <Text size="footnote" weight="bold" color="#FFFFFF">{now === color ? '✓' : ' '}</Text>
          </Box>
        </Button>
      ))}
    </Box>
  )

  const scale = Math.min(1, Math.floor((lines / PICKER.rows) * 100) / 100)
  const wide = PICKER.columns * scale
  return (
    <Box gap={isTight ? 1.4 : 2.5}>
      <Box width={wide} height={PICKER.rows * scale} flexShrink={0}>
        <Box width={wide} height={PICKER.wheelRows * scale} alignItems="center" justifyContent="center">
          <Svg source={WHEEL} alt={words.wheel} />
        </Box>
        <Box position="absolute" top={0} left={0} width={wide} height={PICKER.rows * scale}>
          <Client key="wheel" module="./wheel.tsx" props={{ what, color: now, scale } satisfies WheelProps} width={wide} height={PICKER.rows * scale} />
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
        {isLowest ? null : <Box gap={GAP} alignItems="center">
          <Box width={12}>
            <Input
              key="hex" placeholder={now} submitLabel={words.set}
              onSubmit={async (text: string) => {
                const color = hexOf(text)
                if (color === undefined) $.ui.toast(words.typeColor)
                else await paint($, what, color, true)
              }}
            />
          </Box>
          <Button key="color-default" dimColor onPress={() => unpaint($, what)}>{words.standard}</Button>
          {isTight || isWide ? null : <Button key="colors-reset" label={words.resetAll} dimColor onPress={() => resetColors($)}>{columns < 64 ? '↺' : words.resetAll}</Button>}
        </Box>}
        {isWide ? <Box><Button key="colors-reset" dimColor onPress={() => resetColors($)}>{words.resetAll}</Button></Box> : null}
      </Box>
    </Box>
  )
}

// The languages by their own names, and the flags of the one picked.
export async function drawLanguages($: EngineInterface, table: Table, { lines, isWide, isTight }: Room) {
  const { Box, Text, Button, Svg } = table
  const now = await read($, tongue)
  const { id: language, hello, flags, words } = await languageNow($)
  const look: Look = { ...(await dressNow($)), isSitting: false }

  const mirror = isWide ? 23 : 0
  const flagOf = (id: string, wide: number) => {
    const flag = FLAGS[id]
    return flag && <Svg {...pictureOf(flag.rects, [0, 0, flag.w, flag.h], Math.round((wide * flag.w) / 13))} alt={flag.name} />
  }
  const pairs = Array.from({ length: Math.ceil(LANGUAGES.length / 2) }, (_, i) => LANGUAGES.slice(i * 2, i * 2 + 2))
  const tile = (key: string, label: string, isOn: boolean, inside: unknown, onPress: () => Promise<void>) => (
    <Button key={key} plain label={label} onPress={onPress}>
      <Box width={isTight ? 4.6 : 6} height={1.9} padding={0} alignItems="center" justifyContent="center" borderStyle="round" borderColor={isOn ? 'text' : '#00000000'} backgroundColor={isOn ? PICKED : FILL}>
        {inside as never}
      </Box>
    </Button>
  )

  return (
    <Box gap={2}>
      {isWide ? (
        <Box width={mirror} height={lines - 0.2} flexShrink={0} alignItems="center" justifyContent="center" backgroundColor={FILL}>
          <Svg {...pictureOf([...body('hello', 1, look), ...bubble(hello, '#F5F4EE', '#141413')], [6, -1, 42, 30], 180)} alt={words.mirror} />
        </Box>
      ) : null}
      <Box flexDirection="column" flexGrow={1} minWidth={0} justifyContent="space-between" height={lines - 0.2}>
        <Box flexDirection="column" gap={0.4}>
          {pairs.map(pair => (
            <Box gap={0.5}>
              {pair.map(one => (
                <Box width="50%">
                  <Button key={`language-${one.id}`} plain label={one.name} onPress={() => speak($, { language: one.id, flag: one.flags[0] ?? '' })}>
                    <Box height={Math.min(1.6, (lines - 0.2 - 1.9 - 0.4) / pairs.length - 0.2)} alignItems="center" gap={isTight ? 0.8 : 1.2} paddingX={isTight ? 0.5 : 1} backgroundColor={one.id === language ? PICKED : undefined}>
                      {flagOf(one.id === language && now.flag ? now.flag : one.flags[0] ?? '', 26)}
                      <Text color={one.id === language ? 'text' : 'inactive'} weight={one.id === language ? 'semibold' : 'regular'} wrap="truncate-end">{one.name}</Text>
                    </Box>
                  </Button>
                </Box>
              ))}
            </Box>
          ))}
        </Box>
        <Box gap={1} alignItems="center">
          <Box flexDirection="column" width={isTight ? 12 : 14} flexShrink={0}>
            <Text color="text" weight="semibold" wrap="truncate-end">{words.flag}</Text>
            <Text size="footnote" color="inactive" wrap="truncate-end">{FLAGS[now.flag]?.name ?? words.none}</Text>
          </Box>
          <Box gap={0.5}>
            {tile('flag-none', words.noFlag, now.flag === '', <Text color="inactive">–</Text>, () => speak($, { flag: '' }))}
            {flags.map(id => tile(`flag-${id}`, FLAGS[id]?.name ?? id, now.flag === id, flagOf(id, 30), () => speak($, { flag: id })))}
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
