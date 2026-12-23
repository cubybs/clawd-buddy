import type { ClientModule } from 'claude-code'

import { PICKER, hexOfHsv, hsvOf } from './color'
import type { Hsv } from './color'

// Picks a color by click or drag. The wheel is an Svg the panel draws right
// beneath this region; the bar and both rings are drawn here.

export type WheelProps = { what: string; color: string }
export type Pick = { what: string; color: string; isDone: boolean }
type Part = 'wheel' | 'bar'
type State = { what: string; color: string; hsv: Hsv; held: Part | undefined }

const { columns: COLUMNS, rows: ROWS, wheelRows: WHEEL_ROWS, radius: RADIUS, barTop: BAR_TOP, barRows: BAR_ROWS, tall: TALL } = PICKER
const X = COLUMNS / 2
const Y = WHEEL_ROWS / 2
const LEFT = X - RADIUS
const LONG = RADIUS * 2
const STEPS = 28
const RING = 2
const DARK = '#141413'
const PAPER = '#FFFFFF'

const within = (n: number) => Math.min(1, Math.max(0, n))

const Wheel: ClientModule<WheelProps, State> = ({ what, color }, surface) => {
  const { Box } = surface.elements
  const was = surface.state
  // What was picked here stays: a gray or a black has no hue to read back.
  const hsv = was !== undefined && was.what === what && (was.held !== undefined || was.color === color) ? was.hsv : hsvOf(color)
  const [hue, strength, brightness] = hsv

  // Set at every call, so that it picks from the color now drawn.
  surface.onPointer(e => {
    const x = e.fine?.x ?? e.x + 0.5
    const y = e.fine?.y ?? e.y + 0.5
    const across = (x - X) / RADIUS
    const down = ((y - Y) * TALL) / RADIUS
    const far = Math.hypot(across, down)

    let part = surface.state?.held
    if (e.type === 'down' && (e.button ?? 'left') === 'left') part = y > WHEEL_ROWS ? 'bar' : far <= 1.08 ? 'wheel' : undefined
    else if (e.type !== 'move' && e.type !== 'up') return
    if (part === undefined) return

    const next: Hsv = part === 'bar'
      ? [hue, strength, within((x - LEFT) / LONG)]
      // On black every hue looks the same: a pick on the wheel brings light back.
      : [((Math.atan2(down, across) * 180) / Math.PI + 360) % 360, far < 0.05 ? 0 : within(far), brightness < 0.1 ? 1 : brightness]
    const isDone = e.type === 'up'
    const picked = hexOfHsv(next)
    surface.setState({ what, color: picked, hsv: next, held: isDone ? undefined : part })
    surface.post({ what, color: picked, isDone } satisfies Pick)
  })

  const ring = (x: number, y: number, fill: string) => (
    <Box position="absolute" left={x - RING / 2} top={y - RING / TALL / 2} width={RING} height={RING / TALL} padding={0} borderStyle="round" borderColor={DARK} backgroundColor={fill}>
      <Box flexGrow={1} padding={0} borderStyle="round" borderColor={PAPER} />
    </Box>
  )
  const angle = (hue * Math.PI) / 180

  return (
    <Box width={COLUMNS} height={ROWS}>
      {Array.from({ length: STEPS }, (_, i) => (
        // Each reaches under the next, so that no line shows between them.
        <Box position="absolute" left={LEFT + (i * LONG) / STEPS} top={BAR_TOP} width={LONG / STEPS + (i < STEPS - 1 ? 0.2 : 0)} height={BAR_ROWS} backgroundColor={hexOfHsv([hue, strength, i / (STEPS - 1)])} />
      ))}
      {ring(LEFT + brightness * LONG, BAR_TOP + BAR_ROWS / 2, hexOfHsv(hsv))}
      {ring(X + Math.cos(angle) * strength * RADIUS, Y + (Math.sin(angle) * strength * RADIUS) / TALL, hexOfHsv(hsv))}
    </Box>
  )
}

export default Wheel
