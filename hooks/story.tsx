import type { ClientModule } from 'claude-code'

import { asideOf, body } from './figure'
import type { Look } from './figure'
import { spell } from './flags'
import { airOf } from './holidays'
import { PET_TALL, petAt } from './pets'
import type { Rank } from './ranks'
import { CUP, ICONS, badge, sprite } from './sprites'
import { flame } from './streak'
import { HATS, OUTFITS, SHOES } from './wardrobe'
import type { Rect } from './wardrobe'
import type { YearType } from './year'

// The year's show: a card at a time, each in its own colors, with him in it. A
// click on the right goes on, one on the left goes back, and it goes on by itself.

type Kind = 'intro' | 'tokens' | 'days' | 'best' | 'streak' | 'hour' | 'models' | 'type' | 'sum'
export type Card = {
  kind: Kind
  title: string
  // What there are pixel letters for, and what follows it.
  big?: string
  unit?: string
  // Large too, but in plain letters.
  name?: string
  note: string
  bars?: { share: number; label: string }[]
  // The bar that counts.
  at?: number
  rows?: { name: string; said: string; share: number }[]
  tiles?: (readonly [label: string, value: string])[]
  days?: number
  // Of the day: night, morning, afternoon, evening.
  part?: number
  type?: YearType
}
export type StoryProps = { cards: Card[]; look: Look; rank: Rank; rows: number }
type State = { card: number; t: number }

const LINE = 20
const COLUMN = 8.4
const TICK_MS = 90
const DWELL = 78
const FLOOR = 12

// Two shades of the ground, the ink, and what stands out.
type Tone = readonly [ground: string, other: string, ink: string, accent: string]
const TONES: Record<Kind, Tone> = {
  intro: ['#C9633F', '#D26F4C', '#FFFAF0', '#FFE08A'],
  tokens: ['#2E2A78', '#37328A', '#F5F4EE', '#F2C230'],
  days: ['#0E6353', '#127060', '#F1FBF6', '#9CF0C8'],
  best: ['#17204F', '#1D2860', '#F5F4EE', '#7FD6F2'],
  streak: ['#8A2828', '#982F2D', '#FFF4E6', '#FFC04D'],
  hour: ['#1B1E4A', '#23275A', '#F5F4EE', '#F2D96B'],
  models: ['#A93267', '#B63C73', '#FFF3F8', '#FFD1E3'],
  type: ['#553799', '#6041A8', '#F7F3FF', '#DCCBFF'],
  sum: ['#1C1B19', '#242320', '#F5F4EE', '#E88B6A'],
}
const DAYTIMES: readonly Tone[] = [TONES.hour, ['#B65A34', '#C2653D', '#FFF8EE', '#FFE08A'], ['#1F6CA8', '#2777B4', '#F2F9FF', '#FFE08A'], ['#5B316C', '#683B7A', '#FBF3FF', '#FFC58A']]
const toneOf = (card: Card | undefined): Tone => (card === undefined ? TONES.intro : card.kind === 'hour' ? DAYTIMES[card.part ?? 0] ?? TONES.hour : TONES[card.kind])

const wear = (hat: string, outfit = '', shoes = '', extras: string[] = []): Look['wear'] => {
  const of = (list: readonly { id: string; color: string }[], id: string) => {
    const piece = list.find(one => one.id === id)
    return piece && { id: piece.id, color: piece.color }
  }
  return { hat: of(HATS, hat), outfit: of(OUTFITS, outfit), shoes: of(SHOES, shoes), extras }
}
// What each type of the year has on, and who comes along.
const COSTUMES: Record<YearType, readonly [Look['wear'], pet: string, color: string]> = {
  owl: [wear('beanie', 'scarf', 'slippers'), 'owl', '#8C6A4A'],
  bird: [wear('cap', 'tee', 'sneakers'), 'duck', '#F2C230'],
  weekend: [wear('', 'tee', 'skates', ['shades']), 'dog', '#B98550'],
  marathon: [wear('', 'cape', 'golden'), 'dog', '#B98550'],
  sprinter: [wear('helmet', 'space', 'golden'), 'dragon', '#4FA36C'],
  explorer: [wear('cowboy', 'overalls', 'boots'), 'snail', '#C9748F'],
  regular: [wear('crown', 'suit', 'dress'), 'cat', '#8A90A8'],
}

const ease = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3
// At this many pixels to one of his, from its left, standing at `foot`.
const placed = (rects: readonly Rect[], by: number, left: number, foot: number, tall = 28): Rect[] =>
  rects.map(([x, y, w, h, c]): Rect => [left + x * by, foot + (y - tall) * by, w * by, h * by, c])
// Like the wheels of a slot machine, the last one stops last.
const rolling = (text: string, t: number) => [...text].map((letter, i) => (/\d/.test(letter) && t < 7 + i * 3 ? String((t * 7 + i * 5) % 10) : letter)).join('')

