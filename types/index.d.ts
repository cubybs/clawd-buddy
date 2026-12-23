export type Mode =
  | 'idle' | 'sleep' | 'think' | 'edit' | 'run' | 'read'
  | 'search' | 'web' | 'browse' | 'test' | 'install' | 'git' | 'plan' | 'tool'
  | 'hello' | 'ponder' | 'juggle' | 'wait' | 'done' | 'error' | 'poke' | 'sweep'

declare module 'claude-code' {
  interface PluginState {
    'clawd-buddy': { mode: Mode; crew: number; hasBow: boolean }
  }
}
