import type { Mode } from '../types'
import { FEAST_EN } from './feast-words'
import type { Feast } from './feast-words'
import { PLAY_EN } from './play-words'
import type { Play } from './play-words'
import { BOSS_EN } from './ultra-words'
import type { Boss } from './ultra-words'
import { DE, ES, FR, IT, PL, PT, TR } from './translations'

// Every text of the panel and of his, and how a language writes its numbers.
// To add a language: its words in translations.ts, play-words.ts, feast-words.ts
// and ultra-words.ts, a line in LANGUAGES below, and its flags in flags.ts.

export type Piece =
  | 'top' | 'party' | 'wizard' | 'crown' | 'cap' | 'beanie' | 'santa' | 'cowboy'
  | 'tee' | 'sailor' | 'suit' | 'hoodie' | 'overalls' | 'cape' | 'scarf' | 'sweater'
  | 'sneakers' | 'boots' | 'rain' | 'dress' | 'slippers' | 'skates' | 'socks' | 'elf'
  | 'bow' | 'glasses' | 'shades' | 'mustache'
  | 'helmet' | 'space' | 'golden'
  | 'antlers' | 'stars' | 'ears' | 'pumpkin'

export type Words = {
  decimal: string
  group: string
  // A billion, a million and a thousand, with the space before them if any.
  units: readonly [string, string, string]
  percent: (n: string) => string
  hour: (hour: number) => string
  months: readonly string[]
  day: (day: number, month: string) => string

  usage: string
  openUsage: string
  foldUsage: string
  brief: (today: string, week: string) => string
  counting: string
  refresh: string
  problem: string
  overview: string
  days: string
  models: string
  // All time, 30 days and 7.
  ranges: readonly [string, string, string]
  sessions: string
  messages: string
  tokens: string
  activeDays: string
  peakHour: string
  favoriteModel: string
  noUsage: string
  average: (average: string, most: string, day: string) => string
  flow: (input: string, output: string, cache: string) => string
  others: (n: number) => string
  foot: (time: string) => string
  less: string
  more: string
  activity: (weeks: number, days: number) => string

  settings: string
  closeSettings: string
  mascot: string
  colors: string
  language: string
  hat: string
  outfit: string
  shoes: string
  extras: string
  none: string
  mirror: string
  dressHint: string
  calendar: string
  wheel: string
  colorHint: string
  standard: string
  resetAll: string
  set: string
  typeColor: string
  // Clay, then the palette of usage.ts.
  swatches: readonly [string, string, string, string, string, string, string, string, string]
  flag: string
  noFlag: string
  languageHint: string

  bowOn: string
  bowOff: string
  bowCommand: string
  panelOpen: string
  panelFolded: string
  panelCommand: string

  modes: Record<Mode, string>
  pieces: Record<Piece, string>
  play: Play
  feast: Feast
  boss: Boss
}

