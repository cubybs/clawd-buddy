import type { ClientModule } from 'claude-code'

import type { Holiday } from '../types'
import { airOf } from './holidays'

// What is in the air of a holiday, in the free room of the panel's first row.

export type SkyProps = { id: Holiday; rows: number }

const LINE = 20
const COLUMN = 8.4
const PIXEL = 3

const Sky: ClientModule<SkyProps, { t: number }> = ({ id, rows }, surface) => {
  const { Box } = surface.elements
  const { t } = surface.state ?? { t: 40 }
  if (surface.state === undefined) {
    surface.setState({ t })
    surface.every(110, () => {
      const now = surface.state
      if (now && surface.isWindowFocused && !surface.isMotionReduced) surface.setState({ t: now.t + 1 })
    })
  }
  const wide = (surface.columns * COLUMN) / PIXEL
  const tall = (rows * LINE) / PIXEL
  if (wide === 0) return <Box height={rows} />

  return (
    <Box width="100%" height={rows} overflow="hidden">
      {airOf(id, t, wide, tall, Math.round((wide * tall) / 90), 'B8').map(([x, y, broad, high, color]) => (
        <Box position="absolute" left={(x * PIXEL) / COLUMN} top={(y * PIXEL) / LINE} width={(broad * PIXEL) / COLUMN} height={(high * PIXEL) / LINE} backgroundColor={color} />
      ))}
    </Box>
  )
}

export default Sky
