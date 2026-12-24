// The rules of his three games, without a drawing, so that they can be tested:
// twenty steps a second, in the pixels of the mascot, and chance from a seed.

export const STEP_MS = 50
export const TALL = 80
export const GROUND = 72

// How many pictures a finished round stays before a click starts the next.
const PAUSE = 5

export type Phase = 'ready' | 'play' | 'over'
const chance = (seed: number): [number, number] => {
  const next = (Math.imul(seed, 1_103_515_245) + 12_345) >>> 0
  return [((next >>> 8) % 65_536) / 65_536, next]
}

// Jump: he runs, bugs and errors come at him, tokens hang in the air.

export type Hurdle = { kind: 'bug' | 'error' | 'token'; x: number; up: number }
export type Run = { phase: Phase; t: number; seed: number; up: number; lift: number; far: number; tokens: number; things: Hurdle[]; gap: number }
export const HURDLES = { bug: [9, 6], error: [11, 12], token: [6, 6] } as const
// Where he runs, by the left edge of his body, and how wide it is.
export const RUNNER = 26
const BODY = 16
const LIFT = 6.4
const FALL = 0.78

export const newRun = (seed: number): Run => ({ phase: 'ready', t: 0, seed, up: 0, lift: 0, far: 0, tokens: 0, things: [], gap: 60 })
export const runScore = ({ far, tokens }: Run) => Math.floor(far / 12) + tokens * 5
const speedAt = (far: number) => Math.min(6.5, 3.2 + far / 1_600)

export const jump = (was: Run): Run => {
  // When a person starts is chance enough.
  if (was.phase === 'ready') return { ...was, phase: 'play', t: 0, seed: was.seed + was.t * 7_919 }
  // A moment's pause, or the last jump would start the next round.
  if (was.phase === 'over') return was.t > PAUSE ? { ...newRun(was.seed), phase: 'play' } : was
  return was.up === 0 ? { ...was, lift: LIFT, up: 0.01 } : was
}

export const stepRun = (was: Run, wide: number): Run => {
  const t = was.t + 1
  if (was.phase !== 'play') return { ...was, t, up: Math.max(0, was.up - 3) }
  const speed = speedAt(was.far)
  const lift = was.up > 0 ? was.lift - FALL : 0
  const up = Math.max(0, was.up + (was.up > 0 ? lift : 0))
  let { seed, tokens, gap } = was
  const things = was.things.map(one => ({ ...one, x: one.x - speed - (one.kind === 'bug' ? 0.5 : 0) })).filter(({ x }) => x > -14)

  gap -= speed
  if (gap <= 0) {
    let roll: number
    let more: number
    ;[roll, seed] = chance(seed)
    ;[more, seed] = chance(seed)
    const kind = roll < 0.55 ? 'bug' : 'error'
    things.push({ kind, x: wide + 4, up: 0 })
    if (more > 0.45) things.push({ kind: 'token', x: wide + 5, up: 22 })
    // Room to land and to see the next one coming, less of it the faster he is.
    gap = speed * (24 + more * 22)
  }

  const left: Hurdle[] = []
  let isHit = false
  for (const one of things) {
    const [w, h] = HURDLES[one.kind]
    // Kinder than the picture: a pixel or two may touch.
    const isTouching = one.x + w - 2 > RUNNER + 1 && one.x + 2 < RUNNER + BODY - 1 && one.up < up + 22 && one.up + h - 2 > up
    if (isTouching && one.kind === 'token') tokens++
    else {
      if (isTouching) isHit = true
      left.push(one)
    }
  }
  return { ...was, phase: isHit ? 'over' : 'play', t: isHit ? 0 : t, seed, up, lift, far: was.far + speed, tokens, things: left, gap }
}

// Catch: tokens rain down, and bugs among them.

export type Drop = { kind: 'token' | 'gem' | 'bug'; x: number; y: number; v: number }
export type Rain = { phase: Phase; t: number; seed: number; x: number; to: number; lives: number; score: number; hurt: number; drops: Drop[]; wait: number }
const REACH = 12
const PACE = 11
// As wide a field as one can still cross in time.
export const fieldOf = (wide: number) => Math.min(190, wide)

export const newRain = (seed: number): Rain => ({ phase: 'ready', t: 0, seed, x: 60, to: 60, lives: 3, score: 0, hurt: 0, drops: [], wait: 10 })
export const begin = (was: Rain): Rain =>
  was.phase === 'ready' ? { ...was, phase: 'play', t: 0, seed: was.seed + was.t * 7_919 } : was.phase === 'over' && was.t > PAUSE ? { ...newRain(was.seed), phase: 'play', x: was.x, to: was.to } : was
