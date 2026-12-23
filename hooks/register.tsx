import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Mode } from '../types'
import { sprite } from './sprite'

const mode = atom({ plugin: 'clawd-buddy', key: 'mode' } as const, 'idle')

const WORDS: Record<Mode, string> = {
  idle: 'Ready when you are',
  sleep: 'Napping',
  think: 'Thinking',
  edit: 'Editing files',
  run: 'Running a command',
  read: 'Looking things up',
  juggle: 'Working with subagents',
  wait: 'Needs your answer',
  done: 'Done!',
  error: 'Something failed',
  poke: 'Hey!',
  sweep: 'Tidying up the context',
}

const modeOf = (tool: string): Mode => {
  if (/^(Bash|PowerShell|Monitor)$/.test(tool)) return 'run'
  if (/^(Edit|Write|NotebookEdit)$/.test(tool)) return 'edit'
  if (/^(Agent|Task|Workflow)$/.test(tool)) return 'juggle'
  if (/^(Read|Grep|Glob|WebSearch|WebFetch|ToolSearch)$/.test(tool)) return 'read'
  return 'run'
}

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
  // Still busy once the turn is over: background agents are at work.
  if (next === 'done') then(4_000, () => (isBusy ? 'juggle' : 'idle'))
  if (next === 'error') then(2_500, () => (isBusy ? 'think' : 'idle'))
  if (next === 'poke') then(900, () => (before === 'sleep' ? 'idle' : before))
  await update($, mode, () => next)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await go($, 'idle')
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      isBusy = true
      await go($, 'think')
    }
    return next(e)
  })

  on('tool.check', async ($, e, next) => {
    // No tool_use_id: a permission query, nothing is about to run.
    if (e.agentId === undefined && e.tool_use_id !== undefined) await go($, modeOf(e.tool))
    return next(e)
  })

  on('classic.PostToolUse', async ($, e, next) => {
    if (e.agent_id === undefined) await go($, 'think')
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
    }
    return next(e)
  })

  on('session.state', async ($, e, next) => {
    isBusy = e.status !== 'idle'
    if (e.status === 'waiting' && current !== 'wait') {
      if (current !== 'poke') before = current
      await go($, 'wait')
    } else if (e.status === 'busy' && current === 'wait') {
      await go($, before)
    } else if (e.status === 'idle' && !/^(idle|sleep|done|error|poke)$/.test(current)) {
      await go($, 'idle')
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    // The terminal draws no Svg.
    if (e.props.hasSurvey || e.surface === 'terminal') return next(e)

    const now = await read($, mode)
    const { Box, Button, Svg, Text } = $.ui.resolve(e)

    return (
      <Box gap="sm" alignItems="center">
        <Button
          key="poke"
          plain
          label="Poke Clawd"
          onPress={() => {
            if (current !== 'poke') before = current
            return go($, 'poke')
          }}
        >
          <Svg source={sprite(now)} alt={`Clawd: ${WORDS[now]}`} width={105} height={55} />
        </Button>
        <Text dimColor>{WORDS[now]}</Text>
      </Box>
    )
  })
}
