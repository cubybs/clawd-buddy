import { atom, read, update } from 'claude-code'
import type { EngineInterface, On } from 'claude-code'

import type { Table } from './parts'

// What moves here is drawn apart from the app, and has two seconds to answer. A
// busy computer may take longer: then the app takes it away and leaves a line of
// text there. So it rests for a while, a still picture in its place, and comes back.

const rest = atom({ plugin: 'clawd-buddy', key: 'rest' } as const, false)

// Longer each time, if it does not get better.
const RESTS = [3_000, 10_000, 30_000, 60_000]
// After as long without another it starts over with the shortest.
const WELL = 120_000
let count = 0

export async function restNow($: EngineInterface): Promise<boolean> {
  return read($, rest)
}

// Loaded anew, nobody would wake it any more.
export async function startRest($: EngineInterface): Promise<void> {
  count = 0
  await update($, rest, () => false)
}

export function registerRest(on: On): void {
  on('ui.fault', async ($, e, next) => {
    // They share a frame, so all of them fail at once.
    if (!(await read($, rest))) {
      const ms = RESTS[Math.min(count, RESTS.length - 1)] ?? 0
      const mine = ++count
      await update($, rest, () => true)
      $.clock.after(ms, () => { void update($, rest, () => false) })
      $.clock.after(ms + WELL, () => {
        if (mine === count) count = 0
      })
    }
    return next(e)
  })
}

// The table to draw with: at rest there is only room where something moves.
export const stilled = (table: Table, isResting: boolean): Table =>
  isResting ? { ...table, Client: (({ width, height }: { width?: number | string; height?: number | string }) => table.Box({ width, height } as never)) as unknown as Table['Client'] } : table