export const EN: Words = {
  decimal: '.', group: ',', units: ['B', 'M', 'K'],
  percent: n => `${n}%`,
  hour: hour => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`,
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  day: (day, month) => `${month} ${day}`,

  usage: 'Usage', openUsage: 'Open usage', foldUsage: 'Fold usage',
  brief: (today, week) => `Today ${today} · 7 days ${week}`,
  counting: 'Counting…', refresh: 'Refresh', problem: 'Could not count. Is Node.js installed?',
  overview: 'Overview', days: 'Days', models: 'Models', ranges: ['All', '30D', '7D'],
  sessions: 'Sessions', messages: 'Messages', tokens: 'Total tokens', activeDays: 'Active days', peakHour: 'Peak hour', favoriteModel: 'Favorite model',
  noUsage: 'No usage in this time.',
  average: (average, most, day) => `Average ${average} per active day · Most ${most} on ${day}`,
  flow: (input, output, cache) => `In ${input} · Out ${output} · Cache ${cache}`,
  others: n => `${n} others`,
  foot: time => `As of ${time} · This computer only · Tokens include cache and subagents`,
  less: 'Less', more: 'More',
  activity: (weeks, days) => `Activity over the last ${weeks} weeks: ${days} active days`,

  settings: 'Settings', closeSettings: 'Close settings', mascot: 'Mascot', colors: 'Colors', language: 'Language',
  hat: 'Hat', outfit: 'Outfit', shoes: 'Shoes', extras: 'Extras', none: 'None',
  mirror: 'The mascot as he is dressed',
  dressHint: 'Click a thing to put it on or take it off · Its color is under Colors',
  calendar: 'Calendar', wheel: 'Color wheel',
  colorHint: 'Drag on the wheel or pick a swatch · The bar below it is brightness',
  standard: 'Default', resetAll: 'Reset all', set: 'set', typeColor: 'Type a color like #338CED.',
  swatches: ['Clay', 'Blue', 'Orange', 'Teal', 'Yellow', 'Pink', 'Green', 'Violet', 'Red'],
  flag: 'Flag', noFlag: 'No flag',
  languageHint: 'For this panel and his greeting · Claude still answers in your language',

  bowOn: 'Bow on.', bowOff: 'Bow off.', bowCommand: "Put the mascot's bow on or take it off",
  panelOpen: 'Usage panel open.', panelFolded: 'Usage panel folded.', panelCommand: "Open or fold the mascot's usage panel",

  modes: {
    idle: 'Ready', sleep: 'Napping', think: 'Thinking', edit: 'Editing', run: 'Running', read: 'Reading', search: 'Searching',
    web: 'On the web', browse: 'Browsing', test: 'Testing', install: 'Installing', git: 'Using git', plan: 'Planning', tool: 'Using a tool',
    hello: 'Hello!', ponder: 'Thinking hard', juggle: 'Subagents', wait: 'Your turn', done: 'Done!', error: 'Oops', poke: 'Hey!', sweep: 'Tidying up', cheer: 'Hooray!',
  },
  pieces: {
    top: 'Top hat', party: 'Party hat', wizard: 'Wizard', crown: 'Crown', cap: 'Cap', beanie: 'Beanie', santa: 'Santa hat', cowboy: 'Cowboy',
    tee: 'T-shirt', sailor: 'Stripes', suit: 'Suit', hoodie: 'Hoodie', overalls: 'Overalls', cape: 'Hero cape', scarf: 'Scarf', sweater: 'Sweater',
    sneakers: 'Sneakers', boots: 'Boots', rain: 'Rain boots', dress: 'Dress shoes', slippers: 'Slippers', skates: 'Skates', socks: 'Socks', elf: 'Elf shoes',
    bow: 'Bow', glasses: 'Glasses', shades: 'Shades', mustache: 'Mustache',
    helmet: 'Space helmet', space: 'Space suit', golden: 'Golden shoes',
    antlers: 'Antlers', stars: 'Star glasses', ears: 'Bunny ears', pumpkin: 'Pumpkin pail',
  },
  play: PLAY_EN,
  feast: FEAST_EN,
  boss: BOSS_EN,
}

export type Language = {
  id: string
  // As its speakers call it, so that they find it whatever is picked now.
  name: string
  // What he says; flags.ts has the letters.
  hello: string
  // Where it is spoken, by the names in flags.ts, the first one his unless changed.
  flags: readonly string[]
  words: Words
}

const ENGLISH: Language = { id: 'en', name: 'English', hello: 'HI!', flags: ['us', 'gb', 'ca', 'ie'], words: EN }
export const LANGUAGES: readonly Language[] = [
  ENGLISH,
  { id: 'de', name: 'Deutsch', hello: 'HALLO!', flags: ['de', 'at', 'ch'], words: DE },
  { id: 'es', name: 'Español', hello: '¡HOLA!', flags: ['es', 'mx', 'ar', 'co'], words: ES },
  { id: 'fr', name: 'Français', hello: 'SALUT!', flags: ['fr', 'be', 'ch', 'ca'], words: FR },
  { id: 'it', name: 'Italiano', hello: 'CIAO!', flags: ['it', 'ch'], words: IT },
  { id: 'pt', name: 'Português', hello: 'OLÁ!', flags: ['br', 'pt'], words: PT },
  { id: 'tr', name: 'Türkçe', hello: 'SELAM!', flags: ['tr'], words: TR },
  { id: 'pl', name: 'Polski', hello: 'HEJ!', flags: ['pl'], words: PL },
]
export const languageOf = (id: string): Language => LANGUAGES.find(one => one.id === id) ?? ENGLISH
