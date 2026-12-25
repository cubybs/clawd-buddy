import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Mode } from '../types'
import type { BuddyProps } from './buddy'
import { startAwards } from './awards'
import { stillBeside, widthOf } from './buddy'
import { refreshUsage, startCounter } from './counter'
import { himNow } from './him'
import { lightUp, startParty } from './party'
import { careFor, startCare, startPets } from './pet-page'
import { registerRest, restNow, startRest, stilled } from './rest'
import { lookFrom, openStreak, registerRoom } from './room-panel'
import { openGift, registerSettings, startSettings } from './settings'
import { languageNow } from './speech'
import { BOSS_NAME, registerUltra, startUltra, ultraNow } from './ultra'
import { stageOf } from './ultra-stage'
import type { StageProps } from './ultra-stage'
import { startView, toggleRoom, viewNow } from './view'
import { beginWork, endWork, followWork, putDown, setJobs } from './work'

const mode = atom({ plugin: 'clawd-buddy', key: 'mode' } as const, 'idle')
const crew = atom({ plugin: 'clawd-buddy', key: 'crew' } as const, 0)
const busy = atom({ plugin: 'clawd-buddy', key: 'busy' } as const, false)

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

// The helpers at work, and what each does.
const agents = new Map<string, Mode>()
let current: Mode = 'idle'
let before: Mode = 'idle'
let isBusy = false
let turn = 0

async function setBusy($: EngineInterface, isNow: boolean): Promise<void> {
  isBusy = isNow
  await update($, busy, () => isNow)
}

async function count($: EngineInterface): Promise<void> {
  await update($, crew, () => agents.size)
  await setJobs($, [...agents.values()])
}

async function go($: EngineInterface, next: Mode): Promise<void> {
  current = next
  const mine = ++turn
  const then = (ms: number, to: () => Mode) =>
    $.clock.after(ms, () => {
      if (mine === turn) void go($, to())
    })

  if (next === 'idle') then(60_000, () => 'sleep')
  if (next === 'hello') then(2_500, () => (isBusy ? 'think' : 'idle'))
  if (next === 'think') then(12_000, () => 'ponder')
  // Still busy once the turn is over: background agents are at work.
  if (next === 'done') then(4_000, () => (isBusy ? 'juggle' : 'idle'))
  if (next === 'error') then(2_500, () => (isBusy ? 'think' : 'idle'))
  if (next === 'poke') then(900, () => (before === 'sleep' ? 'idle' : before))
  await update($, mode, () => next)
}

export const register: Register = on => {
  registerSettings(on)
  registerRoom(on)
  registerUltra(on)
  registerRest(on)

  on('session.start', async ($, e, next) => {
    await startRest($)
    await go($, 'hello')
    await startParty($)
    await startSettings($)
    await startPets($)
    await startAwards($)
    await startCare($)
    await startUltra($)
    await startView($)
    await startCounter($)
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      await setBusy($, true)
      await beginWork($)
      // Only the first question of a day is greeted.
      await go($, (await lightUp($)) ? 'hello' : 'think')
    } else {
      agents.set(e.agentId, 'think')
      await count($)
    }
    return next(e)
  })

  on('tool.check', async ($, e, next) => {
    // No tool_use_id: a permission query, nothing is about to run.
    if (e.agentId === undefined && e.tool_use_id !== undefined) {
      await go($, modeOf(e.tool, e.input))
      await followWork($, e.tool, e.input)
    } else if (e.agentId !== undefined && e.tool_use_id !== undefined && agents.has(e.agentId)) {
      agents.set(e.agentId, modeOf(e.tool, e.input))
      await count($)
    }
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
      if (e.reason === 'answer') await endWork($)
      void refreshUsage($)
    } else {
      agents.delete(e.agentId)
      await count($)
    }
    return next(e)
  })

  on('session.state', async ($, e, next) => {
    await setBusy($, e.status !== 'idle')
    // Nothing runs any more: forget a helper whose end was never heard.
    if (!isBusy && agents.size > 0) {
      agents.clear()
      await count($)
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
    // Beside the prompt a click on him opens his room; in it he only says hey.
    if (e.data === 'poke' || e.data === 'hey') {
      if (current !== 'poke') before = current
      await go($, 'poke')
      if (e.data === 'poke') await toggleRoom($)
    } else if (e.data === 'flame') await openStreak($)
    else if (e.data === 'feast') await openGift($)
    else if (e.data === 'stroke') await careFor($, 'strokes')
    else if (e.data === 'cup') await putDown($)
    return next(e)
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    // A terminal has whole cells only, too coarse for these pixels.
    if (e.surface !== 'desktop') return next(e)
    const isResting = await restNow($)
    const { Box, Client } = stilled($.ui.resolve(e), isResting)
    const { isOpen, isSmall } = await viewNow($)
    const { phase } = await ultraNow($)
    // He is at home then, or in the strip above the prompt.
    if (isOpen || (!isSmall && phase === 'off')) return <Box width={0} height={1} />

    const him = await himNow($)
    if (phase !== 'off') {
      const { words } = await languageNow($)
      const { scale, width, height } = stageOf(e.props.floatRows, e.props.floatColumns)
      const props: StageProps = {
        mode: him.mode, words: words.modes[him.mode], name: BOSS_NAME, attacks: words.boss.attacks, hello: him.hello, helpers: him.helpers, pet: him.pet, scale, isLeaving: phase === 'bye',
        // Both his hands are fists.
        look: { ...lookFrom(him), flag: '', isUltra: true },
      }
      return (
        <Box mono width={0} height={1}>
          <Box position="absolute" anchor="above" right={0} width={width} height={height}>
            <Client key="boss" module="./ultra-stage.tsx" props={props} width={width} height={height} />
          </Box>
        </Box>
      )
    }
    const width = widthOf(him)
    const props: BuddyProps = { ...him, isSitting: false }

    // Width 0 takes no room beside the prompt; the inner Box floats over the chat.
    return (
      <Box mono width={0} height={1}>
        <Box position="absolute" anchor="above" right={0} width={width} height={3}>
          {isResting ? stillBeside(props).map(([x, y, wide, tall, color]) => <Box position="absolute" left={x} top={y} width={wide} height={tall} backgroundColor={color} />) : <Client key="buddy" module="./buddy.tsx" props={props} width={width} height={3} />}
        </Box>
      </Box>
    )
  })
}
