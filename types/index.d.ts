export type Mode =
  | 'idle' | 'sleep' | 'think' | 'edit' | 'run' | 'read'
  | 'search' | 'web' | 'browse' | 'test' | 'install' | 'git' | 'plan' | 'tool'
  | 'hello' | 'ponder' | 'juggle' | 'wait' | 'done' | 'error' | 'poke' | 'sweep'
  | 'cheer'

// The things in his room, and what the calendar and the wardrobe hold.
export type Place = 'language' | 'pet' | 'wardrobe' | 'usage' | 'desk' | 'year' | 'trophies' | 'streak' | 'games' | 'ultra'
export type Chart = 'overview' | 'days' | 'models' | 'feasts'
export type Closet = 'looks' | 'mascot' | 'colors'
export type Range = 'all' | '30' | '7'
export type DayPart = 'morning' | 'day' | 'evening' | 'night'

// One of the list Claude works through. `gone` was taken off it again; its place is
// kept, as the others are called by theirs.
export type Step = { text: string; state: 'todo' | 'now' | 'done' | 'gone' }
// The list, when the last question came, and how long all of it took once it is through.
export type Work = { steps: Step[]; began: number; took?: { steps: number; minutes: number } }

// How often his pet was stroked and fed on that day; `n` goes up with each.
export type Care = { day: string; strokes: number; meals: number; n: number }

// Jump, and three in a row.
export type Game = 'run' | 'duel'

// What a person has won: the most tokens ever counted, the day of each trophy of
// hooks/ranks.ts, and the best score in Jump and the rounds won in the other game.
export type Awards = { tokens: number; earned: Record<string, string>; scores: Record<Game, number> }

// His pet by its name in hooks/pets.ts, empty for none, and what each is called.
export type Pet = 'duck' | 'cat' | 'dog' | 'snail' | 'owl' | 'ghost' | 'dragon' | 'unicorn'
export type Owned = { kind: Pet | ''; names: Record<string, string> }

// The days of hooks/holidays.ts, and what a person wants of them: their own
// birthday as `MM-DD`, for which of them they dressed him themselves, as
// `christmas-2026`, and what they have found in the presents.
export type Holiday = 'christmas' | 'newyear' | 'valentine' | 'claude' | 'april' | 'easter' | 'halloween' | 'birthday'
export type Party = { isOn: boolean; hasFlame: boolean; birthday: string; own: string; gifts: string[] }

// The days in a row that the last one with a message belongs to; empty is none.
export type Streak = { from: string; to: string }

// Him as the boss: `bye` is while he shrinks again. How loud his music is, of 1,
// where a person's own song lies, and which one to play.
// `strikes` is how often the button for it was pressed.
export type Tune = 'plan' | 'theme' | 'own'
export type Ultra = { phase: 'off' | 'on' | 'bye'; volume: number; song: string; tune: Tune; strikes: number }

// A language of hooks/words.ts, and the flag of hooks/flags.ts he holds; empty is none.
export type Tongue = { language: string; flag: string }

// What he has on, by the ids of hooks/wardrobe.ts; empty is nothing.
export type Slot = 'hat' | 'outfit' | 'shoes'
export type Wearing = Record<Slot, string> & { extras: string[] }

// What scripts/usage.mjs prints: one entry per local day with any usage.
export type UsageDay = {
  messages: number
  // 24 counts, by local hour.
  hours: number[]
  // By model: input, output, written to cache, read from cache.
  tokens: Record<string, [number, number, number, number]>
  sessions: number[]
}
export type UsageData = { today: string; time: string; days: Record<string, UsageDay> }

declare module 'claude-code' {
  interface PluginState {
    'clawd-buddy': {
      mode: Mode
      crew: number
      // Claude is at it, whatever pose he is in.
      busy: boolean
      hasBow: boolean
      // `at` is when, by the clock, `data` was counted.
      usage: Shaped<{ isLoading: boolean; data?: UsageData; at?: number; problem?: string }>
      // Folded it is a strip with him in it or, if `isSmall`, one line. `at` is the thing
      // opened, empty in the middle of his room, and `from` the one before.
      view: Shaped<{ isOpen: boolean; at: Place | ''; from: Place | ''; range: Range; chart: Chart; closet: Closet; game: Game; hasNames: boolean; isSmall: boolean }>
      work: Shaped<Work>
      // What each of his helpers is doing.
      jobs: Shaped<{ of: Mode[] }>
      care: Shaped<Care>
      awards: Shaped<Awards>
      party: Shaped<Party>
      // The holiday being tried out.
      trial: Holiday | ''
      streak: Shaped<Streak>
      // The day it is, set again at midnight, so that what hangs on it is drawn anew.
      date: string
      // Likewise the part of the day, and the hour.
      part: DayPart
      hour: number
      // The trophy looked at.
      shelf: Shaped<{ picked: string }>
      pet: Shaped<Owned>
      // The app took down what moves, and a still picture stands in for it.
      rest: boolean
      // `paint` is what the wheel colors, as `colors` names it.
      settings: Shaped<{ paint: string }>
      wear: Shaped<Wearing>
      ultra: Shaped<Ultra>
      tongue: Shaped<Tongue>
      // By what is painted: `mascot`, `calendar`, a model's id, a piece's, as `hat:top`,
      // or a pet's, as `pet:cat`.
      colors: Shaped<Record<string, string>>
    }
  }
}
