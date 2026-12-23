import type { Mode } from '../types'

const SKIN = '#D97757'
const DARK = '#1F1E1D'
const PAPER = '#F5F0E8'
const GRAY = '#8A8780'

const r = (x: number, y: number, w: number, h: number, fill: string, cls = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${cls && ` class="${cls}"`}/>`
const g = (cls: string, ...parts: string[]) => `<g class="${cls}">${parts.join('')}</g>`

const EYES = g('blink', r(15, 12, 1, 2, DARK), r(22, 12, 1, 2, DARK))
const SHUT = r(14, 13, 2, 1, DARK) + r(22, 13, 2, 1, DARK)
const WIDE = r(14, 11, 2, 3, DARK) + r(22, 11, 2, 3, DARK)
const CROSS = [14, 21]
  .map(x => r(x, 11, 1, 1, DARK) + r(x + 2, 11, 1, 1, DARK) + r(x + 1, 12, 1, 1, DARK) + r(x, 13, 1, 1, DARK) + r(x + 2, 13, 1, 1, DARK))
  .join('')

type Look = { eyes: string; move: string; arms?: string; legs?: string; prop?: string }

const LOOKS: Record<Mode, Look> = {
  idle: { eyes: EYES, move: 'breathe' },
  sleep: {
    eyes: SHUT,
    move: 'breathe slow',
    prop: [0, 1, 2].map(i => `<text x="${28 + i * 3}" y="${10 - i * 2}" font-size="${3 + i}" font-family="monospace" font-weight="bold" fill="${GRAY}" class="fade d${i}">z</text>`).join(''),
  },
  think: {
    eyes: EYES,
    move: 'breathe',
    prop: r(27, 8, 1, 1, GRAY) + r(28, 5, 2, 2, GRAY) + r(30, 1, 10, 5, PAPER) + [0, 1, 2].map(i => r(32 + i * 2.5, 3, 1, 1, DARK, `fade d${i}`)).join(''),
  },
  edit: { eyes: EYES, move: 'still', arms: 'tap', prop: r(13, 15, 12, 5, '#6B6862') + r(18, 17, 2, 1, PAPER) + r(11, 20, 16, 1, GRAY) },
  run: {
    eyes: EYES,
    move: 'bob',
    legs: 'step',
    prop: r(29, 6, 11, 9, GRAY) + r(30, 7, 9, 7, DARK) + r(31, 8, 1, 1, '#7BC47F') + r(32, 9, 1, 1, '#7BC47F') + r(31, 10, 1, 1, '#7BC47F') + r(34, 11, 3, 1, '#7BC47F', 'fade'),
  },
  read: { eyes: EYES, move: 'still', prop: g('scan', r(29, 8, 5, 1, GRAY), r(28, 9, 1, 4, GRAY), r(34, 9, 1, 4, GRAY), r(29, 13, 5, 1, GRAY), r(29, 9, 5, 4, '#BFD9E8'), r(34, 14, 2, 2, GRAY)) },
  juggle: { eyes: EYES, move: 'bob', arms: 'tap', prop: ['#6A9BCC', '#7BC47F', '#E5B94E'].map((c, i) => r(18, 3, 2, 2, c, `orbit o${i}`)).join('') },
  wait: { eyes: WIDE, move: 'hop', prop: g('hop', r(14, 1, 10, 6, PAPER), r(15, 2, 1, 1, GRAY), r(16, 3, 1, 1, GRAY), r(17, 4, 4, 1, GRAY), r(21, 3, 1, 1, GRAY), r(22, 2, 1, 1, GRAY)) },
  done: { eyes: SHUT, move: 'jump', arms: 'tap', prop: [[7, 4], [31, 3], [5, 12], [34, 11]].map(([x = 0, y = 0], i) => r(x, y - 1, 1, 3, '#E5B94E', `fade d${i % 3}`) + r(x - 1, y, 3, 1, '#E5B94E', `fade d${i % 3}`)).join('') },
  error: { eyes: CROSS, move: 'shake', prop: r(30, 4, 2, 5, '#D9534F', 'fade') + r(30, 10, 2, 2, '#D9534F', 'fade') },
  poke: { eyes: WIDE, move: 'squish', prop: r(29, 4, 2, 1, '#E0647E') + r(32, 4, 2, 1, '#E0647E') + r(29, 5, 5, 1, '#E0647E') + r(30, 6, 3, 1, '#E0647E') + r(31, 7, 1, 1, '#E0647E') },
  sweep: { eyes: EYES, move: 'still', prop: g('scan', r(31, 6, 1, 11, '#9C7A54'), r(29, 17, 5, 2, '#E5B94E'), r(28, 19, 7, 2, '#E5B94E')) },
}

const CSS = `
g,rect,text{transform-box:fill-box;transform-origin:50% 100%}
.breathe{animation:breathe 2.4s ease-in-out infinite}.slow{animation-duration:4s}
.bob{animation:bob .5s steps(2) infinite}.hop{animation:hop .9s ease-in-out infinite}
.jump{animation:jump .6s ease-out infinite}.shake{animation:shake .25s linear infinite}
.squish{animation:squish .3s ease-out 3}.blink{animation:blink 4s infinite}
.tap{animation:bob .3s steps(2) infinite}.step{animation:bob .3s steps(2) infinite}
.alt{animation-delay:-.15s}.fade{animation:fade 1.2s infinite}
.d1{animation-delay:.2s}.d2{animation-delay:.4s}
.scan{animation:scan 1.6s ease-in-out infinite}
.orbit{animation:orbit 1.2s linear infinite}.o1{animation-delay:-.4s}.o2{animation-delay:-.8s}
@keyframes breathe{50%{transform:scaleY(.94)}}
@keyframes bob{50%{transform:translateY(-1px)}}
@keyframes hop{50%{transform:translateY(-1px)}}
@keyframes jump{50%{transform:translateY(-4px)}}
@keyframes shake{25%{transform:translateX(-1px)}75%{transform:translateX(1px)}}
@keyframes squish{50%{transform:scale(1.15,.7)}}
@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@keyframes fade{0%,100%{opacity:1}50%{opacity:.15}}
@keyframes scan{50%{transform:translateX(3px)}}
@keyframes orbit{0%{transform:translate(-9px,7px)}25%{transform:translate(-5px,0)}50%{transform:translate(0,-2px)}75%{transform:translate(5px,0)}100%{transform:translate(9px,7px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`

export const sprite = (mode: Mode) => {
  const { eyes, move, arms = '', legs = '', prop = '' } = LOOKS[mode]
  const body = g(
    move,
    r(9, 13, 3, 2, SKIN, arms),
    r(26, 13, 3, 2, SKIN, arms && `${arms} alt`),
    ...[13, 16, 21, 24].map((x, i) => r(x, 18, 1, 3, SKIN, legs && (i % 2 ? `${legs} alt` : legs))),
    r(12, 9, 14, 10, SKIN),
    eyes,
  )

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 22" width="105" height="55" shape-rendering="crispEdges"><style>${CSS}</style>${body}${prop}</svg>`
}
