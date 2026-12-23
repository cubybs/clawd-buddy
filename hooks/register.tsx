import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Mode } from '../types'
import { lookOf, refreshUsage, registerUsage, startUsage, toggleUsage } from './usage-panel'

const mode = atom({ plugin: 'clawd-buddy', key: 'mode' } as const, 'idle')
const crew = atom({ plugin: 'clawd-buddy', key: 'crew' } as const, 0)
const bow = atom({ plugin: 'clawd-buddy', key: 'hasBow' } as const, false)

const WORDS: Record<Mode, string> = {
  idle: 'Ready',
  sleep: 'Napping',
  think: 'Thinking',
  edit: 'Editing',
  run: 'Running',
  read: 'Reading',
  search: 'Searching',
  web: 'On the web',
  browse: 'Browsing',
  test: 'Testing',
  install: 'Installing',
  git: 'Using git',
  plan: 'Planning',
  tool: 'Using a tool',
  hello: 'Hello!',
  ponder: 'Thinking hard',
  juggle: 'Subagents',
  wait: 'Your turn',
  done: 'Done!',
  error: 'Oops',
  poke: 'Hey!',
  sweep: 'Tidying up',
}

const modeOfCommand = (command: string): Mode => {
  if (/\b(npm|pnpm|yarn|bun|pip3?|uv|cargo|winget|brew|apt|apt-get|plugin)\s+(i|install|add)\b/.test(command)) return 'install'
  if (/\b(test|tests|pytest|jest|vitest|tsc|eslint|lint)\b/.test(command)) return 'test'
  if (/\b(git|gh)\s/.test(command)) return 'git'
  return 'run'
}

const modeOf = (tool: string, input: unknown): Mode => {
  if (/^(Bash|PowerShell|Monitor)$/.test(tool)) {
    const command = (input as { command?: unknown } | null)?.command
    return typeof command === 'string' ? modeOfCommand(command) : 'run'
  }
  if (/^(Edit|Write|NotebookEdit)$/.test(tool)) return 'edit'
  if (/^(Agent|Task|Workflow)$/.test(tool)) return 'juggle'
  if (/^(Read|Skill)$/.test(tool)) return 'read'
  if (/^(Grep|Glob|ToolSearch)$/.test(tool)) return 'search'
  if (/^(WebSearch|WebFetch)$/.test(tool)) return 'web'
  if (/^(TodoWrite|Task(Create|Update)|EnterPlanMode|ExitPlanMode)$|update_plan$/.test(tool)) return 'plan'
  if (/^mcp__.*(browser|chrome)/i.test(tool)) return 'browse'
  return 'tool'
}

const agents = new Set<string>()
let current: Mode = 'idle'
let before: Mode = 'idle'
let isBusy = false
let turn = 0

async function go($: EngineInterface, next: Mode): Promise<void> {
  current = next
  const mine = ++turn
  const then = (ms: number, to: () => Mode) =>
    $.clock.after(ms, () => {
      if (mine === turn) void go($, to())
    })

  if (next === 'idle') then(60_000, () => 'sleep')
  if (next === 'hello') then(2_500, () => 'idle')
  if (next === 'think') then(12_000, () => 'ponder')
  // Still busy once the turn is over: background agents are at work.
  if (next === 'done') then(4_000, () => (isBusy ? 'juggle' : 'idle'))
  if (next === 'error') then(2_500, () => (isBusy ? 'think' : 'idle'))
  if (next === 'poke') then(900, () => (before === 'sleep' ? 'idle' : before))
  await update($, mode, () => next)
}

export const register: Register = on => {
  registerUsage(on)

  on('session.start', async ($, e, next) => {
    await go($, 'hello')
    const stored = await $.store.get('hasBow')
    await update($, bow, () => stored === true)
    await $.command.register({ name: 'bow', description: "Put the mascot's bow on or take it off" })
    await startUsage($)
    return next(e)
  })

  on('command.run', { command: 'bow' }, async $ => {
    const hasBow = !(await read($, bow))
    await update($, bow, () => hasBow)
    await $.store.set('hasBow', hasBow)
    return { text: hasBow ? 'Bow on.' : 'Bow off.' }
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      isBusy = true
      await go($, 'think')
    } else {
      agents.add(e.agentId)
      await update($, crew, () => agents.size)
    }
    return next(e)
  })

  on('tool.check', async ($, e, next) => {
    // No tool_use_id: a permission query, nothing is about to run.
    if (e.agentId === undefined && e.tool_use_id !== undefined) await go($, modeOf(e.tool, e.input))
    return next(e)
  })

  on('classic.PostToolUse', async ($, e, next) => {
    // A quick tool's icon stays a second, or nobody would see it.
    const shown = turn
    if (e.agent_id === undefined) {
      $.clock.after(1_000, () => {
        if (shown === turn) void go($, 'think')
      })
    }
    return next(e)
  })

  on('classic.PostToolUseFailure', async ($, e, next) => {
    if (e.agent_id === undefined) await go($, 'error')
    return next(e)
  })

  on('classic.PreCompact', async ($, e, next) => {
    await go($, 'sweep')
    return next(e)
  })

  on('classic.PostCompact', async ($, e, next) => {
    await go($, isBusy ? 'think' : 'idle')
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      await go($, e.reason === 'answer' ? 'done' : e.reason === 'aborted' ? 'idle' : 'error')
      void refreshUsage($)
    } else {
      agents.delete(e.agentId)
      await update($, crew, () => agents.size)
    }
    return next(e)
  })

  on('session.state', async ($, e, next) => {
    isBusy = e.status !== 'idle'
    // Nothing runs any more: forget a helper whose end was never heard.
    if (!isBusy && agents.size > 0) {
      agents.clear()
      await update($, crew, () => 0)
    }
    if (e.status === 'waiting' && current !== 'wait') {
      if (current !== 'poke') before = current
      await go($, 'wait')
    } else if (e.status === 'busy' && current === 'wait') {
      await go($, before)
    } else if (e.status === 'idle' && !/^(idle|sleep|hello|done|error|poke)$/.test(current)) {
      await go($, 'idle')
    }
    return next(e)
  })

  on('ui.message', async ($, e, next) => {
    if (e.data === 'poke') {
      if (current !== 'poke') before = current
      await go($, 'poke')
      await toggleUsage($)
    }
    return next(e)
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    // A terminal has whole cells only, too coarse for these pixels.
    if (e.surface !== 'desktop') return next(e)

    const now = await read($, mode)
    const helpers = await read($, crew)
    const hasBow = await read($, bow)
    const look = await lookOf($)
    const { Box, Client } = $.ui.resolve(e)

    // Width 0 takes no room beside the prompt; the inner Box floats over the chat.
    return (
      <Box mono width={0} height={1}>
        <Box position="absolute" anchor="above" right={0} width={14} height={3}>
          <Client key="buddy" module="./buddy.tsx" props={{ mode: now, words: WORDS[now], helpers, hasBow, ...look }} width={14} height={3} />
        </Box>
      </Box>
    )
  })
}
