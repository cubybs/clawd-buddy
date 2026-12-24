import { atom, read } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import { languageOf } from './words'
import type { Language } from './words'

const tongue = atom({ plugin: 'clawd-buddy', key: 'tongue' } as const, { language: 'en', flag: '' }, { shape: 'tongue-1' })

export async function languageNow($: EngineInterface): Promise<Language> {
  return languageOf((await read($, tongue)).language)
}
