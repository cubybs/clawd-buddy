import type { ClientModule } from 'claude-code'

import { PICKER, hexOfHsv, hsvOf } from './color'
import type { Hsv } from './color'

// Picks a color by click or drag. The wheel is an Svg the panel draws right
// beneath this region; the bar and both rings are drawn here.

export type WheelProps = { what: string; color: string; scale: number }
export type Pick = { what: string; color: string; isDone: boolean }
type Part = 'wheel' | 'bar'
type State = { what: string; color: string; hsv: Hsv; held: Part | undefined }

const TALL = PICKER.tall
const STEPS = 28
const RING = 2
const DARK = '#141413'
const PAPER = '#FFFFFF'

const within = (n: number) => Math.min(1, Math.max(0, n))

const Wheel: ClientModule<WheelProps, State> = ({ what, color, scale }, surface) => {
  const { Box } = surface.elements
  const [columns, rows, wheelRows, radius, barTop, barRows] = [PICKER.columns, PICKER.rows, PICKER.wheelRows, PICKER.radius, PICKER.barTop, PICKER.barRows].map(n => n * scale) as [number, number, number, number, number, number]
  const middle = columns / 2
  const center = wheelRows / 2
  const left = middle - radius
  const long = radius * 2
  const was = surface.state
  // What was picked here stays: a gray or a black has no hue to read back.
  const hsv = was !== undefined && was.what === what && (was.held !== undefined || was.color === color) ? was.hsv : hsvOf(color)
  const [hue, strength, brightness] = hsv

  // Set at every call, so that it picks from the color now drawn.
  surface.onPointer(e => {
    const x = e.fine?.x ?? e.x + 0.5
    const y = e.fine?.y ?? e.y + 0.5
    const across = (x - middle) / radius
    const down = ((y - center) * TALL) / radius
    const far = Math.hypot(across, down)

    let part = surface.state?.held
    if (e.type === 'down' && (e.button ?? 'left') === 'left') part = y > wheelRows ? 'bar' : far <= 1.08 ? 'wheel' : undefined
    else if (e.type !== 'move' && e.type !== 'up') return
    if (part === undefined) return

    const next: Hsv = part === 'bar'
      ? [hue, strength, within((x - left) / long)]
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
    <Box width={columns} height={rows}>
      {Array.from({ length: STEPS }, (_, i) => (
        // Each reaches under the next, so that no line shows between them.
        <Box position="absolute" left={left + (i * long) / STEPS} top={barTop} width={long / STEPS + (i < STEPS - 1 ? 0.2 : 0)} height={barRows} backgroundColor={hexOfHsv([hue, strength, i / (STEPS - 1)])} />
      ))}
      {ring(left + brightness * long, barTop + barRows / 2, hexOfHsv(hsv))}
      {ring(middle + Math.cos(angle) * strength * radius, center + (Math.sin(angle) * strength * radius) / TALL, hexOfHsv(hsv))}
    </Box>
  )
}

export default Wheel
