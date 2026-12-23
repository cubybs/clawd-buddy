// Counts this computer's Claude Code usage from the session logs in
// <config>/projects and prints one line of JSON. Reads metadata only (time,
// model, token counts); no message text is kept, printed or sent anywhere.
//
//   node usage.mjs [cache file]
//
// Logs only ever grow, so they are read in fixed 64 MB blocks and a block that
// is full is counted once: the cache holds its sums, and a later run reads the
// last, still growing block of each log again and nothing else.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Worker, isMainThread, parentPort } from 'node:worker_threads'

const VERSION = 3
const BLOCK = 64 << 20
const CHUNK = 8 << 20
const WORKERS = Math.max(1, Math.min(4, os.cpus().length >> 1))
const NEWLINE = 10
const STAMP = '","timestamp":"'

const dayOf = date => {
  const two = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}

// One block's sums, by local day: messages by hour, and tokens by model.
function countBlock({ file, start, end }) {
  const days = {}
  const seen = new Set()
  const day = date => (days[dayOf(date)] ??= { hours: {}, tokens: {} })

  const line = bytes => {
    const isAssistant = bytes.includes('"type":"assistant"')
    if (!isAssistant && !bytes.includes('"type":"user"')) return
    const at = bytes.lastIndexOf(STAMP)
    if (at < 0) return
    const date = new Date(bytes.toString('latin1', at + STAMP.length, at + STAMP.length + 24))
    if (Number.isNaN(date.getTime())) return

    // A tool's result is a `user` line too, and most of them: told apart
    // before parsing, since one can be many megabytes.
    if (!isAssistant && bytes.includes('"tool_use_id"')) return
    let entry
    try {
      entry = JSON.parse(bytes.toString('utf8'))
    } catch {
      return
    }

    if (entry.type === 'user') {
      // The person's own words, not what the engine wrote in their place.
      if (entry.isMeta || entry.isSidechain || entry.isCompactSummary) return
      day(date).hours[date.getHours()] = (day(date).hours[date.getHours()] ?? 0) + 1
      return
    }

    const message = entry.message
    if (entry.type !== 'assistant' || !message?.usage || message.model === '<synthetic>') return
    // A reply is logged once per part, each part repeating the same usage.
    if (seen.has(message.id)) return
    seen.add(message.id)

    const { usage } = message
    const into = day(date)
    into.hours[date.getHours()] = (into.hours[date.getHours()] ?? 0) + 1
    const sums = (into.tokens[message.model] ??= [0, 0, 0, 0])
    sums[0] += usage.input_tokens ?? 0
    sums[1] += usage.output_tokens ?? 0
    sums[2] += usage.cache_creation_input_tokens ?? 0
    sums[3] += usage.cache_read_input_tokens ?? 0
  }

  const fd = fs.openSync(file, 'r')
  try {
    const buffer = Buffer.allocUnsafe(CHUNK)
    // A line belongs to the block it starts in. One byte early, so that a line
    // starting right at `start` is not taken for the rest of the one before.
    let position = start === 0 ? 0 : start - 1
    let isSkipping = start !== 0
    let carry = []
    for (;;) {
      const size = fs.readSync(fd, buffer, 0, CHUNK, position)
      if (size === 0) return days
      const read = buffer.subarray(0, size)
      let from = 0
      for (let at = read.indexOf(NEWLINE); at >= 0; at = read.indexOf(NEWLINE, from)) {
        if (!isSkipping) line(carry.length > 0 ? Buffer.concat([...carry, read.subarray(from, at)]) : read.subarray(from, at))
        isSkipping = false
        carry = []
        from = at + 1
        if (position + from >= end) return days
      }
      if (from < size && !isSkipping) carry.push(Buffer.from(read.subarray(from)))
      position += size
    }
  } finally {
    fs.closeSync(fd)
  }
}

