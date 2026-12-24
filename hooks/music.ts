import type { Child, EngineInterface } from 'claude-code'

// Plays one piece over and over, as loud as asked. On Windows, where the engine
// has no player of its own, Windows' own does it, which takes a new volume while
// it plays; elsewhere `$.audio` does, and starts anew for it.

// Those that come with him: Claude's Plan by JeffGwoah, and our own of
// scripts/theme.mjs, which is the louder one by nature.
export const PLAN = { asset: 'assets/claudes-plan.mp3', level: 1 } as const
export const THEME = { asset: 'assets/ultra.wav', level: 0.55 } as const
export type Song = typeof PLAN | typeof THEME | { path: string; level: 1 }

const KINDS: Record<string, string> = { mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav' }
// A read takes 4 MiB at most; these fit together as base64, being whole threes.
const PIECE = 3 * 1024 * 1024
const MOST = 30 * 1024 * 1024

export const kindOf = (path: string): string | undefined => KINDS[/\.([a-z0-9]+)$/i.exec(path)?.[1]?.toLowerCase() ?? '']
// As it is typed or copied: Windows puts quotes around a path, others write file://.
export const pathOf = (text: string): string => text.trim().replace(/^(["'])(.*)\1$/, '$2').trim()
export const nameOf = (path: string): string => (path.split(/[\\/]/).pop() ?? '').replace(/\.[^.]*$/, '')

// An ear hears twice as loud where there is far more than twice the sound.
const gainOf = (volume: number) => volume * volume

// Ends with its input, and so with the plugin and the session too. No double
// quotes: they would be lost on the way.
const PLAYER = [
  "$ErrorActionPreference = 'Stop'",
  'Add-Type -AssemblyName PresentationCore, WindowsBase',
  '$global:isBad = $false',
  '$player = New-Object System.Windows.Media.MediaPlayer',
  '$player.Volume = [double]::Parse($env:BUDDY_GAIN, [Globalization.CultureInfo]::InvariantCulture)',
  '$player.add_MediaFailed({ $global:isBad = $true })',
  '$player.Open([Uri]$env:BUDDY_SONG)',
  '$player.Play()',
  '$pump = [System.Windows.Threading.Dispatcher]::CurrentDispatcher',
  '$said = New-Object System.IO.StreamReader([Console]::OpenStandardInput())',
  '$line = $said.ReadLineAsync()',
  'while ($true) {',
  "  $pump.Invoke([Action]{}, 'Background')",
  '  if ($global:isBad) { exit 3 }',
  '  if ($line.IsCompleted) {',
  '    if ($null -eq $line.Result) { break }',
  '    $player.Volume = [double]::Parse($line.Result, [Globalization.CultureInfo]::InvariantCulture)',
  '    $line = $said.ReadLineAsync()',
  '  }',
  '  if ($player.NaturalDuration.HasTimeSpan -and $player.Position -ge $player.NaturalDuration.TimeSpan) { $player.Position = [TimeSpan]::Zero; $player.Play() }',
  '  Start-Sleep -Milliseconds 40',
  '}',
  '$player.Close()',
].join('\n')

// Counts what was started: whatever belongs to an earlier one is over.
let turn = 0
let child: Child | undefined
let stop: AbortController | undefined
let level = 1

export async function silence($: EngineInterface): Promise<void> {
  turn++
  stop?.abort()
  stop = undefined
  const token = child
  child = undefined
  // It may have ended by itself in the meantime.
  if (token !== undefined) await $.process.close({ token }).catch(() => undefined)
}

async function readSong($: EngineInterface, path: string, size: number): Promise<string> {
  const parts: string[] = []
  for (let offset = 0; offset < size; offset += PIECE) parts.push((await $.fs.read(path, { as: 'bytes', offset, length: PIECE })).base64)
  return parts.join('')
}

// Resolves once it has been told to stop, and rejects if it cannot be played.
export async function play($: EngineInterface, song: Song, volume: number): Promise<void> {
  await silence($)
  const mine = ++turn
  level = song.level
  const gain = gainOf(volume) * level

  if ((await $.session.info()).platform === 'windows') {
    const file = 'path' in song ? song.path : `${$.plugin.root}/${song.asset}`.replaceAll('/', '\\')
    const { token } = await $.process.open({
      argv: ['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', PLAYER],
      env: { BUDDY_SONG: file, BUDDY_GAIN: gain.toFixed(4) },
    })
    if (mine !== turn) return void (await $.process.close({ token }).catch(() => undefined))
    child = token
    for (;;) {
      const piece = await $.process.read({ token }).catch(() => undefined)
      if (mine !== turn) return
      if (piece === undefined || 'exit' in piece) {
        child = undefined
        throw new Error('the player ended')
      }
    }
  }

  const ending = new AbortController()
  stop = ending
  const how = { shouldLoop: true, gain, signal: ending.signal } as const
  if ('asset' in song) return $.audio.play({ asset: song.asset }, how)
  const { size } = await $.fs.stat(song.path)
  if (size > MOST) throw new Error('too large')
  const base64 = await readSong($, song.path, size)
  if (mine === turn) await $.audio.play({ base64, mime: kindOf(song.path) ?? 'audio/mpeg' }, how)
}

// Whether it was done; if not, it has to be played anew.
export async function setGain($: EngineInterface, volume: number): Promise<boolean> {
  if (child === undefined) return false
  return $.process.send({ token: child, text: `${(gainOf(volume) * level).toFixed(4)}\n` }).then(() => true, () => false)
}
