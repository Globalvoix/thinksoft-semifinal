import type { UIMessageStreamWriter, UIMessage } from 'ai'
import type { DataPart } from '../messages/data-parts'
import { tool } from 'ai'
import z from 'zod/v3'
import { remember, recall, memorySize } from '@/lib/memory'

interface Params {
  writer: UIMessageStreamWriter<UIMessage<never, DataPart>>
}

export const memoryTools = ({ writer: _writer }: Params) => ({
  rememberContext: tool({
    description:
      'Store important context in memory — app specs, UI patterns, user preferences, or successful error fixes. Call this after successfully building an app or resolving a recurring issue so future sessions can reuse the knowledge.',
    inputSchema: z.object({
      type: z
        .enum(['spec', 'pattern', 'preference', 'error-fix'])
        .describe(
          'Category: "spec" = app architecture spec, "pattern" = reusable UI/code pattern, "preference" = user style preference, "error-fix" = a fix that resolved a specific error'
        ),
      content: z
        .string()
        .describe(
          'The full text to store. Be detailed — this will be retrieved verbatim as context.'
        ),
      metadata: z
        .record(z.string())
        .optional()
        .default({})
        .describe(
          'Optional labels, e.g. { framework: "nextjs", feature: "auth" }'
        ),
    }),
    execute: async ({ type, content, metadata = {} }) => {
      try {
        const id = await remember({ type, content, metadata })
        return `Stored in memory (id: ${id}). Total memories: ${memorySize()}.`
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        return `Memory storage failed: ${msg}`
      }
    },
  }),

  recallContext: tool({
    description:
      'Search memory for relevant past context — previous app specs, UI patterns, user preferences, or error fixes — using semantic similarity. Call this at the start of a new app build or when you encounter a recurring problem.',
    inputSchema: z.object({
      query: z
        .string()
        .describe(
          'What to search for. Examples: "Next.js authentication setup", "user prefers dark minimal UI", "Prisma migration error fix"'
        ),
      topK: z
        .number()
        .min(1)
        .max(5)
        .optional()
        .default(3)
        .describe('Number of results to return (1-5)'),
      type: z
        .enum(['spec', 'pattern', 'preference', 'error-fix'])
        .optional()
        .describe('Filter by memory type (optional)'),
    }),
    execute: async ({ query, topK = 3, type }) => {
      try {
        const results = await recall(query, { topK, type })
        if (!results.length) {
          return `No relevant memories found for: "${query}"`
        }
        return results
          .map(
            (m, i) =>
              `### [${i + 1}] ${m.type.toUpperCase()} — ${new Date(m.createdAt).toISOString()}\n${m.content}`
          )
          .join('\n\n---\n\n')
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        return `Memory recall failed: ${msg}`
      }
    },
  }),
})