function findLogs(root) {
  const logs = []
  const walk = (folder, parts) => {
    let entries
    try {
      entries = fs.readdirSync(folder, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const full = path.join(folder, entry.name)
      if (entry.isDirectory()) walk(full, [...parts, entry.name])
      else if (entry.name.endsWith('.jsonl') && parts.length > 0) {
        try {
          // projects/<project>/<session>.jsonl, a subagent's further down.
          const isMain = parts.length === 1
          logs.push({ file: full, isMain, session: isMain ? entry.name.slice(0, -6) : parts[1], size: fs.statSync(full).size })
        } catch {}
      }
    }
  }
  walk(root, [])
  return logs
}

async function count(jobs) {
  const queue = [...jobs].sort((a, b) => b.end - b.start - (a.end - a.start))
  await Promise.all(
    Array.from({ length: Math.min(WORKERS, queue.length) }, () => new Promise((resolve, reject) => {
      const worker = new Worker(new URL(import.meta.url))
      let job
      const next = () => {
        job = queue.shift()
        if (job) worker.postMessage({ file: job.file, start: job.start, end: job.end })
        else void worker.terminate().then(resolve)
      }
      worker.on('message', days => {
        job.days = days
        next()
      })
      worker.on('error', reject)
      next()
    })),
  )
}

async function main() {
  const config = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude')
  const root = path.join(config, 'projects')
  const cacheFile = process.argv[2] ?? path.join(config, 'plugins', 'data', 'clawd-buddy', 'usage-cache.json')

  let cache = {}
  try {
    const held = JSON.parse(fs.readFileSync(cacheFile, 'utf8'))
    if (held.version === VERSION) cache = held.blocks
  } catch {}

  const blocks = []
  for (const log of findLogs(root)) {
    for (let start = 0; start < log.size; start += BLOCK) {
      const end = Math.min(log.size, start + BLOCK)
      blocks.push({ ...log, start, end, key: `${log.file}:${start}`, days: undefined })
    }
  }
  for (const block of blocks) {
    const held = cache[block.key]
    if (held?.end === block.end) block.days = held.days
  }
  const fresh = blocks.filter(block => block.days === undefined)
  if (fresh.length > 0) await count(fresh)

  if (fresh.length > 0) {
    const kept = Object.fromEntries(blocks.map(({ key, end, days }) => [key, { end, days }]))
    fs.mkdirSync(path.dirname(cacheFile), { recursive: true })
    const draft = `${cacheFile}.${process.pid}.tmp`
    fs.writeFileSync(draft, JSON.stringify({ version: VERSION, blocks: kept }))
    fs.renameSync(draft, cacheFile)
  }

  // Tokens count every request, a subagent's too; messages, hours and active
  // days are the person's own sessions.
  const days = {}
  const sessions = new Map()
  for (const block of blocks) {
    for (const [name, from] of Object.entries(block.days)) {
      const into = (days[name] ??= { messages: 0, hours: Array(24).fill(0), tokens: {}, sessions: [] })
      if (block.isMain) {
        for (const [hour, n] of Object.entries(from.hours)) {
          into.hours[hour] += n
          into.messages += n
        }
        if (!sessions.has(block.session)) sessions.set(block.session, sessions.size)
        const id = sessions.get(block.session)
        if (Object.keys(from.hours).length > 0 && !into.sessions.includes(id)) into.sessions.push(id)
      }
      for (const [model, sums] of Object.entries(from.tokens)) {
        const total = (into.tokens[model] ??= [0, 0, 0, 0])
        sums.forEach((n, i) => (total[i] += n))
      }
    }
  }
  const now = new Date()
  const time = [now.getHours(), now.getMinutes()].map(n => String(n).padStart(2, '0')).join(':')
  process.stdout.write(JSON.stringify({ today: dayOf(now), time, days }) + '\n')
}

if (isMainThread) await main()
else parentPort.on('message', job => parentPort.postMessage(countBlock(job)))
