import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { UsageData } from '../types'
import { checkAwards } from './awards'
import { checkStreak } from './party'

// Has the logs counted: as the app joins, after a turn, and when asked to.

const usage = atom({ plugin: 'clawd-buddy', key: 'usage' } as const, { isLoading: false }, { shape: 'usage-1' })
const FRESH_MS = 60_000

let isCounting = false
let countedAt = 0
let isShown = false

export async function refresh($: EngineInterface): Promise<void> {
  if (isCounting) return
  isCounting = true
  await update($, usage, now => ({ ...now, isLoading: true }))
  try {
    const ran = await $.process.run(['node', `${$.plugin.root}/scripts/usage.mjs`], { timeoutMs: 120_000 })
    if (ran.exitCode !== 0) throw new Error('failed')
    const data = JSON.parse(ran.stdout) as UsageData
    countedAt = await $.clock.now()
    await update($, usage, () => ({ isLoading: false, data, at: countedAt }))
  } catch {
    // Older figures stay on show, with the line that they are not current.
    await update($, usage, now => ({ ...now, isLoading: false, problem: 'failed' }))
  } finally {
    isCounting = false
  }
  await checkStreak($)
  await checkAwards($)
}

// Once the desktop app is there, which joins after the session has started.
export async function show($: EngineInterface): Promise<void> {
  if (isShown) return
  isShown = true
  void refresh($)
}

export async function startCounter($: EngineInterface): Promise<void> {
  // Already there when the plugin is loaded into a running session.
  if ((await $.session.surfaces()).includes('desktop')) await show($)
}

export async function refreshUsage($: EngineInterface): Promise<void> {
  if (isShown && (await $.clock.now()) - countedAt >= FRESH_MS) await refresh($)
}

export async function countNow($: EngineInterface) {
  return read($, usage)
}
