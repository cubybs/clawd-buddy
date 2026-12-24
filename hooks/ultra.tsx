import { atom, read, update } from 'claude-code'
import type { EngineInterface, On } from 'claude-code'

import type { Ultra, UsageData } from '../types'
import { awardsNow } from './awards'
import { LEAVE_LONG } from './boss'
import { pictureOf } from './figure'
import { kindOf, nameOf, pathOf, play, setGain, silence } from './music'
import { FILL, GAP, PICKED } from './parts'
import type { Room, Table } from './parts'
import { standing } from './ranks'
import type { Loud } from './slider'
import { languageNow } from './speech'
import { figures, short, whole } from './usage'
import type { Rect } from './wardrobe'

// The boss: when he is one, what is played then and how loud, and his page.

const QUIET: Ultra = { phase: 'off', volume: 0.5, song: '', isOwn: false }
const ultra = atom({ plugin: 'clawd-buddy', key: 'ultra' } as const, QUIET, { shape: 'ultra-1' })

export const BOSS_NAME = 'CLAUDE ULTRA'
// By JeffGwoah, and not ours to pass on: it plays once a person has given us
// their own copy of it.
const SONG = "Claude's Plan"
const FIND = 'https://www.youtube.com/results?search_query=JeffGwoah+%22Claude%27s+Plan%22'
const LEAVE_MS = (LEAVE_LONG + 1) * 90

// What it was before it was muted.
let before = QUIET.volume

export async function ultraNow($: EngineInterface): Promise<Ultra> {
  return read($, ultra)
}

export async function startUltra($: EngineInterface): Promise<void> {
  const stored = (await $.store.get('sound')) as Partial<Ultra> | undefined
  // Never a boss from the start: nobody expects music when a session opens.
  await update($, ultra, () => ({ ...QUIET, ...stored, phase: 'off' as const }))
}

async function change($: EngineInterface, to: Partial<Omit<Ultra, 'phase'>>): Promise<void> {
  await update($, ultra, was => ({ ...was, ...to }))
}

async function keep($: EngineInterface): Promise<void> {
  const { volume, song, isOwn } = await read($, ultra)
  await $.store.set('sound', { volume, song, isOwn })
}

async function sing($: EngineInterface): Promise<void> {
  const { song, isOwn, volume } = await read($, ultra)
  try {
    await play($, isOwn ? song : '', volume)
  } catch {
    if ((await read($, ultra)).phase !== 'on') return
    $.ui.toast((await languageNow($)).words.boss.noSound)
    if (!isOwn) return
    await change($, { isOwn: false })
    await sing($)
  }
}

export async function toggleUltra($: EngineInterface): Promise<boolean> {
  const isOn = (await read($, ultra)).phase !== 'on'
  await update($, ultra, was => ({ ...was, phase: isOn ? 'on' as const : 'bye' as const }))
  if (isOn) void sing($)
  else {
    await silence($)
    $.clock.after(LEAVE_MS, () => void update($, ultra, was => (was.phase === 'bye' ? { ...was, phase: 'off' as const } : was)))
  }
  return isOn
}

async function setVolume($: EngineInterface, volume: number, isDone: boolean): Promise<void> {
  await change($, { volume })
  const isSet = await setGain($, volume)
  if (!isDone) return
  if (volume > 0) before = volume
  await keep($)
  if (!isSet && (await read($, ultra)).phase === 'on') void sing($)
}

async function pick($: EngineInterface, to: { song?: string; isOwn: boolean }): Promise<void> {
  await change($, to)
  await keep($)
  if ((await read($, ultra)).phase === 'on') void sing($)
}

async function addSong($: EngineInterface, text: string): Promise<void> {
  const path = pathOf(text)
  // Nothing at all takes it out again.
  if (path === '') return pick($, { song: '', isOwn: false })
  const found = kindOf(path) === undefined ? undefined : await $.fs.stat(path, { resolve: true }).catch(() => undefined)
  if (found?.kind !== 'file') $.ui.toast((await languageNow($)).words.boss.badFile)
  else await pick($, { song: found.realPath ?? path, isOwn: true })
}

export function registerUltra(on: On): void {
  on('ui.message', { element: 'volume' }, async ($, e, next) => {
    const { volume, isDone } = e.data as Loud
    await setVolume($, volume, isDone)
    return next(e)
  })
}

const GRAY = '#8B887E'
const LIT = '#D97757'
const speaker = (volume: number): Rect[] => [
  [0, 4, 3, 4, GRAY], [3, 3, 1, 6, GRAY], [4, 2, 1, 8, GRAY], [5, 1, 1, 10, GRAY],
  ...(volume === 0
    ? ([[8, 4], [9, 5], [10, 6], [11, 7], [11, 4], [10, 5], [9, 6], [8, 7]] as const).map(([x, y]): Rect => [x, y, 1, 1, '#C9453F'])
    : [[8, 4, 1, 4, LIT] as const, ...(volume > 0.4 ? [[10, 2, 1, 8, LIT] as const] : []), ...(volume > 0.75 ? [[12, 1, 1, 10, LIT] as const] : [])]),
]

