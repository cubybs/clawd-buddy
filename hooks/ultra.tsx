import { atom, read, update } from 'claude-code'
import type { EngineInterface, On } from 'claude-code'

import type { Tune, Ultra, UsageData } from '../types'
import { awardsNow } from './awards'
import { LEAVE_LONG } from './boss'
import { pictureOf } from './figure'
import { PLAN, THEME, kindOf, nameOf, pathOf, play, setGain, silence } from './music'
import type { Song } from './music'
import { FILL, GAP, PICKED } from './parts'
import type { Room, Table } from './parts'
import { standing } from './ranks'
import type { Loud } from './slider'
import { languageNow } from './speech'
import { figures, short, whole } from './usage'
import type { Rect } from './wardrobe'

// The boss: when he is one, what is played then and how loud, and his page.

const QUIET: Ultra = { phase: 'off', volume: 0.3, song: '', tune: 'plan', strikes: 0 }
const ultra = atom({ plugin: 'clawd-buddy', key: 'ultra' } as const, QUIET, { shape: 'ultra-3' })

export const BOSS_NAME = 'CLAUDE ULTRA'
// Whose it is stands beside it wherever it is offered.
const PLAN_NAME = "Claude's Plan"
const PLAN_BY = 'JeffGwoah'
const PLAN_LINK = 'https://www.youtube.com/watch?v=gFx-NjTw3sM'
const LEAVE_MS = (LEAVE_LONG + 1) * 90

// What it was before it was muted.
let before = QUIET.volume

export async function ultraNow($: EngineInterface): Promise<Ultra> {
  return read($, ultra)
}

export async function startUltra($: EngineInterface): Promise<void> {
  // Before there were three to pick from, there was `isOwn`.
  const { volume, song, tune, isOwn } = ((await $.store.get('sound')) ?? {}) as Partial<Ultra> & { isOwn?: boolean }
  // Never a boss from the start: nobody expects music when a session opens.
  await update($, ultra, () => ({ ...QUIET, volume: volume ?? QUIET.volume, song: song ?? '', tune: tune ?? (isOwn ? 'own' as const : QUIET.tune) }))
}

async function attack($: EngineInterface): Promise<void> {
  await update($, ultra, was => ({ ...was, strikes: was.strikes + 1 }))
}

async function change($: EngineInterface, to: Partial<Omit<Ultra, 'phase'>>): Promise<void> {
  await update($, ultra, was => ({ ...was, ...to }))
}

async function keep($: EngineInterface): Promise<void> {
  const { volume, song, tune } = await read($, ultra)
  await $.store.set('sound', { volume, song, tune })
}

async function sing($: EngineInterface): Promise<void> {
  const { song, tune, volume } = await read($, ultra)
  const what: Song = tune === 'own' ? { path: song, level: 1 } : tune === 'plan' ? PLAN : THEME
  try {
    await play($, what, volume)
  } catch {
    if ((await read($, ultra)).phase !== 'on') return
    $.ui.toast((await languageNow($)).words.boss.noSound)
    // The theme is what every player takes.
    if (tune === 'theme') return
    await change($, { tune: 'theme' })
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

async function pick($: EngineInterface, to: { song?: string; tune: Tune }): Promise<void> {
  await change($, to)
  await keep($)
  if ((await read($, ultra)).phase === 'on') void sing($)
}

async function addSong($: EngineInterface, text: string): Promise<void> {
  const path = pathOf(text)
  // Nothing at all takes it out again.
  if (path === '') return pick($, { song: '', tune: 'plan' })
  const found = kindOf(path) === undefined ? undefined : await $.fs.stat(path, { resolve: true }).catch(() => undefined)
  if (found?.kind !== 'file') $.ui.toast((await languageNow($)).words.boss.badFile)
  else await pick($, { song: found.realPath ?? path, tune: 'own' })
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

export async function drawUltra($: EngineInterface, table: Table, data: UsageData | undefined, { lines, isTight }: Room, hasBoss: boolean) {
  const { Box, Text, Button, Input, Link } = table
  const { words } = await languageNow($)
  const { boss } = words
  const { volume, song, tune } = await read($, ultra)
  const sum = data && figures(data, 'all')
  const stats = [
    [boss.level, String(standing((await awardsNow($)).tokens).at + 1)],
    [boss.health, sum ? whole(sum.messages, words) : '–'],
    [boss.power, sum ? short(sum.tokens, words) : '–'],
    [boss.stamina, sum ? whole(sum.activeDays, words) : '–'],
  ] as const

  const choice = (id: Tune, name: string, note: string, onPress = () => pick($, { tune: id }), isPicked = tune === id) => (
    <Box flexGrow={1} width="30%" minWidth={0} flexDirection="column">
      <Button key={`song-${id}`} plain label={`${name}: ${note}`} onPress={onPress}>
        <Box height={2.6} padding={0} paddingX={1} gap={1} alignItems="center" borderStyle="round" borderColor={isPicked ? 'text' : '#00000000'} backgroundColor={isPicked ? PICKED : FILL}>
          {isTight ? null : <Box flexShrink={0}><Text size="heading" color={isPicked ? 'text' : 'inactive'}>♪</Text></Box>}
          <Box flexDirection="column" minWidth={0}>
            <Text color="text" weight="semibold" wrap="truncate-end">{name}</Text>
            <Text size="footnote" color="inactive" wrap="truncate-end">{note}</Text>
          </Box>
        </Box>
      </Button>
    </Box>
  )

  return (
    <Box flexDirection="column" justifyContent="space-between" height={Math.min(lines, 11.5)}>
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
        {hasBoss ? (
          <Box flexShrink={0}>
            <Button key="attack" plain label={boss.attack} onPress={() => attack($)}>
              <Box height={1.7} paddingX="md" alignItems="center" backgroundColor="#E8622C"><Text color="#141413" weight="semibold">{boss.attack}</Text></Box>
            </Button>
          </Box>
        ) : null}
      </Box>
      <Box gap={GAP}>
        {choice('plan', PLAN_NAME, PLAN_BY)}
        {choice('theme', boss.theme, boss.builtIn)}
        {choice('own', song === '' ? boss.yours : nameOf(song), song === '' ? 'mp3, m4a, wav' : boss.yours, async () => {
          if (song === '') $.ui.toast(boss.askFile)
          else await pick($, { tune: 'own' })
        })}
      </Box>
      <Box gap={1} alignItems="center">
        <Box flexGrow={1} minWidth={0}><Input key="song" placeholder={song === '' ? boss.askFile : song} submitLabel={words.set} onSubmit={(text: string) => addSong($, text)} /></Box>
        <Box flexShrink={0}><Link href={PLAN_LINK} label={`${PLAN_BY} ↗`} /></Box>
      </Box>
    </Box>
  )
}
