import { atom, read } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { BuddyProps } from './buddy'
import { specOf } from './holidays'
import { festiveNow, giftNow, hourNow, partNow, streakNow } from './party'
import { petNow } from './pet-page'
import { isStruck } from './pose'
import { dressNow } from './settings'
import { languageNow } from './speech'
import { viewNow } from './view'

// All there is to know to draw him, beside the prompt or in his room.

const mode = atom({ plugin: 'clawd-buddy', key: 'mode' } as const, 'idle')
const crew = atom({ plugin: 'clawd-buddy', key: 'crew' } as const, 0)
const busy = atom({ plugin: 'clawd-buddy', key: 'busy' } as const, false)

// Whether he is at work: a click on him, or what he holds up for a moment, does not
// take him away from it.
export async function isAtWork($: EngineInterface): Promise<boolean> {
  return (await read($, busy)) && !/^(hello|done|cheer|sleep)$/.test(await read($, mode))
}

// His pet sleeps at night, and at noon it has a nap if nobody is busy.
export async function isDozingNow($: EngineInterface): Promise<boolean> {
  const hour = await hourNow($)
  return (await partNow($)) === 'night' || ((hour === 12 || hour === 13) && (await read($, mode)) === 'idle')
}

export async function himNow($: EngineInterface): Promise<Omit<BuddyProps, 'isSitting'>> {
  const now = await read($, mode)
  const { hello, words } = await languageNow($)
  const burn = await streakNow($)
  const day = await festiveNow($)
  const isGift = (await giftNow($)) !== undefined
  // On New Year's Eve it is the year to come.
  const festive = day?.id === 'newyear' ? `${day.year + (day.isNew ? 0 : 1)}!` : day && specOf(day.id).hello
  // At the languages he shows how the one picked says it, whatever day it is.
  const { isOpen, at } = await viewNow($)
  const isPlain = (isOpen && at === 'language') || isStruck('hello')
  return {
    mode: now,
    words: day?.id === 'april' ? words.feast.april : words.modes[now],
    hello: isPlain ? hello : festive ?? hello,
    helpers: await read($, crew),
    pet: await petNow($),
    flame: burn ? { ...burn, said: burn.isLit ? words.feast.streak(burn.days) : `${words.feast.streak(burn.days)}\n${words.feast.notYet}` } : null,
    feast: day ? { id: day.id, isGift, said: isGift ? words.feast.gift : words.feast.names[day.id] } : null,
    ...(await dressNow($)),
  }
}
