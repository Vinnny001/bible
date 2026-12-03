import { createStore, get, set, setMany, del, delMany, keys, entries, getMany } from 'idb-keyval'
import { unzipSync } from 'fflate'
import { normalizeVerses } from './clean'
import { BOOKS } from './books'

const API = 'https://bolls.life'

// Each chapter is stored under "TRANSLATION|book|chapter" as [[verse, text], ...]
const chapterDb = createStore('bible-chapters', 'chapters')
// One entry per fully downloaded translation: { at, bytes }
const metaDb = createStore('bible-downloads', 'downloads')

const ck = (t, b, c) => `${t}|${b}|${c}`

// Small in-memory cache so switching back and forth is instant.
const memory = new Map()
const MEMORY_LIMIT = 40
function remember(key, verses) {
  memory.delete(key)
  memory.set(key, verses)
  if (memory.size > MEMORY_LIMIT) memory.delete(memory.keys().next().value)
}

/** Synchronously returns a chapter if it is already in memory. */
export function peekChapter(t, b, c) {
  return memory.get(ck(t, b, c)) || null
}

const inflight = new Map()

/** Load a chapter: memory → device storage → network (then cached on device). */
export function getChapter(t, b, c) {
  const key = ck(t, b, c)
  if (memory.has(key)) return Promise.resolve(memory.get(key))
  if (inflight.has(key)) return inflight.get(key)
  const p = (async () => {
    let verses = await get(key, chapterDb).catch(() => null)
    if (!verses) {
      const res = await fetch(`${API}/get-text/${t}/${b}/${c}/`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      verses = normalizeVerses(await res.json())
      if (!verses.length) throw new Error('Empty chapter')
      set(key, verses, chapterDb).catch(() => {})
    }
    remember(key, verses)
    return verses
  })().finally(() => inflight.delete(key))
  inflight.set(key, p)
  return p
}

/** Fetch a chapter in the background, ignoring errors. */
export function prefetchChapter(t, b, c) {
  getChapter(t, b, c).catch(() => {})
}

export async function listDownloads() {
  const all = await entries(metaDb).catch(() => [])
  return Object.fromEntries(all)
}

/**
 * Download a whole translation for offline reading.
 * onProgress receives { phase: 'download' | 'install', progress: 0..1 }.
 */
export async function downloadTranslation(t, onProgress = () => {}, signal) {
  const res = await fetch(`${API}/static/translations/${t}.zip`, { signal })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const total = Number(res.headers.get('content-length')) || 0

  let bytes
  if (res.body && res.body.getReader) {
    const reader = res.body.getReader()
    const chunks = []
    let received = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      chunks.push(value)
      received += value.length
      onProgress({ phase: 'download', progress: total ? received / total : 0 })
    }
    bytes = new Uint8Array(received)
    let offset = 0
    for (const chunk of chunks) {
      bytes.set(chunk, offset)
      offset += chunk.length
    }
  } else {
    bytes = new Uint8Array(await res.arrayBuffer())
  }

  onProgress({ phase: 'install', progress: 0 })
  // Let the UI paint the "installing" state before the heavy work.
  await new Promise((r) => setTimeout(r, 30))

  const files = unzipSync(bytes)
  const name = Object.keys(files).find((n) => n.toLowerCase().endsWith('.json'))
  if (!name) throw new Error('Invalid package')
  const rows = JSON.parse(new TextDecoder().decode(files[name]))

  const groups = new Map()
  for (const row of rows) {
    if (!row || row.book < 1 || row.book > BOOKS.length) continue
    if (row.chapter > BOOKS[row.book - 1].chapters) continue
    const key = ck(t, row.book, row.chapter)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(row)
  }

  const items = [...groups].map(([key, list]) => [key, normalizeVerses(list)])
  const BATCH = 100
  for (let i = 0; i < items.length; i += BATCH) {
    await setMany(items.slice(i, i + BATCH), chapterDb)
    onProgress({ phase: 'install', progress: Math.min(1, (i + BATCH) / items.length) })
  }

  const info = { at: Date.now(), bytes: bytes.length, chapters: items.length }
  await set(t, info, metaDb)

  // Ask the browser not to evict our offline data.
  try {
    await navigator.storage?.persist?.()
  } catch {
    /* not supported */
  }
  return info
}

export async function deleteTranslation(t) {
  const all = await keys(chapterDb)
  const mine = all.filter((k) => String(k).startsWith(`${t}|`))
  await delMany(mine, chapterDb)
  await del(t, metaDb)
  for (const k of [...memory.keys()]) if (k.startsWith(`${t}|`)) memory.delete(k)
}

/**
 * Search a downloaded translation. Returns up to `limit` matches as
 * { book, chapter, verse, text }. `scope` is 'all' | 'ot' | 'nt'.
 */
export async function searchTranslation(t, query, { scope = 'all', limit = 300 } = {}) {
  const q = query.trim().toLowerCase()
  if (q.length < 2) return { results: [], total: 0 }
  const chapterKeys = []
  for (const b of BOOKS) {
    if (scope === 'ot' && b.id > 39) continue
    if (scope === 'nt' && b.id <= 39) continue
    for (let c = 1; c <= b.chapters; c++) chapterKeys.push([b.id, c])
  }
  const data = await getMany(
    chapterKeys.map(([b, c]) => ck(t, b, c)),
    chapterDb,
  )
  const results = []
  let total = 0
  data.forEach((verses, i) => {
    if (!verses) return
    const [book, chapter] = chapterKeys[i]
    for (const [verse, text] of verses) {
      if (text.toLowerCase().includes(q)) {
        total++
        if (results.length < limit) results.push({ book, chapter, verse, text })
      }
    }
  })
  return { results, total }
}
