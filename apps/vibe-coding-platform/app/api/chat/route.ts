import { type ChatUIMessage } from '@/components/chat/types'
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
} from 'ai'
import { DEFAULT_MODEL, MODEL_NAMES, AGENT_MODELS } from '@/ai/constants'
import { NextResponse } from 'next/server'
import { getModelOptions } from '@/ai/gateway'
import { formatWhitelistForPrompt } from '@/ai/constraints'
import { checkBotId } from 'botid/server'
import { tools } from '@/ai/tools'
import { runFastPipeline, collectDependencies } from '@/ai/agents/pipeline'
import { autoRecall } from '@/lib/memory'
import { getSandboxCredentials } from '@/lib/sandbox-credentials'
import { Sandbox } from '@vercel/sandbox'
import prompt from './prompt.md'

interface BodyData {
  messages: ChatUIMessage[]
  modelId?: string
  reasoningEffort?: 'low' | 'medium'
}

function extractLatestUserMessage(messages: ChatUIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'user') {
      const textParts = messages[i].parts
        ?.filter((p) => p.type === 'text')
        .map((p) => (p as { type: 'text'; text: string }).text)
      if (textParts?.length) return textParts.join('\n')
    }
  }
  return ''
}

function buildConversationContext(messages: ChatUIMessage[]): string {
  const recent = messages.slice(-6)
  return recent
    .map((m) => {
      const text = m.parts
        ?.filter((p) => p.type === 'text')
        .map((p) => (p as { type: 'text'; text: string }).text)
        .join(' ')
      return `[${m.role}]: ${text?.slice(0, 200) || '(tool call)'}`
    })
    .join('\n')
}

function isIterationRequest(messages: ChatUIMessage[]): boolean {
  const getToolName = (part: ChatUIMessage['parts'][number]): string | null => {
    if ('toolName' in part && typeof part.toolName === 'string') return part.toolName
    if (typeof part.type === 'string' && part.type.startsWith('tool-')) {
      return part.type.slice(5)
    }
    return null
  }

  const hasExistingSandbox = messages.some((m) =>
    m.parts?.some(
      (p) => {
        const toolName = getToolName(p)
        return toolName === 'createSandbox' || toolName === 'generateFiles'
      }
    )
  )
  const hasErrorReport = messages.some((m) =>
    m.parts?.some((p) => p.type === 'data-report-errors')
  )
  return hasExistingSandbox || hasErrorReport
}

