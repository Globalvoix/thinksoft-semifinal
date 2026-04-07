import type { UIMessageStreamWriter, UIMessage } from 'ai'
import type { DataPart } from '../messages/data-parts'
import { tool } from 'ai'
import z from 'zod/v3'
import Exa from 'exa-js'

interface Params {
  writer: UIMessageStreamWriter<UIMessage<never, DataPart>>
}

export const webSearch = ({ writer: _writer }: Params) =>
  tool({
    description:
      'Search the web for up-to-date information, documentation, best practices, APIs, libraries, or any topic relevant to building the application. Use this before generating code when you need to look up specific APIs, find current library versions, research implementation patterns, or verify technical details.',
    inputSchema: z.object({
      query: z
        .string()
        .describe(
          'The search query. Be specific and technical. Examples: "Next.js 15 app router data fetching patterns", "shadcn/ui table component usage", "Stripe payment intent API Node.js"'
        ),
      numResults: z
        .number()
        .min(1)
        .max(5)
        .optional()
        .default(3)
        .describe('Number of results to return (1-5, default 3)'),
    }),
    execute: async ({ query, numResults = 3 }) => {
      const apiKey = process.env.EXA_API_KEY
      if (!apiKey) {
        return 'Web search is not available: EXA_API_KEY environment variable is not set.'
      }

      try {
        const exa = new Exa(apiKey)
        const result = await exa.searchAndContents(query, {
          numResults,
          useAutoprompt: true,
          text: { maxCharacters: 2000 },
        })

        if (!result.results.length) {
          return `No results found for: "${query}"`
        }

        return result.results
          .map(
            (r, i) =>
              `### Result ${i + 1}: ${r.title}\nURL: ${r.url}\n\n${r.text ?? ''}`
          )
          .join('\n\n---\n\n')
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        return `Web search failed: ${message}`
      }
    },
  })