type Stage = { card: Card; t: number; wide: number; tall: number; from: number; look: Look; rank: Rank; tone: Tone }

const bars = ({ card, t, wide, tall, from, look, tone }: Stage): Rect[] => {
  const list = card.bars ?? []
  const foot = tall - FLOOR - 16
  const pitch = Math.min(44, (wide - 18 - from) / list.length)
  const left = wide - 18 - pitch * list.length
  const broad = Math.max(2, pitch - (pitch > 10 ? 4 : 1.5))
  const high = (i: number, share: number) => Math.max(2, share * (foot - 92) * ease((t - 3 - (i * 10) / list.length) / 12))
  const at = card.at ?? 0
  const top = foot - high(at, list[at]?.share ?? 0)
  // He sits on the one that counts.
  const center = Math.min(wide - 34, Math.max(from + 24, left + at * pitch + broad / 2))
  return [
    ...list.map(({ share }, i): Rect => [left + i * pitch, foot - high(i, share), broad, high(i, share), i === at ? tone[3] : `${tone[2]}59`]),
    ...placed(body('idle', t, { ...look, isSitting: true, flag: '' }), 1.7, center - 20 * 1.7, top),
  ]
}

const sceneOf = (stage: Stage): Rect[] => {
  const { card, t, wide, tall, from, look, rank, tone } = stage
  const foot = tall - FLOOR
  const middle = (from + wide) / 2
  const by = Math.min(3.6, (wide - from) / 46)
  // Of his 48 the middle of him is at 20.
  const stand = (worn: Look, pose: Parameters<typeof body>[0], up = 0, x = middle): Rect[] => placed(body(pose, t, worn), by, x - 20 * by, foot - up)
  const still: Look = { ...look, isSitting: false, flag: '' }
  switch (card.kind) {
    case 'intro':
      return [...airOf('birthday', t, wide / 3, tall / 3, 26).map(([x, y, w, h, c]): Rect => [x * 3, y * 3, w * 3, h * 3, c]), ...stand(still, 'hello')]
    case 'tokens': {
      const coin = (x: number, y: number): Rect[] => [[x + 3, y, 12, 18, '#E9B93A'], [x, y + 3, 18, 12, '#E9B93A'], [x + 6, y + 3, 3, 12, '#FBE7A6'], [x + 9, y + 3, 3, 12, '#B98A22']]
      return [
        ...Array.from({ length: 9 }, (_, i) => coin(from + ((i * 53) % Math.max(1, wide - from - 24)), ((i * 71 + t * (5 + (i % 3))) % (tall + 40)) - 30)).flat(),
        ...stand(still, 'done'),
        // They pile up at his feet.
        ...Array.from({ length: Math.min(11, Math.floor(t / 3)) }, (_, i) => coin(middle - 74 + (i % 7) * 21 + (i > 6 ? 32 : 0), foot - (i > 6 ? 32 : 16))).flat(),
      ]
    }
    case 'best': {
      const up = 26 * ease(t / 14) + Math.sin(t / 5) * 4
      const fire = 10 + ((t * 7) % 9)
      return [
        ...Array.from({ length: 16 }, (_, i): Rect => [from + ((i * 97) % (wide - from)), (i * 61 + t * (3 + (i % 4))) % tall, 2, i % 4 ? 3 : 7, `${tone[2]}99`]),
        ...[13, 22].flatMap((x): Rect[] => [[middle + (x - 20) * by, foot - up, 6 * by, fire, '#E8622A'], [middle + (x - 19) * by, foot - up, 4 * by, fire * 0.65, '#F2C230']]),
        ...stand({ ...still, hasBow: false, wear: wear('helmet', 'space') }, 'cheer', up),
      ]
    }
    case 'streak': {
      const size = Math.min(6.5, (wide - from) / 32)
      return [
        ...placed(flame({ days: card.days ?? 1, isLit: true }, t), size, Math.max(from, middle - 14.5 * size), foot, 14),
        ...stand(still, 'idle', 0, Math.min(wide - 14 * by, middle + 8.5 * size)),
      ]
    }
    case 'days':
      return bars(stage)
    case 'hour':
      // Over the quiet half of the day, where he does not sit.
      return [...placed(sprite((card.part ?? 0) % 3 === 0 ? ICONS.owl : ICONS.bird), 3, (card.at ?? 0) > 11 ? from + 6 : wide - 54, 62, 11), ...bars(stage)]
    case 'models':
      return stand({ ...still, hasBow: false, wear: wear('crown', '', '', look.wear.extras) }, 'cheer').concat(placed(CUP, by, middle - 20 * by + 9 * by, foot + (2 + (t % 4 < 2 ? 0 : -1)) * by))
    case 'type': {
      const [worn, pet, color] = COSTUMES[card.type ?? 'regular']
      return [...stand({ ...still, hasBow: false, wear: worn }, 'done', 0, middle + 6 * by), ...placed(petAt(pet, color, 'glad', t), by, middle - 23 * by, foot, PET_TALL)]
    }
    case 'sum': {
      const size = by * 0.72
      return [
        ...airOf('birthday', t, (wide - from) / 3, tall / 3, 12, '99').map(([x, y, w, h, c]): Rect => [from + x * 3, y * 3, w * 3, h * 3, c]),
        ...placed(badge(rank), size, middle - 12 * size, foot - 26 * by, 24),
        ...stand(still, 'cheer').concat(placed(CUP, by, middle - 20 * by + asideOf(still) * by, foot + (2 + (t % 4 < 2 ? 0 : -1)) * by)),
      ]
    }
  }
}