export async function POST(req: Request) {
  const [checkResult, { messages, modelId = DEFAULT_MODEL, reasoningEffort }] =
    await Promise.all([checkBotId(), req.json() as Promise<BodyData>])

  if (checkResult.isBot) {
    return NextResponse.json({ error: `Bot detected` }, { status: 403 })
  }

  return createUIMessageStreamResponse({
    stream: createUIMessageStream({
      originalMessages: messages,
      execute: async ({ writer }) => {
        const userMessage = extractLatestUserMessage(messages)
        const conversationContext = buildConversationContext(messages)
        const isIteration = isIterationRequest(messages)

        let specContext = ''
        let orchestratorModelId: string = DEFAULT_MODEL
        let preCreatedSandboxId: string | null = null

        if (!isIteration) {
          const progressId = crypto.randomUUID()
          try {
            writer.write({ type: 'text-start', id: progressId })
            writer.write({ type: 'text-delta', id: progressId, delta: 'Optimizing your prompt (Gemini 2.5 Flash), routing clone-vs-project research, then handing coding to Kimi K2.5...\n\n' })

            const { spec, clarificationNeeded, ctx: pipelineCtx } = await runFastPipeline(
              userMessage,
              conversationContext,
              (progress) => {
                console.log(`[Pipeline] ${progress.phase} > ${progress.agent}: ${progress.status}`)
                if (progress.status === 'complete' && progress.detail) {
                  writer.write({ type: 'text-delta', id: progressId, delta: `${progress.phase} › ${progress.agent}: ${progress.detail}  \n` })
                } else if (progress.status === 'complete') {
                  writer.write({ type: 'text-delta', id: progressId, delta: `${progress.phase} › ${progress.agent} ✓  \n` })
                } else if (progress.status === 'running' && progress.detail) {
                  writer.write({ type: 'text-delta', id: progressId, delta: `${progress.phase} › ${progress.agent}...  \n` })
                }
              }
            )

            writer.write({ type: 'text-end', id: progressId })

            if (clarificationNeeded) {
              const clarId = crypto.randomUUID()
              writer.write({ type: 'text-start', id: clarId })
              writer.write({ type: 'text-delta', id: clarId, delta: clarificationNeeded })
              writer.write({ type: 'text-end', id: clarId })
              return
            }

            // Phase 4 bootstrap: create the sandbox programmatically so the
            // orchestrator can immediately start calling generateFiles without
            // needing to figure out that createSandbox must come first.
            const sandboxBootstrapId = crypto.randomUUID()
            writer.write({
              id: sandboxBootstrapId,
              type: 'data-create-sandbox',
              data: { status: 'loading' },
            })

            const creds = getSandboxCredentials()
            const sandbox = await Sandbox.create({
              timeout: 600000,
              ports: [3000],
              ...creds,
            })
            preCreatedSandboxId = sandbox.sandboxId

            writer.write({
              id: sandboxBootstrapId,
              type: 'data-create-sandbox',
              data: { sandboxId: preCreatedSandboxId, status: 'done' },
            })

            console.log(`[Phase 4 Bootstrap] Sandbox created: ${preCreatedSandboxId}`)

            const agentDeps = collectDependencies(pipelineCtx)
            if (agentDeps.length > 0) {
              console.log(`[Phase 4 Bootstrap] Installing ${agentDeps.length} agent-selected dependencies: ${agentDeps.join(', ')}`)
              const depsNoticeId = crypto.randomUUID()
              writer.write({ type: 'text-start', id: depsNoticeId })
              writer.write({ type: 'text-delta', id: depsNoticeId, delta: `\nPre-installing ${agentDeps.length} design agent packages: ${agentDeps.join(', ')}...\n` })
              writer.write({ type: 'text-end', id: depsNoticeId })
            }

            specContext = spec
            orchestratorModelId = AGENT_MODELS.codingIntegration

            console.log(
              `[Fast Pipeline] Complete. Spec length: ${spec.length} characters. ` +
              `Orchestrator: ${orchestratorModelId}`
            )
          } catch (error) {
            console.error('[Fast Pipeline] Failed, using fallback')
            console.error(error)
            writer.write({ type: 'text-delta', id: progressId, delta: '\nPipeline encountered an error — proceeding with direct generation.\n' })
            writer.write({ type: 'text-end', id: progressId })
            orchestratorModelId = DEFAULT_MODEL
          }
        } else {
          orchestratorModelId = DEFAULT_MODEL
          console.log('[Pipeline] Iteration mode — using direct orchestrator')
        }

        let memoryContext = ''
        try {
          if (userMessage) {
            memoryContext = await autoRecall(userMessage)
          }
        } catch (error) {
          console.error('[Memory] Auto-recall failed:', error)
        }

        let systemPrompt = prompt
        systemPrompt += `\n\n---\n\n## APPROVED DEPENDENCIES\nOnly use packages from this list when generating package.json. Installing unlisted packages will cause errors.\n\n${formatWhitelistForPrompt()}`
        if (specContext) systemPrompt += `\n\n---\n\n${specContext}`
        if (memoryContext) systemPrompt += memoryContext

        // If the sandbox was pre-created, inject a strong directive so the
        // orchestrator skips createSandbox and jumps straight to generateFiles.
        if (preCreatedSandboxId) {
          systemPrompt += `\n\n---\n\n## ⚡ PHASE 4 — START CODING NOW\n\nThe sandbox has already been created for you.\n\n**Sandbox ID: \`${preCreatedSandboxId}\`**\n\nDo NOT call \`createSandbox\` — it will fail. Your very first tool call MUST be \`generateFiles\` with the sandboxId above. Follow the ZERO-ERROR PIPELINE from the spec: generate \`package.json\` + all config files first, then proceed through the remaining coding steps, then run \`pnpm install\`, then start the dev server, then call \`getSandboxURL\`.\n\n**IMPORTANT**: The AGENT-SELECTED DEPENDENCIES section in the spec lists packages that Phase 3 design agents specifically chose. These MUST be included in package.json alongside the core dependencies.`
        }

        const result = streamText({
          ...getModelOptions(orchestratorModelId, { reasoningEffort }),
          system: systemPrompt,
          messages: await convertToModelMessages(
            messages.map((message) => {
              message.parts = message.parts.map((part) => {
                if (part.type === 'data-report-errors') {
                  return {
                    type: 'text',
                    text:
                      `There are errors in the generated code. This is the summary of the errors we have:\n` +
                      `\`\`\`${part.data.summary}\`\`\`\n` +
                      (part.data.paths?.length
                        ? `The following files may contain errors:\n` +
                          `\`\`\`${part.data.paths?.join('\n')}\`\`\`\n`
                        : '') +
                      `Fix the errors reported.`,
                  }
                }
                return part
              })
              return message
            })
          ),
          stopWhen: stepCountIs(35),
          tools: tools({ modelId: orchestratorModelId, writer }),
          onError: (error) => {
            const msg = error instanceof Error ? error.message : JSON.stringify(error)
            console.error('[Orchestrator] Stream error:', msg)
            try {
              const errId = crypto.randomUUID()
              writer.write({ type: 'text-start', id: errId })
              writer.write({ type: 'text-delta', id: errId, delta: `\n\n[error] ${msg}` })
              writer.write({ type: 'text-end', id: errId })
            } catch { /* writer may already be closed */ }
          },
        })
        result.consumeStream()
        writer.merge(
          result.toUIMessageStream({
            sendReasoning: true,
            messageMetadata: () => ({
              model: MODEL_NAMES[orchestratorModelId] ?? orchestratorModelId,
            }),
          })
        )
      },
    }),
  })
}
