import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Awards, Game } from '../types'
import { strike } from './pose'
import { earn, factsOf, standing, trophyOf } from './ranks'
import type { Known } from './ranks'
import { languageNow } from './speech'

// Keeps what a person has won, across sessions and in all of them at once.

const awards = atom({ plugin: 'clawd-buddy', key: 'awards' } as const, { tokens: 0, earned: {}, scores: { run: 0, rain: 0, duel: 0 } }, { shape: 'awards-1' })
const usage = atom({ plugin: 'clawd-buddy', key: 'usage' } as const, { isLoading: false }, { shape: 'usage-1' })
const wear = atom({ plugin: 'clawd-buddy', key: 'wear' } as const, { hat: '', outfit: '', shoes: '', extras: [] }, { shape: 'wear-1' })
const pet = atom({ plugin: 'clawd-buddy', key: 'pet' } as const, { kind: '', names: {} }, { shape: 'pet-1' })

const CHEER_MS = 4_500

// The best of both: another session may have won something meanwhile.
const join = (one: Awards, other: Partial<Awards> | undefined): Awards => ({
  tokens: Math.max(one.tokens, other?.tokens ?? 0),
  earned: { ...one.earned, ...other?.earned },
  scores: {
    run: Math.max(one.scores.run, other?.scores?.run ?? 0),
    rain: Math.max(one.scores.rain, other?.scores?.rain ?? 0),
    duel: Math.max(one.scores.duel, other?.scores?.duel ?? 0),
  },
})

async function latest($: EngineInterface): Promise<Awards> {
  return join(await read($, awards), (await $.store.get('awards')) as Partial<Awards> | undefined)
}

async function keep($: EngineInterface, now: Awards): Promise<void> {
  await update($, awards, () => now)
  await $.store.set('awards', now)
}

async function today($: EngineInterface): Promise<string> {
  return (await read($, usage)).data?.today ?? new Date(await $.clock.now()).toISOString().slice(0, 10)
}

export async function startAwards($: EngineInterface): Promise<void> {
  const now = await latest($)
  await update($, awards, () => now)
}

export async function awardsNow($: EngineInterface): Promise<Awards> {
  return read($, awards)
}

// What the trophies are measured by.
export async function knownNow($: EngineInterface): Promise<Omit<Known, 'scores'>> {
  const { data } = await read($, usage)
  const on = await read($, wear)
  return {
    facts: data && factsOf(data),
    worn: [on.hat, on.outfit, on.shoes].filter(id => id !== '').length,
    hasPet: (await read($, pet)).kind !== '',
  }
}

export async function checkAwards($: EngineInterface): Promise<void> {
  const was = await latest($)
  const { awards: now, fresh, isPromoted } = earn(was, await knownNow($), await today($))
  if (fresh.length === 0 && now.tokens === was.tokens) return
  await keep($, now)
  if (fresh.length === 0 && !isPromoted) return

  const { play } = (await languageNow($)).words
  const rank = play.ranks[standing(now.tokens).rank]
  // Many at once, as on the first day with it, are one message.
  if (fresh.length > 2) $.ui.toast(play.soFar(Object.keys(now.earned).length, rank))
  else {
    for (const id of fresh) $.ui.toast(play.won(play.awards[id][0]))
    if (isPromoted) $.ui.toast(play.promoted(rank))
  }
  await strike($, 'cheer', CHEER_MS)
}

// A secret click has led to a game.
export async function discover($: EngineInterface, game: Game): Promise<void> {
  const id = trophyOf(game)
  const was = await latest($)
  if (was.earned[id] !== undefined) return
  await keep($, { ...was, earned: { ...was.earned, [id]: await today($) } })
  const { play } = (await languageNow($)).words
  $.ui.toast(`${play.found} · ${play.won(play.awards[id][0])}`)
}

// The best round counts, in the duel every round won.
export async function keepScore($: EngineInterface, game: Game, score: number): Promise<void> {
  const was = await latest($)
  const best = game === 'duel' ? was.scores.duel + score : Math.max(was.scores[game], Math.floor(score))
  if (best === was.scores[game]) return
  await keep($, { ...was, scores: { ...was.scores, [game]: best } })
  await checkAwards($)
}
