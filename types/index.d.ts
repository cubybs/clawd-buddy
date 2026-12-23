export type Mode =
  | 'idle' | 'sleep' | 'think' | 'edit' | 'run' | 'read'
  | 'search' | 'web' | 'browse' | 'test' | 'install' | 'git' | 'plan' | 'tool'
  | 'hello' | 'ponder' | 'juggle' | 'wait' | 'done' | 'error' | 'poke' | 'sweep'

export type Tab = 'overview' | 'days' | 'models' | 'settings'
export type Range = 'all' | '30' | '7'
export type Page = 'mascot' | 'colors' | 'language'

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
      hasBow: boolean
      usage: Shaped<{ isLoading: boolean; data?: UsageData; problem?: string }>
      // `last` is the tab the gear leads back to.
      view: Shaped<{ isOpen: boolean; tab: Tab; range: Range; last: Tab }>
      // `paint` is what the wheel colors, as `colors` names it.
      settings: Shaped<{ page: Page; paint: string }>
      wear: Shaped<Wearing>
      tongue: Shaped<Tongue>
      // By what is painted: `mascot`, `calendar`, a model's id or a piece's, as `hat:top`.
      colors: Shaped<Record<string, string>>
    }
  }
}
