import { expect, mock, test } from 'claude-code/testing'

const CELL = {
  plugin: 'clawd-buddy',
  component: 'BesidePrompt',
  surface: 'desktop',
  props: { maxColumns: 0, floatRows: 20, floatColumns: 80, isWorking: false, view: {} },
} as const

test('acts out a turn, a permission ask, a poke and a nap', async ($, on) => {
  const clock = mock.clock(on)
  // Folded to a line, he is beside the prompt.
  mock.store(on, { isFoldedSmall: true })
  on('command.register', () => ({ value: { command: 'bow' } }))
  on('session.surfaces', () => ({ value: [] }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.state', (_, e) => ({ status: e.status }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('tool.check', () => ({ decision: 'allow' }))
  const during: (string | undefined)[] = []
  on('tool.run', async () => {
    during.push((await ui.find({ type: 'Text', in: 'buddy' }))?.text)
    return { result: {} }
  })
  on('classic.PostToolUse', () => ({}))
  on('classic.PostToolUseFailure', () => ({}))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount(CELL)
  // His words show while the pointer is on him.
  await ui.pointer({ type: 'enter', x: 5, y: 2 })
  const says = async (words: string) =>
    expect((await ui.findAll({ type: 'Text', in: 'buddy' })).at(-1)?.text).toBe(words)

  await says('Hello!')

  const hasBow = async () =>
    ((await ui.find({ type: 'Client' }))?.props as { props: { hasBow: boolean } }).props.hasBow
  expect(await hasBow()).toBe(false)
  await $.command.run({ command: 'bow', args: '' } as never)
  expect(await hasBow()).toBe(true)
  // Put on, it stays on in the next session.
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(await hasBow()).toBe(true)
  await $.command.run({ command: 'bow', args: '' } as never)
  expect(await hasBow()).toBe(false)
  await clock.advance(3_000)
  await says('Ready')
  await $.turn.start({ text: 'hi', turnId: 't' })
  await says('Thinking')
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  await says('Your turn')
  await $.session.state({ status: 'busy' })
  await says('Thinking')
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.tool.call({ tool: 'Read', file_path: '/a' })
  await $.tool.call({ tool: 'Bash', command: 'npm test' })
  await $.tool.call({ tool: 'Bash', command: 'npm install left-pad' })
  await $.tool.call({ tool: 'Bash', command: 'git status' })
  await $.tool.call({ tool: 'WebSearch', query: 'x', mode: 'standard' })
  await $.tool.call({ tool: 'mcp__Claude_Browser__computer' })
  expect(during).toEqual(['Running', 'Reading', 'Testing', 'Installing', 'Using git', 'On the web', 'Browsing'])

  const count = async () =>
    ((await ui.find({ type: 'Client' }))?.props as { props: { helpers: number } }).props.helpers
  await $.turn.start({ text: '', turnId: 'a', agentId: 'a1' })
  await $.turn.start({ text: '', turnId: 'b', agentId: 'b1' })
  expect(await count()).toBe(2)
  await $.turn.complete({ turnId: 'a', agentId: 'a1', reason: 'answer', text: '' } as never)
  expect(await count()).toBe(1)
  // The kit runs no settings events after a call: raised here as a session does.
  const call = { tool_name: 'Bash', tool_input: {}, tool_use_id: 'x' }
  await $.classic.PostToolUse({ ...call, tool_response: {} })
  await says('Browsing')
  await clock.advance(1_100)
  await says('Thinking')
  await $.classic.PostToolUseFailure({ ...call, error: 'boom' })
  await says('Oops')
  await clock.advance(3_000)
  await says('Thinking')
  // The click opens his room; folded again, he is back.
  await ui.pointer({ type: 'down', x: 5, y: 2, button: 'left' })
  expect(await ui.find({ type: 'Client' })).toBe(undefined)
  await $.command.run({ command: 'buddy-usage', args: '' } as never)
  await ui.pointer({ type: 'enter', x: 5, y: 2 })
  await says('Hey!')
  await clock.advance(1_000)
  await says('Thinking')
  await $.session.state({ status: 'idle' })
  await says('Ready')
  expect(await count()).toBe(0)
  await clock.advance(61_000)
  await says('Napping')
  await ui.unmount()
})
