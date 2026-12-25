import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Mode } from '../types'

const mode = atom({ plugin: 'clawd-buddy', key: 'mode' } as const, 'idle')
// How long he says hello as a session starts.
const HELLO_MS = 2_600

let poses = 0
let struck: Mode | undefined
let before: Mode = 'idle'

// Whether he was asked for it, and does not do it by himself.
export const isStruck = (pose: Mode): boolean => struck === pose

// For a moment he does something else, then goes on with what he did, unless
// something new has come up meanwhile.
export async function strike($: EngineInterface, pose: Mode, ms: number): Promise<void> {
  const mine = ++poses
  const was = await read($, mode)
  if (was === 'hello' && struck !== 'hello' && pose !== 'hello') {
    $.clock.after(HELLO_MS, () => {
      if (mine === poses) void strike($, pose, ms)
    })
    return
  }
  // Neither of these two lasts: he would be stuck in it.
  if (was !== struck) before = was === 'hello' || was === 'done' ? 'idle' : was
  struck = pose
  await update($, mode, () => pose)
  $.clock.after(ms, () => {
    if (mine !== poses) return
    struck = undefined
    void update($, mode, now => (now === pose ? before : now))
  })
}
