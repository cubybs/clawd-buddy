import type { Awards, Game, UsageData } from '../types'

// What a person has earned, worked out from the counter's sums by day.

export type Rank = 'rookie' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'emerald' | 'diamond' | 'master' | 'grandmaster' | 'legend'
export type Trophy =
  | 'first' | 'week' | 'month' | 'regular' | 'hundred' | 'billion' | 'ten' | 'bigday' | 'talk' | 'talker'
  | 'owl' | 'bird' | 'weekend' | 'models' | 'style' | 'friend' | 'jump' | 'leap' | 'duel' | 'master'

// By all tokens ever counted, cache and subagents too.
export const RANKS: readonly (readonly [Rank, number])[] = [
  ['rookie', 0], ['bronze', 10e6], ['silver', 100e6], ['gold', 500e6], ['platinum', 2e9],
  ['emerald', 5e9], ['diamond', 10e9], ['master', 25e9], ['grandmaster', 50e9], ['legend', 100e9],
]

export type Standing = { rank: Rank; at: number; next: readonly [Rank, number] | undefined; share: number }
export const standing = (tokens: number): Standing => {
  const at = RANKS.findLastIndex(([, from]) => tokens >= from)
  const [rank, from] = RANKS[at] ?? ['rookie', 0]
  const next = RANKS[at + 1]
  return { rank, at, next, share: next ? (tokens - from) / (next[1] - from) : 1 }
}

export type Facts = {
  tokens: number
  bestDay: number
  messages: number
  activeDays: number
  weekendDays: number
  streak: number
  night: number
  early: number
  models: number
}

const DAY = 86_400_000
const total = (list: readonly number[]) => list.reduce((sum, n) => sum + n, 0)

export const factsOf = (data: UsageData): Facts => {
  const facts: Facts = { tokens: 0, bestDay: 0, messages: 0, activeDays: 0, weekendDays: 0, streak: 0, night: 0, early: 0, models: 0 }
  const models = new Set<string>()
  let before = 0
  let run = 0
  for (const day of Object.keys(data.days).sort()) {
    const sums = data.days[day]
    if (sums === undefined) continue
    const tokens = total(Object.values(sums.tokens).flat())
    facts.tokens += tokens
    facts.bestDay = Math.max(facts.bestDay, tokens)
    for (const [model, parts] of Object.entries(sums.tokens)) if (total(parts) > 0) models.add(model)
    if (sums.messages === 0) continue
    const time = Date.parse(`${day}T00:00:00Z`)
    run = time - before === DAY ? run + 1 : 1
    before = time
    facts.streak = Math.max(facts.streak, run)
    facts.messages += sums.messages
    facts.activeDays++
    if ([0, 6].includes(new Date(time).getUTCDay())) facts.weekendDays++
    facts.night += total(sums.hours.slice(0, 5))
    facts.early += total(sums.hours.slice(5, 8))
  }
  facts.models = models.size
  return facts
}

// What the last trophy takes in each game.
export const RECORDS: Record<Game, number> = { run: 500, duel: 10 }

export type Known = { facts: Facts | undefined; worn: number; hasPet: boolean; scores: Record<Game, number> }
export type TrophySpec = { id: Trophy; goal: number; isTokens?: true; of: (known: Known) => number; game?: Game }
const counted = (id: Trophy, fact: keyof Facts, goal: number, isTokens?: true): TrophySpec => ({ id, goal, isTokens, of: ({ facts }) => facts?.[fact] ?? 0 })
const played = (id: Trophy, game: Game, goal: number): TrophySpec => ({ id, goal, of: ({ scores }) => scores[game], game })

export const TROPHIES: readonly TrophySpec[] = [
  counted('first', 'activeDays', 1), counted('week', 'streak', 7), counted('month', 'streak', 30), counted('regular', 'activeDays', 50), counted('hundred', 'activeDays', 100),
  counted('billion', 'tokens', 1e9, true), counted('ten', 'tokens', 10e9, true), counted('bigday', 'bestDay', 1e9, true), counted('talk', 'messages', 10_000), counted('talker', 'messages', 100_000),
  counted('owl', 'night', 100), counted('bird', 'early', 100), counted('weekend', 'weekendDays', 10), counted('models', 'models', 5),
  { id: 'style', goal: 3, of: ({ worn }) => worn },
  { id: 'friend', goal: 1, of: ({ hasPet }) => (hasPet ? 1 : 0) },
  played('jump', 'run', 100), played('leap', 'run', 300), played('duel', 'duel', 1),
  { id: 'master', goal: 2, of: ({ scores }) => (Object.keys(RECORDS) as Game[]).filter(game => scores[game] >= RECORDS[game]).length },
]
export const countOf = (earned: Awards['earned']): number => TROPHIES.filter(({ id }) => earned[id] !== undefined).length

// What was earned stays, whatever becomes of the logs: the best is kept.
export const earn = (was: Awards, known: Omit<Known, 'scores'>, day: string): { awards: Awards; fresh: Trophy[]; isPromoted: boolean } => {
  const tokens = Math.max(was.tokens, known.facts?.tokens ?? 0)
  const facts = known.facts && { ...known.facts, tokens }
  const fresh = TROPHIES.filter(({ id, goal, of }) => was.earned[id] === undefined && of({ ...known, facts, scores: was.scores }) >= goal).map(({ id }) => id)
  return {
    awards: { ...was, tokens, earned: { ...was.earned, ...Object.fromEntries(fresh.map(id => [id, day])) } },
    fresh,
    isPromoted: standing(tokens).at > standing(was.tokens).at,
  }
}
