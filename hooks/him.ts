import { atom, read } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { BuddyProps } from './buddy'
import { specOf } from './holidays'
import { festiveNow, giftNow, streakNow } from './party'
import { petNow } from './pet-page'
import { dressNow } from './settings'
import { languageNow } from './speech'

// All there is to know to draw him, beside the prompt or in his room.

const mode = atom({ plugin: 'clawd-buddy', key: 'mode' } as const, 'idle')
const crew = atom({ plugin: 'clawd-buddy', key: 'crew' } as const, 0)

export async function himNow($: EngineInterface): Promise<Omit<BuddyProps, 'isSitting'>> {
  const now = await read($, mode)
  const { hello, words } = await languageNow($)
  const burn = await streakNow($)
  const day = await festiveNow($)
  const isGift = (await giftNow($)) !== undefined
  return {
    mode: now,
    words: day?.id === 'april' ? words.feast.april : words.modes[now],
    // On New Year's Eve it is the year to come.
    hello: (day?.id === 'newyear' ? `${day.year + (day.isNew ? 0 : 1)}!` : day && specOf(day.id).hello) ?? hello,
    helpers: await read($, crew),
    pet: await petNow($),
    flame: burn ? { ...burn, said: burn.isLit ? words.feast.streak(burn.days) : `${words.feast.streak(burn.days)}\n${words.feast.notYet}` } : null,
    feast: day ? { id: day.id, isGift, said: isGift ? words.feast.gift : words.feast.names[day.id] } : null,
    ...(await dressNow($)),
  }
}
