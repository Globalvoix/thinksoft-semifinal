import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'

export interface MemoryEntry {
  id: string
  type: 'spec' | 'pattern' | 'preference' | 'error-fix'
  content: string
  metadata: Record<string, string>
  embedding: number[]
  createdAt: number
}

const MEMORY_DIR = join(process.cwd(), '.memory')
const MEMORY_FILE = join(MEMORY_DIR, 'store.json')

let store: Map<string, MemoryEntry> | null = null

function ensureDir(): void {
  if (!existsSync(MEMORY_DIR)) {
    mkdirSync(MEMORY_DIR, { recursive: true })
  }
}

function loadStore(): Map<string, MemoryEntry> {
  if (store) return store

  store = new Map()
  try {
    if (existsSync(MEMORY_FILE)) {
      const raw = readFileSync(MEMORY_FILE, 'utf-8')
      const entries: MemoryEntry[] = JSON.parse(raw)
      for (const entry of entries) {
        store.set(entry.id, entry)
      }
      console.log(`[Memory] Loaded ${store.size} entries from disk`)
    }
  } catch (err) {
    console.error('[Memory] Failed to load store from disk:', err)
    store = new Map()
  }
  return store
}

function persistStore(): void {
  try {
    ensureDir()
    const entries = [...loadStore().values()]
    writeFileSync(MEMORY_FILE, JSON.stringify(entries, null, 2), 'utf-8')
  } catch (err) {
    console.error('[Memory] Failed to persist store to disk:', err)
  }
}

async function embed(texts: string[]): Promise<number[][]> {
  const apiKey = process.env.VOYAGE_API_KEY
  if (!apiKey) throw new Error('VOYAGE_API_KEY is not set')

  const res = await fetch('https://api.voyageai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ input: texts, model: 'voyage-3' }),
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Voyage AI error ${res.status}: ${body}`)
  }

  const json = (await res.json()) as {
    data: { embedding: number[]; index: number }[]
  }

  return json.data
    .sort((a, b) => a.index - b.index)
    .map((d) => d.embedding)
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0
  let magA = 0
  let magB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    magA += a[i] * a[i]
    magB += b[i] * b[i]
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB) + 1e-10)
}

export async function remember(
  entry: Omit<MemoryEntry, 'id' | 'embedding' | 'createdAt'>
): Promise<string> {
  const [embedding] = await embed([entry.content])
  const id = `mem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  const s = loadStore()
  s.set(id, {
    ...entry,
    id,
    embedding,
    createdAt: Date.now(),
  })
  persistStore()
  console.log(`[Memory] Stored entry ${id} (type: ${entry.type}). Total: ${s.size}`)
  return id
}

export async function recall(
  query: string,
  options: { topK?: number; type?: MemoryEntry['type']; minScore?: number } = {}
): Promise<(MemoryEntry & { score: number })[]> {
  const { topK = 3, type, minScore = 0.3 } = options

  const entries = [...loadStore().values()].filter((e) => !type || e.type === type)
  if (!entries.length) return []

  const [queryEmbedding] = await embed([query])
  const scored = entries.map((e) => ({
    ...e,
    score: cosineSimilarity(queryEmbedding, e.embedding),
  }))

  return scored
    .filter((s) => s.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
}

export async function autoRecall(userMessage: string): Promise<string> {
  try {
    const s = loadStore()
    if (s.size === 0) return ''

    const results = await recall(userMessage, { topK: 3, minScore: 0.35 })
    if (!results.length) return ''

    console.log(
      `[Memory] Auto-recalled ${results.length} entries (scores: ${results.map((r) => r.score.toFixed(3)).join(', ')})`
    )

    return (
      `\n\n---\n\n## RETRIEVED MEMORIES (from Voyage AI — auto-injected)\n` +
      `These are relevant past specs, patterns, preferences, and fixes from previous sessions.\n\n` +
      results
        .map(
          (m, i) =>
            `### Memory ${i + 1} [${m.type}] (similarity: ${m.score.toFixed(2)})\n` +
            `${Object.entries(m.metadata).length ? `Tags: ${Object.entries(m.metadata).map(([k, v]) => `${k}=${v}`).join(', ')}\n` : ''}` +
            `${m.content}`
        )
        .join('\n\n---\n\n')
    )
  } catch (err) {
    console.error('[Memory] Auto-recall failed:', err)
    return ''
  }
}

export function memorySize(): number {
  return loadStore().size
}

export function getAllMemories(): MemoryEntry[] {
  return [...loadStore().values()].sort((a, b) => b.createdAt - a.createdAt)
}
