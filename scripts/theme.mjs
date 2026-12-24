// Writes assets/ultra.wav, the music of the boss fight: 16 bars of our own, note
// by note, so that nobody else has a right to it. Run it again after a change:
//   node scripts/theme.mjs
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const RATE = 22_050
// A sixteenth in samples, 165 beats a minute: the whole stays below 1 MiB, the
// most an app takes of a clip.
const STEP = 2000
const BARS = 16
const LONG = BARS * 16 * STEP
const mix = new Float64Array(LONG)

const NAMES = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 }
const pitch = note => {
  const [, name, octave] = /^([A-G][#b]?)(\d)$/.exec(note)
  return 440 * 2 ** ((NAMES[name] + (Number(octave) + 1) * 12 - 69) / 12)
}

// A pulse as the sum of its overtones, none of them above what the rate can hold.
const pulse = (phase, width, top) => {
  let sum = 0
  for (let n = 1; n <= top; n++) sum += (Math.sin(Math.PI * n * width) / n) * Math.cos(2 * Math.PI * n * phase)
  return (sum * 2) / Math.PI
}
const play = (from, steps, hz, { width, loud, fall, sing = 0 }) => {
  const long = Math.floor(steps * STEP)
  const tail = 700
  const top = Math.min(24, Math.floor(RATE / 2.2 / hz))
  let phase = 0
  for (let i = 0; i < long + tail; i++) {
    const at = i / RATE
    phase += (hz * (1 + (at > 0.16 ? sing * Math.sin(2 * Math.PI * 5.5 * at) : 0))) / RATE
    const swell = Math.min(1, i / 60) * Math.exp(-at * fall) * (i > long ? 1 - (i - long) / tail : 1)
    // What rings on past the end is heard at the start again.
    mix[(from * STEP + i) % LONG] += pulse(phase, width, top) * swell * loud
  }
}

let seed = 7
const noise = () => {
  seed = (seed * 16_807) % 2_147_483_647
  return (seed / 2_147_483_647) * 2 - 1
}
const kick = from => {
  let phase = 0
  for (let i = 0; i < 3600; i++) {
    const at = i / RATE
    phase += (46 + 130 * Math.exp(-at * 38)) / RATE
    mix[(from * STEP + i) % LONG] += Math.sin(2 * Math.PI * phase) * Math.exp(-at * 17) * 0.75
  }
}
const snare = (from, loud = 0.36) => {
  for (let i = 0; i < 3000; i++) {
    const at = i / RATE
    mix[(from * STEP + i) % LONG] += (noise() * Math.exp(-at * 24) + 0.6 * Math.sin(2 * Math.PI * 190 * at) * Math.exp(-at * 34)) * loud
  }
}
const hat = (from, loud) => {
  let last = 0
  for (let i = 0; i < 700; i++) {
    const now = noise()
    mix[(from * STEP + i) % LONG] += (now - last) * Math.exp((-i / RATE) * 130) * loud
    last = now
  }
}

const CHORDS = {
  Dm: ['D', 'F', 'A'], Bb: ['Bb', 'D', 'F'], C: ['C', 'E', 'G'], F: ['F', 'A', 'C'], Gm: ['G', 'Bb', 'D'], Eb: ['Eb', 'G', 'Bb'], A: ['A', 'C#', 'E'],
}
// A bar each: its chord, and the tune in eighths. `-` holds a note, `.` is a rest.
const SONG = [
  ['Dm', 'D5 - - F5 E5 - D5 A4'], ['Dm', 'D5 - - A5 G5 - F5 E5'], ['Bb', 'F5 - - D5 Bb4 - D5 F5'], ['C', 'G5 - - E5 C5 - E5 G5'],
  ['Dm', 'A5 - - F5 D5 - F5 A5'], ['F', 'C6 - - A5 F5 - A5 C6'], ['Gm', 'Bb5 - A5 G5 - - F5 G5'], ['A', 'A5 - - - C#5 E5 A5 -'],
  ['Bb', 'D6 - - - C6 Bb5 A5 F5'], ['C', 'C6 - - - Bb5 A5 G5 E5'], ['Dm', 'A5 - F5 - D5 - F5 -'], ['Dm', 'A5 - - - - - . .'],
  ['Gm', 'G5 A5 Bb5 D6 Bb5 A5 G5 D5'], ['Dm', 'F5 G5 A5 D6 A5 G5 F5 D5'], ['Eb', 'Eb5 G5 Bb5 Eb6 Bb5 G5 Eb5 Bb4'], ['A', 'A4 C#5 E5 G5 A5 C#6 E6 .'],
]
// He gallops along: one long, two short.
const GALLOP = [[0, 2], [2, 1], [3, 1]]

SONG.forEach(([chord, tune], bar) => {
  const from = bar * 16
  const tones = CHORDS[chord]
  const isLast = bar % 8 === 7

  for (let beat = 0; beat < 4; beat++) {
    for (const [at, steps] of GALLOP) {
      const low = pitch(`${tones[0]}2`)
      play(from + beat * 4 + at, steps * 0.8, low, { width: 0.5, loud: 0.34, fall: 5 })
      play(from + beat * 4 + at, steps * 0.8, low * 1.498, { width: 0.3, loud: 0.12, fall: 6 })
    }
    kick(from + beat * 4)
    if (beat % 2 === 1) snare(from + beat * 4)
    hat(from + beat * 4 + 2, 0.1)
    hat(from + beat * 4 + 3, 0.05)
  }
  if (isLast) for (const at of [12, 13, 14, 15]) snare(from + at, 0.2 + (at - 12) * 0.05)

  for (let i = 0; i < 16; i++) play(from + i, 0.8, pitch(`${tones[[0, 1, 2, 1][i % 4]]}${4 + (i % 8 > 3 ? 1 : 0)}`), { width: 0.125, loud: 0.1, fall: 9 })

  const slots = tune.split(' ')
  slots.forEach((note, i) => {
    if (note === '-' || note === '.') return
    let held = 1
    while (slots[i + held] === '-') held++
    play(from + i * 2, held * 2 - 0.25, pitch(note), { width: 0.27, loud: 0.42, fall: 1.6, sing: 0.006 })
    play(from + i * 2, held * 2 - 0.25, pitch(note) / 2.004, { width: 0.5, loud: 0.13, fall: 1.6 })
  })
})

// Pressed a little, as a loud speaker does it, then up to just below full.
const pressed = mix.map(at => Math.tanh(at * 1.15))
const most = pressed.reduce((peak, at) => Math.max(peak, Math.abs(at)), 0)
const out = Buffer.alloc(44 + LONG * 2)
out.write('RIFF', 0); out.writeUInt32LE(36 + LONG * 2, 4); out.write('WAVEfmt ', 8)
out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22); out.writeUInt32LE(RATE, 24)
out.writeUInt32LE(RATE * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34)
out.write('data', 36); out.writeUInt32LE(LONG * 2, 40)
pressed.forEach((at, i) => out.writeInt16LE(Math.round((at / most) * 0.86 * 32_767), 44 + i * 2))
writeFileSync(fileURLToPath(new URL('../assets/ultra.wav', import.meta.url)), out)
