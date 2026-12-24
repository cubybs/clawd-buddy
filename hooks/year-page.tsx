import type { EngineInterface } from 'claude-code'

import type { UsageData } from '../types'
import { awardsNow } from './awards'
import type { Look } from './figure'
import type { Table } from './parts'
import { standing } from './ranks'
import { languageNow } from './speech'
import type { Card, StoryProps } from './story'
import { dayName, percent, short, whole } from './usage'
import { NOVEL, yearOf, yearOn } from './year'

// The year as a show: what each of its cards says.

const MODELS = 5
const partOf = (hour: number) => (hour < 5 ? 0 : hour < 11 ? 1 : hour < 17 ? 2 : 3)

// What stands before the first space can be said large.
const large = (text: string, unit = ''): Pick<Card, 'big' | 'unit'> => {
  const [big = '', ...rest] = text.split(/[\s\u00A0]+/)
  return { big, unit: [...rest, unit].filter(Boolean).join(' ') }
}

export async function showOf($: EngineInterface, table: Table, data: UsageData, look: Look, lines: number) {
  const { Text, Client } = table
  const { words } = await languageNow($)
  const say = words.feast.year
  const year = yearOf(data, yearOn(data))
  if (year === undefined) return <Text color="inactive">{words.noUsage}</Text>

  const day = (on: string) => dayName(on, words)
  const novels = Math.round(year.tokens / NOVEL)
  const times = year.best.times >= 10 ? whole(year.best.times, words) : year.best.times.toFixed(1).replace(/\.0$/, '').replace('.', words.decimal)
  const most = Math.max(...year.months.map(({ tokens }) => tokens))
  const busiest = Math.max(1, ...year.hours)
  const longest = String(year.streak.days)
  const part = partOf(year.peakHour)
  const [name, why] = say.types[year.type]

  const cards: Card[] = [
    { kind: 'intro', title: say.intro, big: String(year.year), note: say.go },
    { kind: 'tokens', title: say.tokens, ...large(short(year.tokens, words), say.ofTokens), note: novels > 1 ? say.novels(whole(novels, words)) : '' },
    {
      kind: 'days', title: say.days, big: String(year.activeDays), unit: say.ofDays, note: say.talks(whole(year.messages, words), whole(year.sessions, words)),
      bars: year.months.map(({ month, tokens }) => ({ share: tokens / most, label: (words.months[month] ?? '').replace('.', '') })), at: year.months.findIndex(({ tokens }) => tokens === most),
    },
    { kind: 'best', title: say.best, ...large(short(year.best.tokens, words), say.ofTokens), note: say.times(day(year.best.day), times) },
    ...(year.streak.days > 1 ? [{ kind: 'streak', title: say.streak, big: longest, unit: say.inARow, note: say.between(day(year.streak.from), day(year.streak.to)), days: year.streak.days } as const] : []),
    { kind: 'hour', title: say.hour, ...large(words.hour(year.peakHour)), note: say.parts[part], part, bars: year.hours.map((n, hour) => ({ share: n / busiest, label: hour % 6 === 0 ? String(hour) : '' })), at: year.peakHour },
    { kind: 'models', title: say.models, note: '', rows: year.models.slice(0, MODELS).map(model => ({ name: model.name, said: percent(model.percent, words), share: model.percent / (year.models[0]?.percent ?? 100) })) },
    { kind: 'type', title: say.type, name, note: why, type: year.type },
    {
      kind: 'sum', title: `${say.sum} · ${year.year}`, note: say.again,
      tiles: [
        [words.tokens, short(year.tokens, words)], [words.messages, whole(year.messages, words)], [words.activeDays, whole(year.activeDays, words)],
        [say.longest, year.streak.days > 1 ? `${longest} ${say.ofDays}` : words.feast.streak(1)], [words.peakHour, words.hour(year.peakHour)], [words.favoriteModel, year.models[0]?.name ?? '–'],
      ],
    },
  ]
  const props: StoryProps = { cards, look, rank: standing((await awardsNow($)).tokens).rank, rows: lines }
  return <Client key="story" module="./story.tsx" props={props} width="100%" height={lines} />
}