const Story: ClientModule<StoryProps, State> = ({ cards, look, rank, rows }, surface) => {
  const { Box, Text } = surface.elements
  const go = (to: number) => surface.setState({ card: ((to % cards.length) + cards.length) % cards.length, t: 0 })
  const back = (now: State) => go(Math.max(0, now.card - 1))

  if (surface.state === undefined) {
    surface.setState({ card: 0, t: 0 })
    surface.every(TICK_MS, () => {
      const now = surface.state
      if (now === undefined || !surface.isWindowFocused || surface.isMotionReduced) return
      if (now.t >= DWELL && now.card < cards.length - 1) go(now.card + 1)
      else surface.setState({ ...now, t: now.t + 1 })
    })
  }
  surface.onPointer(e => {
    const now = surface.state
    if (now === undefined || e.type !== 'down') return
    if ((e.fine?.x ?? e.x) < surface.columns * 0.3) back(now)
    else go(now.card + 1)
  })
  surface.onKey(({ key }) => {
    const now = surface.state
    if (now === undefined) return
    if (key === 'left') back(now)
    else if (/^( |space|return|enter|right)$/.test(key)) go(now.card + 1)
  })

  const state = surface.state ?? { card: 0, t: 0 }
  const card = cards[state.card] ?? cards[0]
  if (surface.columns === 0 || card === undefined) return <Box height={rows} />

  // Without motion everything is there at once.
  const t = surface.isMotionReduced ? 60 : state.t
  const wide = surface.columns * COLUMN
  // Its own width may be a part of a column more than the whole ones it knows.
  const bleed = wide + COLUMN
  const tall = rows * LINE
  const isNarrow = wide < 540
  const tone = toneOf(card)
  const [ground, other, ink, accent] = tone
  const from = wide * (card.rows || card.tiles ? (isNarrow ? 0.71 : 0.66) : isNarrow ? 0.56 : 0.54)
  const slide = (1 - ease(t / 7)) * 46

  // Rings of the two shades run outward without an end.
  const ring = 54
  const phase = (t * 0.03) % 2
  const rings = Array.from({ length: Math.ceil(wide / ring) + 3 }, (_, i) => Math.ceil(wide / ring) + 2 - i).map((i): Rect => {
    const half = (i + phase - 1) * ring
    return half <= 0 ? [0, 0, 0, 0, ground] : [(from + wide) / 2 - half, tall * 0.55 - half * 0.62, half * 2, half * 1.24, i % 2 ? ground : other]
  })
  const edge = wide * (1 - ease(t / 7))
  const scene = sceneOf({ card, t, wide, tall, from, look, rank, tone })
  const rects: Rect[] = [
    [0, 0, bleed, tall, toneOf(cards[state.card - 1])[0]],
    [edge, 0, bleed, tall, ground],
    ...rings.map(([x, y, w, h, c]): Rect => [Math.max(edge, x), y, Math.max(0, x + w - Math.max(edge, x)), h, c]),
    [edge, tall - FLOOR, bleed, FLOOR, '#00000038'],
    ...scene.map(([x, y, w, h, c]): Rect => [x + slide * 2, y, w, h, c]),
    // How far the show is.
    ...cards.flatMap((_, i): Rect[] => {
      const each = (wide - 24 - (cards.length - 1) * 4) / cards.length
      const left = 12 + i * (each + 4)
      const share = i < state.card ? 1 : i > state.card ? 0 : state.card === cards.length - 1 ? 1 : Math.min(1, t / DWELL)
      return [[left, 7, each, 3, `${ink}4D`], [left, 7, each * share, 3, ink]]
    }),
  ]

  const room = from - 28
  const letters = card.big === undefined ? undefined : spell(rolling(card.big, t), accent)
  const size = letters ? Math.min(isNarrow ? 9 : 11, Math.floor((room / letters.wide) * 2) / 2) : 0
  const later = (at: number, color: string) => (t >= at ? color : '#00000000')
  const text = (
    <Box position="absolute" left={(20 + slide) / COLUMN} top={18 / LINE} width={room / COLUMN} height={(tall - 18 - FLOOR) / LINE} flexDirection="column" justifyContent="center" gap={0.35}>
      <Text size="heading" weight="semibold" color={ink} maxLines={2}>{card.title}</Text>
      {letters ? (
        <Box width={(letters.wide * size) / COLUMN} height={(5 * size) / LINE} flexShrink={0}>
          {letters.rects.map(([x, y, broad, high, color]) => <Box position="absolute" left={(x * size) / COLUMN} top={(y * size) / LINE} width={(broad * size) / COLUMN} height={(high * size) / LINE} backgroundColor={color} />)}
        </Box>
      ) : null}
      {card.name ? <Text size="title" weight="bold" color={later(6, accent)} maxLines={2}>{card.name}</Text> : null}
      {card.unit ? <Text size="heading" weight="bold" color={later(8, accent)} wrap="truncate-end">{card.unit}</Text> : null}
      {card.rows ? card.rows.map(({ name, said, share }, i) => {
        // From the last place to the first.
        const at = 4 + ((card.rows?.length ?? 0) - 1 - i) * 5
        return (
          <Box gap={1} alignItems="center" height={1.1}>
            <Box width={2} flexShrink={0}><Text size="heading" weight="bold" color={later(at, accent)} tabular>{String(i + 1)}</Text></Box>
            <Box width={isNarrow ? 10 : 12} flexShrink={0}><Text weight="semibold" color={later(at, ink)} wrap="truncate-end">{name}</Text></Box>
            <Box flexGrow={1} minWidth={0} height={0.5}>
              <Box height={0.5} width={`${Math.max(1, Math.round(share * 100 * ease((t - at) / 10)))}%`} backgroundColor={later(at, i === 0 ? accent : `${ink}8C`)} />
            </Box>
            <Box width={5} flexShrink={0} justifyContent="flex-end"><Text color={later(at, ink)} tabular wrap="truncate-end">{said}</Text></Box>
          </Box>
        )
      }) : null}
      {card.tiles ? [0, 1, 2].slice(0, isNarrow ? 3 : 2).map(row => {
        const across = isNarrow ? 2 : 3
        return (
          <Box gap={isNarrow ? 0.5 : 0.8}>
            {(card.tiles ?? []).slice(row * across, (row + 1) * across).map(([label, value], i) => (
              <Box flexDirection="column" justifyContent="center" flexGrow={1} width={`${Math.floor(90 / across)}%`} minWidth={0} height={2.3} paddingX={isNarrow ? 0.7 : 0.9} backgroundColor={later(2 + (row * across + i) * 2, '#FFFFFF1A')}>
                <Text size="caption" color={later(2 + (row * across + i) * 2, `${ink}B3`)} wrap="truncate-end">{label}</Text>
                <Text weight="semibold" color={later(2 + (row * across + i) * 2, ink)} wrap="truncate-end">{value}</Text>
              </Box>
            ))}
          </Box>
        )
      }) : null}
      {card.note ? <Text size={card.tiles ? 'footnote' : undefined} color={later(card.kind === 'intro' ? 10 : 14, ink)} maxLines={card.tiles ? 1 : 3}>{card.note}</Text> : null}
    </Box>
  )

  const labels = (card.bars ?? []).flatMap(({ label }, i, list) => {
    const pitch = Math.min(44, (wide - 18 - from) / list.length)
    // Where they are too close, every other is named.
    if (label === '' || (card.kind === 'days' && pitch < 30 && (list.length - 1 - i) % 2)) return []
    const center = wide - 18 - pitch * list.length + i * pitch + (pitch - (pitch > 10 ? 4 : 1.5)) / 2
    return [
      <Box position="absolute" left={(center - 24 + slide * 2) / COLUMN} top={(tall - FLOOR - 16) / LINE} width={48 / COLUMN} justifyContent="center">
        <Text size="caption" color={`${ink}CC`} wrap="truncate-end">{label}</Text>
      </Box>,
    ]
  })

  return (
    <Box width="100%" height={rows} overflow="hidden">
      {rects.flatMap(([x, y, broad, high, color]) => {
        // Nothing sticks out of the card.
        const left = Math.max(0, x)
        const top = Math.max(0, y)
        const across = Math.min(bleed, x + broad) - left
        const down = Math.min(tall, y + high) - top
        return across <= 0 || down <= 0 ? [] : [<Box position="absolute" left={left / COLUMN} top={top / LINE} width={across / COLUMN} height={down / LINE} backgroundColor={color} />]
      })}
      {labels}
      {text}
    </Box>
  )
}

export default Story
