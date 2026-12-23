import { expect, mock, test } from 'claude-code/testing'

const BAND = {
  plugin: 'clawd-buddy',
  component: 'AbovePrompt',
  surface: 'desktop',
  props: {
    hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 20 }, view: {},
  },
} as const

test('acts out a turn, a permission ask, a poke and a nap', async ($, on) => {
  const clock = mock.clock(on)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.state', (_, e) => ({ status: e.status }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', () => ({ text: '' }))
  on('tool.check', () => ({ decision: 'allow' }))
  const during: (string | undefined)[] = []
  on('tool.run', async () => {
    during.push((await ui.find({ type: 'Text' }))?.text)
    return { result: {} }
  })
  on('classic.PostToolUse', () => ({}))
  on('classic.PostToolUseFailure', () => ({}))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount(BAND)
  const says = async (words: string) =>
    expect((await ui.find({ type: 'Text' }))?.text).toBe(words)

  await says('Ready when you are')
  await $.turn.start({ text: 'hi', turnId: 't' })
  await says('Thinking')
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  await says('Needs your answer')
  await $.session.state({ status: 'busy' })
  await says('Thinking')
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.tool.call({ tool: 'Read', file_path: '/a' })
  expect(during).toEqual(['Running a command', 'Looking things up'])
  // The kit runs no settings events after a call: raised here as a session does.
  const call = { tool_name: 'Bash', tool_input: {}, tool_use_id: 'x' }
  await $.classic.PostToolUse({ ...call, tool_response: {} })
  await says('Thinking')
  await $.classic.PostToolUseFailure({ ...call, error: 'boom' })
  await says('Something failed')
  await clock.advance(3_000)
  await says('Thinking')
  await ui.press({ key: 'poke' })
  await says('Hey!')
  await clock.advance(1_000)
  await says('Thinking')
  await $.session.state({ status: 'idle' })
  await says('Ready when you are')
  await clock.advance(61_000)
  await says('Napping')
  await ui.unmount()
})
