import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Chart, Closet, Game, Place, Range } from '../types'

// What of his room is on show: folded or open, and which thing in it is opened.

const view = atom(
  { plugin: 'clawd-buddy', key: 'view' } as const,
  { isOpen: false, at: '', from: '', range: 'all', chart: 'overview', closet: 'looks', game: 'run', hasNames: true },
  { shape: 'view-7' },
)

export async function viewNow($: EngineInterface) {
  return read($, view)
}

export async function startView($: EngineInterface): Promise<void> {
  const isOpen = (await $.store.get('isUsageOpen')) === true
  const hasNames = (await $.store.get('hasNames')) !== false
  await update($, view, was => ({ ...was, isOpen, hasNames }))
}

export async function toggleRoom($: EngineInterface): Promise<boolean> {
  const isOpen = !(await read($, view)).isOpen
  await update($, view, was => ({ ...was, isOpen }))
  await $.store.set('isUsageOpen', isOpen)
  return isOpen
}

// Empty is back to the middle of the room.
export async function goTo($: EngineInterface, at: Place | ''): Promise<void> {
  await update($, view, was => (was.at === at ? was : { ...was, at, from: was.at }))
}

export async function turnTo($: EngineInterface, to: { chart?: Chart; closet?: Closet; range?: Range; game?: Game }): Promise<void> {
  await update($, view, was => ({ ...was, ...to }))
}

export async function toggleNames($: EngineInterface): Promise<void> {
  const hasNames = !(await read($, view)).hasNames
  await update($, view, was => ({ ...was, hasNames }))
  await $.store.set('hasNames', hasNames)
}
