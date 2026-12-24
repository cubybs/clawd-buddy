import type { ClientModule } from 'claude-code'

// How loud it is: steps that rise to the right. Click or drag.

export type SliderProps = { volume: number }
export type Loud = { volume: number; isDone: boolean }
type State = { volume: number; isHeld: boolean }

const TALL = 1.5
const LIT = '#D97757'
const DIM = '#80808052'

const Slider: ClientModule<SliderProps, State> = ({ volume }, surface) => {
  const { Box } = surface.elements
  const wide = surface.columns
  const isHeld = surface.state?.isHeld ?? false
  // While it is held, the hand knows better than what comes back.
  const now = isHeld ? (surface.state?.volume ?? volume) : volume

  // Set at every call, so that it goes by the width now drawn.
  surface.onPointer(e => {
    const held = surface.state?.isHeld ?? false
    if (wide === 0 || (e.type === 'down' ? (e.button ?? 'left') !== 'left' : !held || (e.type !== 'move' && e.type !== 'up'))) return
    const x = (e.fine?.x ?? e.x + 0.5) / wide
    const next = Math.round(Math.min(1, Math.max(0, x)) * 20) / 20
    const isDone = e.type === 'up'
    if (isDone || e.type === 'down' || next !== surface.state?.volume) surface.post({ volume: next, isDone } satisfies Loud)
    surface.setState({ volume: next, isHeld: !isDone })
  })

  const steps = Math.max(5, Math.min(20, Math.floor(wide)))
  const step = wide / steps
  return (
    <Box width="100%" height={TALL}>
      {Array.from({ length: wide === 0 ? 0 : steps }, (_, i) => {
        const tall = 0.35 + ((TALL - 0.45) * (i + 1)) / steps
        return <Box position="absolute" left={i * step} top={TALL - 0.1 - tall} width={step * 0.7} height={tall} backgroundColor={now > (i + 0.5) / steps || (i === 0 && now > 0) ? LIT : DIM} />
      })}
    </Box>
  )
}

export default Slider
