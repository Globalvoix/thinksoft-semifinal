import { createGatewayProvider } from '@ai-sdk/gateway'
import { createAnthropic } from '@ai-sdk/anthropic'
import { createOpenAI } from '@ai-sdk/openai'
import { Models } from './constants'
import type { JSONValue } from 'ai'
import type { OpenAIResponsesProviderOptions } from '@ai-sdk/openai'
import type { LanguageModelV3 } from '@ai-sdk/provider'

const gateway = createGatewayProvider({
  apiKey: process.env.AI_GATEWAY_API_KEY,
})

const anthropic = createAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface ModelOptions {
  model: LanguageModelV3
  providerOptions?: Record<string, Record<string, JSONValue>>
  headers?: Record<string, string>
}

const ANTHROPIC_MODELS = new Set([
  Models.AnthropicClaudeOpus46,
  Models.AnthropicClaudeSonnet46,
  Models.AnthropicClaudeHaiku45,
  Models.AnthropicClaudeHaiku35,
])


const OPENAI_CODEX_MODELS = new Set([
  Models.OpenAIGPT53Codex,
  Models.OpenAIGPT52Codex,
])

const OPENAI_STANDARD_MODELS = new Set([
  Models.OpenAIGPT51CodexMini,
  Models.OpenAIGPT5Mini,
])

const GOOGLE_MODELS = new Set([
  Models.GoogleGemini25Pro,
  Models.GoogleGemini25Flash,
  Models.GoogleGemini20Flash,
  Models.GoogleGemini3Flash,
])

function stripProvider(modelId: string): string {
  const slash = modelId.indexOf('/')
  return slash !== -1 ? modelId.slice(slash + 1) : modelId
}

function toAnthropicModelId(modelId: string): string {
  return stripProvider(modelId).replace(/\./g, '-')
}

export function getModelOptions(
  modelId: string,
  options?: { reasoningEffort?: 'low' | 'medium' | 'high' }
): ModelOptions {
  if (ANTHROPIC_MODELS.has(modelId as Models)) {
    return {
      model: anthropic(toAnthropicModelId(modelId)),
      headers: { 'anthropic-beta': 'fine-grained-tool-streaming-2025-05-14' },
      providerOptions: {
        anthropic: {
          cacheControl: { type: 'ephemeral' },
        },
      },
    }
  }

  if (OPENAI_CODEX_MODELS.has(modelId as Models)) {
    return {
      model: openai.responses(stripProvider(modelId)),
      providerOptions: {
        openai: {
          include: ['reasoning.encrypted_content'],
          reasoningEffort: options?.reasoningEffort ?? 'low',
          reasoningSummary: 'auto',
          serviceTier: 'priority',
        } satisfies OpenAIResponsesProviderOptions,
      },
    }
  }

  if (OPENAI_STANDARD_MODELS.has(modelId as Models)) {
    return {
      model: openai(stripProvider(modelId)),
    }
  }

  if (GOOGLE_MODELS.has(modelId as Models)) {
    return {
      model: gateway(modelId),
    }
  }

  return {
    model: gateway(modelId),
  }
}

export function getAgentModel(modelId: string): ModelOptions {
  return getModelOptions(modelId)
}