export const steer = (was: Rain, to: number, wide: number): Rain => ({ ...was, to: Math.min(fieldOf(wide) - REACH, Math.max(REACH, to)) })

export const stepRain = (was: Rain, wide: number): Rain => {
  const t = was.t + 1
  const x = was.x + Math.min(PACE, Math.max(-PACE, was.to - was.x))
  if (was.phase !== 'play') return { ...was, t, x }
  let { seed, lives, score, wait } = was
  let hurt = Math.max(0, was.hurt - 1)
  const pace = 1 + t / 900
  const drops: Drop[] = []
  for (const drop of was.drops) {
    const one = { ...drop, y: drop.y + drop.v * pace }
    const isCaught = one.y > GROUND - 22 && one.y < GROUND - 6 && Math.abs(one.x - x) < REACH
    if (isCaught && one.kind === 'bug') {
      if (hurt === 0) {
        lives--
        hurt = 16
      }
    } else if (isCaught) score += one.kind === 'gem' ? 5 : 1
    else if (one.y < GROUND) drops.push(one)
  }
  if (--wait <= 0) {
    let at: number
    let roll: number
    ;[at, seed] = chance(seed)
    ;[roll, seed] = chance(seed)
    const kind = roll < 0.07 ? 'gem' : roll < Math.min(0.5, 0.25 + t / 5_000) ? 'bug' : 'token'
    drops.push({ kind, x: 8 + at * (fieldOf(wide) - 16), y: -6, v: kind === 'gem' ? 2.4 : 1.5 + roll * 0.7 })
    wait = Math.max(5, 14 / pace)
  }
  return { ...was, phase: lives <= 0 ? 'over' : 'play', t: lives <= 0 ? 0 : t, seed, x, lives, score, hurt, drops, wait }
}

// Duel: three in a row against him. The person is 1, he is 2.

export type Mark = 0 | 1 | 2
export type Duel = { t: number; seed: number; board: Mark[]; turn: 1 | 2; wait: number; result: 'won' | 'lost' | 'draw' | undefined; first: 1 | 2; won: number; lost: number }
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]] as const
const THINKS = 5

export const newDuel = (seed: number): Duel => ({ t: 0, seed, board: Array<Mark>(9).fill(0), turn: 1, wait: THINKS, result: undefined, first: 1, won: 0, lost: 0 })
export const lineOf = (board: readonly Mark[]): readonly number[] | undefined => LINES.find(([a, b, c]) => board[a] !== 0 && board[a] === board[b] && board[a] === board[c])

const mark = (was: Duel, at: number): Duel => {
  if (was.result !== undefined || was.board[at] !== 0) return was
  const board = was.board.map((one, i) => (i === at ? was.turn : one))
  const result = lineOf(board) ? (was.turn === 1 ? 'won' : 'lost') : board.every(one => one !== 0) ? 'draw' : undefined
  return {
    ...was, board, result, t: 0, wait: THINKS, turn: was.turn === 1 ? 2 : 1,
    won: was.won + (result === 'won' ? 1 : 0), lost: was.lost + (result === 'lost' ? 1 : 0),
  }
}

// A click on a square, or anywhere once a round is over: who began it last waits.
export const place = (was: Duel, at: number | undefined): Duel => {
  if (was.result !== undefined) {
    const first = was.first === 1 ? 2 : 1
    return was.t > PAUSE ? { ...newDuel(was.seed), first, turn: first, won: was.won, lost: was.lost } : was
  }
  return was.turn === 1 && at !== undefined ? mark(was, at) : was
}

export const stepDuel = (was: Duel): Duel => {
  const t = was.t + 1
  if (was.turn === 1 || was.result !== undefined) return { ...was, t }
  if (was.wait > 0) return { ...was, t, wait: was.wait - 1 }
  const free = was.board.flatMap((one, i) => (one === 0 ? [i] : []))
  const wins = (who: Mark) => free.find(at => lineOf(was.board.map((one, i) => (i === at ? who : one))) !== undefined)
  const [roll, seed] = chance(was.seed)
  const [pick, after] = chance(seed)
  const any = free[Math.floor(pick * free.length)] ?? 0
  // He wins when he can, but now and then he does not look, so he can be beaten.
  const best = wins(2) ?? (roll < 0.3 ? any : wins(1) ?? (free.includes(4) ? 4 : [0, 2, 6, 8].filter(at => free.includes(at))[Math.floor(pick * 4) % 4] ?? any))
  return mark({ ...was, seed: after }, best)
}
