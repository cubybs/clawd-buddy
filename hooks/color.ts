// Colors as a person picks them: a hue around the wheel (0 to 360), how strong
// it is from the middle out, and how bright (both 0 to 1).
// So much of the other in it.
export const mixed = (color: string, other: string, by: number): string =>
  `#${[1, 3, 5].map(i => Math.round(Number.parseInt(color.slice(i, i + 2), 16) * (1 - by) + Number.parseInt(other.slice(i, i + 2), 16) * by).toString(16).padStart(2, '0')).join('')}`

export type Hsv = readonly [hue: number, strength: number, brightness: number]

export const hexOfHsv = ([hue, strength, brightness]: Hsv): string => {
  const part = (n: number) => {
    const k = (n + hue / 60) % 6
    return Math.round(255 * brightness * (1 - strength * Math.max(0, Math.min(k, 4 - k, 1))))
  }
  return `#${[part(5), part(3), part(1)].map(n => n.toString(16).padStart(2, '0')).join('').toUpperCase()}`
}

export const hsvOf = (hex: string): Hsv => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map(at => Number.parseInt(hex.slice(at, at + 2), 16) / 255)
  const most = Math.max(r, g, b)
  const spread = most - Math.min(r, g, b)
  const hue = spread === 0 ? 0 : most === r ? (g - b) / spread : most === g ? 2 + (b - r) / spread : 4 + (r - g) / spread
  return [(hue * 60 + 360) % 360, most === 0 ? 0 : spread / most, most]
}

// The wheel's region in cells: the wheel in its upper part, a bar beneath. The
// desktop's line is about 2.38 times as tall as its "0" is wide.
export const PICKER = { columns: 18, rows: 9.6, wheelRows: 7.9, radius: 8.7, barTop: 8.5, barRows: 0.7, tall: 2.38 } as const

// Drawn as wide as its slot. White fades out from the middle over full hues.
export const WHEEL = ((): string => {
  const reach = (PICKER.radius / PICKER.columns) * 600
  const at = (degrees: number) => [Math.cos, Math.sin].map(f => (300 + reach * f((degrees * Math.PI) / 180)).toFixed(1)).join(' ')
  // Each a little wider than its step, or the page shines through between two.
  const slices = Array.from({ length: 120 }, (_, i) => `<path d="M300 300L${at(i * 3 - 1.8)}A${reach} ${reach} 0 0 1 ${at(i * 3 + 1.8)}Z" fill="${hexOfHsv([i * 3, 1, 1])}"/>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><defs><radialGradient id="w"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>${slices.join('')}<circle cx="300" cy="300" r="${reach}" fill="url(#w)"/></svg>`
})()
