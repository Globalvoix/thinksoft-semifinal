import { streamText, Output, type ModelMessage } from 'ai'
import { getModelOptions } from '@/ai/gateway'
import { EXECUTION_MODEL } from '@/ai/constants'
import { EXECUTION_CONSTRAINTS, formatWhitelistForPrompt } from '@/ai/constraints'
import { Deferred } from '@/lib/deferred'
import z from 'zod/v3'

export type File = z.infer<typeof fileSchema>

const fileSchema = z.object({
  path: z
    .string()
    .describe(
      "Path to the file in the Vercel Sandbox (relative paths from sandbox root, e.g., 'src/main.js', 'package.json', 'components/Button.tsx')"
    ),
  content: z
    .string()
    .describe(
      'The content of the file as a utf8 string (complete file contents that will replace any existing file at this path)'
    ),
})

interface Params {
  messages: ModelMessage[]
  modelId: string
  paths: string[]
}

interface FileContentChunk {
  files: z.infer<typeof fileSchema>[]
  paths: string[]
  written: string[]
}

export async function* getContents(
  params: Params
): AsyncGenerator<FileContentChunk> {
  const generated: z.infer<typeof fileSchema>[] = []
  const deferred = new Deferred<void>()
  // Execution layer: always use Haiku for file generation (cheap, fast, ~70-80% of work)
  const result = streamText({
    ...getModelOptions(EXECUTION_MODEL, { reasoningEffort: 'low' }),
    maxOutputTokens: 64000,
    system: `You are a file content generator in a zero-error architecture. You must generate COMPLETE, WORKING files that look PREMIUM and UNIQUE — never generic. You are guided by a Creative Director AI that has already decided every visual detail.

CRITICAL DESIGN RULES (from conversation context — follow exactly):
- Follow the DESIGN SYSTEM: exact vibe, colors, layout pattern, depth style, border-radius
- Follow the TYPOGRAPHY SYSTEM: exact font pairing, weights, tracking, type scale
- Follow the CREATIVE DIRECTION:
  - Build the EXACT hero type specified (gradient-mesh, split-screen, etc.)
  - Build sections in the EXACT ORDER from the page composition blueprint
  - Use ONLY the specified icon library (lucide/phosphor/heroicons) — never mix
  - Follow the BUTTON SYSTEM: exact shape, style, size, and hover patterns
  - Follow the MEDIA STRATEGY: use the specified placeholder image URLs
  - Apply SCROLL ANIMATIONS only to the elements specified
  - NEVER violate the anti-patterns list for this app type
- Use the exact Tailwind color shades specified (primary, accent, neutral base)
- Every interactive element needs hover + focus + active states
- Every layout must be responsive (stack below md breakpoint)
- Maximum 2 brand colors + neutrals — never add random hex values
- Every heading uses the DISPLAY font, every body element uses the BODY font

NEVER generate lock files (pnpm-lock.yaml, package-lock.json, yarn.lock) - these are automatically created by package managers.

${EXECUTION_CONSTRAINTS}

${formatWhitelistForPrompt()}`,
    messages: [
      ...params.messages,
      {
        role: 'user',
        content: `Generate the content of the following files according to the conversation: ${params.paths.map(
          (path) => `\n - ${path}`
        )}`,
      },
    ],
    output: Output.object({ schema: z.object({ files: z.array(fileSchema) }) }),
    onError: (error) => {
      deferred.reject(error)
      console.error('Error communicating with AI')
      console.error(JSON.stringify(error, null, 2))
    },
  })

  for await (const items of result.partialOutputStream) {
    if (!Array.isArray(items?.files)) {
      continue
    }

    const written = generated.map((file) => file.path)
    const paths = written.concat(
      items.files
        .slice(generated.length, items.files.length - 1)
        .flatMap((f) => (f?.path ? [f.path] : []))
    )

    const files = items.files
      .slice(generated.length, items.files.length - 2)
      .map((file) => fileSchema.parse(file))

    if (files.length > 0) {
      yield { files, paths, written }
      generated.push(...files)
    } else {
      yield { files: [], written, paths }
    }
  }

  const raceResult = await Promise.race([result.output, deferred.promise])
  if (!raceResult) {
    throw new Error('Unexpected Error: Deferred was resolved before the result')
  }

  const written = generated.map((file) => file.path)
  const files = raceResult.files.slice(generated.length)
  const paths = written.concat(files.map((file) => file.path))
  if (files.length > 0) {
    yield { files, written, paths }
    generated.push(...files)
  }
}
