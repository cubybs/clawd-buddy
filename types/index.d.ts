export type Mode =
  | 'idle' | 'sleep' | 'think' | 'edit' | 'run' | 'read'
  | 'juggle' | 'wait' | 'done' | 'error' | 'poke' | 'sweep'

declare module 'claude-code' {
  interface PluginState {
    'clawd-buddy': { mode: Mode }
  }
}