// The speaker, which mutes it, and how loud it is; `wide` columns, or all there are.
export async function drawSound($: EngineInterface, { Box, Button, Client, Svg }: Table, wide?: number) {
  const { words: { boss } } = await languageNow($)
  const { volume } = await read($, ultra)
  return (
    <Box gap={0.6} alignItems="center" flexGrow={wide === undefined ? 1 : 0} minWidth={0}>
      <Button key="mute" plain label={boss.mute} onPress={() => setVolume($, volume > 0 ? 0 : before, true)}>
        <Box height={1.5} width={3} alignItems="center" justifyContent="center"><Svg {...pictureOf(speaker(volume), [0, 0, 13, 12], 20)} alt={boss.mute} /></Box>
      </Button>
      <Box width={wide ?? 0} flexGrow={wide === undefined ? 1 : 0} flexShrink={0} height={1.5}>
        <Client key="volume" module="./slider.tsx" props={{ volume }} width="100%" height={1.5} />
      </Box>
    </Box>
  )
}

export async function drawUltra($: EngineInterface, table: Table, data: UsageData | undefined, { isTight }: Room, lines: number) {
  const { Box, Text, Button, Input, Link } = table
  const { words } = await languageNow($)
  const { boss } = words
  const { volume, song, isOwn } = await read($, ultra)
  const sum = data && figures(data, 'all')
  const stats = [
    [boss.level, String(standing((await awardsNow($)).tokens).at + 1)],
    [boss.health, sum ? whole(sum.messages, words) : '–'],
    [boss.power, sum ? short(sum.tokens, words) : '–'],
    [boss.stamina, sum ? whole(sum.activeDays, words) : '–'],
  ] as const

  const tune = (key: string, name: string, note: string, isPicked: boolean, onPress: () => Promise<void>) => (
    <Box flexGrow={1} width="45%" minWidth={0} flexDirection="column">
      <Button key={key} plain label={`${name}: ${note}`} onPress={onPress}>
        <Box height={2.6} padding={0} paddingX={1} gap={1} alignItems="center" borderStyle="round" borderColor={isPicked ? 'text' : '#00000000'} backgroundColor={isPicked ? PICKED : FILL}>
          <Box flexShrink={0}><Text size="heading" color={isPicked ? 'text' : 'inactive'}>♪</Text></Box>
          <Box flexDirection="column" minWidth={0}>
            <Text color="text" weight="semibold" wrap="truncate-end">{name}</Text>
            <Text size="footnote" color="inactive" wrap="truncate-end">{note}</Text>
          </Box>
        </Box>
      </Button>
    </Box>
  )

  return (
    <Box flexDirection="column" justifyContent="space-between" height={Math.min(lines, 10)}>
      <Box gap={GAP}>
        {stats.map(([label, value]) => (
          <Box flexDirection="column" justifyContent="center" flexGrow={1} width="22%" height={2.6} minWidth={0} paddingX={isTight ? 0.6 : 1} backgroundColor={FILL}>
            <Text size="footnote" color="inactive" wrap="truncate-end">{label}</Text>
            <Text size="heading" weight="semibold" color="text" wrap="truncate-end">{value}</Text>
          </Box>
        ))}
      </Box>
      <Box gap={1} alignItems="center">
        {isTight ? null : <Box flexShrink={0}><Text color="text">{boss.volume}</Text></Box>}
        {await drawSound($, table)}
        <Box width={5} flexShrink={0} justifyContent="flex-end"><Text color="inactive" tabular>{words.percent(String(Math.round(volume * 100)))}</Text></Box>
      </Box>
      <Box gap={GAP}>
        {tune('song-theme', boss.theme, boss.builtIn, !isOwn, () => pick($, { isOwn: false }))}
        {tune('song-own', song === '' ? SONG : nameOf(song), song === '' ? boss.addSong : boss.yours, isOwn, async () => {
          if (song === '') $.ui.toast(boss.askFile)
          else await pick($, { isOwn: true })
        })}
      </Box>
      <Box gap={1} alignItems="center">
        <Box flexGrow={1} minWidth={0}><Input key="song" placeholder={song === '' ? boss.askFile : song} submitLabel={words.set} onSubmit={(text: string) => addSong($, text)} /></Box>
        <Box flexShrink={0}><Link href={FIND} label="YouTube ↗" /></Box>
      </Box>
    </Box>
  )
}
