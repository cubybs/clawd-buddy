import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Step } from '../types'
import { FILL, GAP } from './parts'
import type { Room, Table } from './parts'
import { languageNow } from './speech'

// At his desk: what Claude is doing, and how far it has come with its list. The
// list is read off the calls that keep it, as they are made.

const work = atom({ plugin: 'clawd-buddy', key: 'work' } as const, { steps: [] }, { shape: 'work-1' })
const mode = atom({ plugin: 'clawd-buddy', key: 'mode' } as const, 'idle')
const crew = atom({ plugin: 'clawd-buddy', key: 'crew' } as const, 0)

const DONE = '#4FA85E'
const NOW = '#D97757'

const STATES: Record<string, Step['state']> = { pending: 'todo', in_progress: 'now', completed: 'done', deleted: 'gone' }
const fieldOf = (from: unknown, key: string): unknown => (typeof from === 'object' && from !== null ? (from as Record<string, unknown>)[key] : undefined)
const textOf = (from: unknown, ...keys: string[]): string => keys.map(key => fieldOf(from, key)).find((one): one is string => typeof one === 'string' && one.trim() !== '')?.trim() ?? ''
const listOf = (items: unknown): Step[] =>
  (Array.isArray(items) ? items : []).flatMap((one): Step[] => {
    const text = textOf(one, 'content', 'subject', 'step')
    return text === '' ? [] : [{ text, state: STATES[textOf(one, 'status')] ?? 'todo' }]
  })
const startNext = (steps: readonly Step[]): Step[] => {
  const at = steps.findIndex(({ state }) => state === 'todo')
  return steps.map((one, i) => (i === at ? { ...one, state: 'now' } : one))
}
const finish = (steps: readonly Step[]): Step[] => steps.map(one => (one.state === 'now' ? { ...one, state: 'done' } : one))

// The list after such a call, or nothing if it is no such call.
export const stepsAfter = (was: readonly Step[], tool: string, input: unknown): Step[] | undefined => {
  if (tool === 'TodoWrite') return listOf(fieldOf(input, 'todos'))
  if (tool === 'TaskCreate') {
    const text = textOf(input, 'subject', 'description')
    return text === '' ? undefined : [...was, { text, state: 'todo' }]
  }
  if (tool === 'TaskUpdate') {
    // They are numbered from one, in the order they were made.
    const at = Number(fieldOf(input, 'taskId')) - 1
    const state = STATES[textOf(input, 'status')]
    const text = textOf(input, 'subject')
    return was[at] === undefined ? undefined : was.map((one, i) => (i === at ? { text: text || one.text, state: state ?? one.state } : one))
  }
  if (/update_plan$/.test(tool)) {
    const items = listOf(fieldOf(input, 'items') ?? fieldOf(input, 'plan'))
    if (items.length > 0) return items
    if (fieldOf(input, 'advance') === true) return startNext(finish(was))
    const done = fieldOf(input, 'done')
    const start = fieldOf(input, 'start')
    if (!Array.isArray(done) && typeof start !== 'number') return undefined
    return was.map((one, i): Step => (Array.isArray(done) && done.includes(i + 1) ? { ...one, state: 'done' } : i + 1 === start ? { ...one, state: 'now' } : one))
  }
  // It checks off what is left of the list.
  if (/wrap_up$/.test(tool)) return was.map(one => (one.state === 'gone' ? one : { ...one, state: 'done' }))
  return undefined
}

export async function followWork($: EngineInterface, tool: string, input: unknown): Promise<void> {
  const steps = stepsAfter((await read($, work)).steps, tool, input)
  if (steps !== undefined) await update($, work, () => ({ steps }))
}

export async function workCount($: EngineInterface): Promise<string> {
  const steps = (await read($, work)).steps.filter(({ state }) => state !== 'gone')
  return steps.length === 0 ? '' : `${steps.filter(({ state }) => state === 'done').length} / ${steps.length}`
}

const EACH = 1.45

export async function drawWork($: EngineInterface, { Box, Text }: Table, { lines }: Room) {
  const { words } = await languageNow($)
  const say = words.room
  const now = await read($, mode)
  const helping = await read($, crew)
  const steps = (await read($, work)).steps.filter(({ state }) => state !== 'gone')
  const done = steps.filter(({ state }) => state === 'done').length

  // What is being done, and what comes next; of what is done, as much as fits.
  const most = Math.max(1, Math.floor((lines - 4) / EACH))
  const at = steps.findIndex(({ state }) => state === 'now' || state === 'todo')
  const from = Math.max(0, Math.min(steps.length - most, (at < 0 ? steps.length : at) - 1))
  const shown = steps.slice(from, from + most)

  return (
    <Box flexDirection="column" gap={GAP} height={lines - 0.2}>
      <Box height={2.4} flexShrink={0} paddingX={1} gap={1} alignItems="center" justifyContent="space-between" backgroundColor={FILL}>
        <Text size="heading" weight="semibold" color="text" wrap="truncate-end">{words.modes[now]}</Text>
        {helping > 0 ? <Box flexShrink={0}><Text color="inactive">{say.helpers(helping)}</Text></Box> : null}
      </Box>
      {steps.length === 0 ? <Text color="inactive">{say.noSteps}</Text> : (
        <Box height={0.3} flexShrink={0} backgroundColor={FILL}>
          <Box height={0.3} width={`${Math.max(1, Math.round((done / steps.length) * 100))}%`} backgroundColor={DONE} />
        </Box>
      )}
      <Box flexDirection="column" gap={0.3}>
        {shown.map(({ text, state }) => (
          <Box gap={1} height={EACH - 0.15} alignItems="center">
            <Box width={1.6} flexShrink={0} justifyContent="center">
              <Text weight="semibold" color={state === 'done' ? DONE : state === 'now' ? NOW : 'inactive'}>{state === 'done' ? '✓' : state === 'now' ? '▸' : '·'}</Text>
            </Box>
            <Text color={state === 'now' ? 'text' : 'inactive'} weight={state === 'now' ? 'semibold' : 'regular'} wrap="truncate-end">{text}</Text>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
