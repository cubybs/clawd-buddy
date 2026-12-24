import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Mode } from '../types'
import type { BuddyProps } from './buddy'
import { startAwards } from './awards'
import { widthOf } from './buddy'
import { specOf } from './holidays'
import { festiveNow, giftNow, lightUp, startParty, streakNow } from './party'
import { petNow, startPets } from './pet-page'
import { openGift, registerSettings, startSettings } from './settings'
import { languageNow } from './speech'
import { BOSS_NAME, registerUltra, startUltra, ultraNow } from './ultra'
import { stageOf } from './ultra-stage'
import type { StageProps } from './ultra-stage'
import { lookOf, refreshUsage, registerUsage, showDays, startUsage, toggleUsage } from './usage-panel'

const mode = atom({ plugin: 'clawd-buddy', key: 'mode' } as const, 'idle')
const crew = atom({ plugin: 'clawd-buddy', key: 'crew' } as const, 0)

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
  registerSettings(on)
  registerUsage(on)
  registerUltra(on)

  on('session.start', async ($, e, next) => {
    await go($, 'hello')
    await startParty($)
    await startSettings($)
    await startPets($)
    await startAwards($)
    await startUltra($)
    await startUsage($)
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      isBusy = true
      await go($, 'think')
      await lightUp($)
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
    } else if (e.data === 'flame') await showDays($)
    else if (e.data === 'feast') await openGift($)
    return next(e)
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    // A terminal has whole cells only, too coarse for these pixels.
    if (e.surface !== 'desktop') return next(e)

    const now = await read($, mode)
    const helpers = await read($, crew)
    const look = await lookOf($)
    const pet = await petNow($)
    const { hello, words } = await languageNow($)
    const burn = await streakNow($)
    const flame = burn ? { ...burn, said: burn.isLit ? words.feast.streak(burn.days) : `${words.feast.streak(burn.days)}\n${words.feast.notYet}` } : null
    const day = await festiveNow($)
    const isGift = (await giftNow($)) !== undefined
    const feast = day ? { id: day.id, isGift, said: isGift ? words.feast.gift : words.feast.names[day.id] } : null
    // On New Year's Eve it is the year to come.
    const call = day?.id === 'newyear' ? `${day.year + (day.isNew ? 0 : 1)}!` : day && specOf(day.id).hello
    const { Box, Client } = $.ui.resolve(e)

    const { phase } = await ultraNow($)
    if (phase !== 'off') {
      const { scale, width, height } = stageOf(e.props.floatRows, e.props.floatColumns)
      const props: StageProps = {
        mode: now, words: words.modes[now], name: BOSS_NAME, attacks: words.boss.attacks, hello: call ?? hello, helpers, pet, scale, isLeaving: phase === 'bye',
        // Both his hands are fists, and a boss does not sit.
        look: { ...look, isSitting: false, flag: '', isUltra: true },
      }
      return (
        <Box mono width={0} height={1}>
          <Box position="absolute" anchor="above" right={0} width={width} height={height}>
            <Client key="boss" module="./ultra-stage.tsx" props={props} width={width} height={height} />
          </Box>
        </Box>
      )
    }
    const width = widthOf({ pet, flame, feast })

    // Width 0 takes no room beside the prompt; the inner Box floats over the chat.
    return (
      <Box mono width={0} height={1}>
        <Box position="absolute" anchor="above" right={0} width={width} height={3}>
          <Client key="buddy" module="./buddy.tsx" props={{ mode: now, words: day?.id === 'april' ? words.feast.april : words.modes[now], hello: call ?? hello, helpers, pet, flame, feast, ...look } satisfies BuddyProps} width={width} height={3} />
        </Box>
      </Box>
    )
  })
}
