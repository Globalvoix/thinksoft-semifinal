export enum Models {
  AnthropicClaudeOpus46 = 'anthropic/claude-opus-4.6',
  AnthropicClaudeSonnet46 = 'anthropic/claude-sonnet-4.6',
  AnthropicClaudeHaiku45 = 'anthropic/claude-haiku-4.5',
  AnthropicClaudeHaiku35 = 'anthropic/claude-3.5-haiku',
  OpenAIGPT53Codex = 'openai/gpt-5.3-codex',
  OpenAIGPT52Codex = 'openai/gpt-5.2-codex',
  OpenAIGPT51CodexMini = 'openai/gpt-5.1-codex-mini',
  OpenAIGPT5Mini = 'openai/gpt-5-mini',
  GoogleGemini25Pro = 'google/gemini-2.5-pro',
  GoogleGemini25Flash = 'google/gemini-2.5-flash',
  GoogleGemini20Flash = 'google/gemini-2.0-flash',
  GoogleGemini3Flash = 'google/gemini-3-flash',
  MoonshotKimiK25 = 'moonshotai/kimi-k2.5',
}

export const EXECUTION_MODEL = Models.AnthropicClaudeHaiku45

export const DEFAULT_MODEL = Models.OpenAIGPT51CodexMini

export const AGENT_MODELS = {
  promptAnalyst: Models.OpenAIGPT51CodexMini,
  briefOptimizer: Models.OpenAIGPT5Mini,
  aestheticClassifier: Models.OpenAIGPT5Mini,
  competitorResearch: Models.OpenAIGPT5Mini,
  trendResearch: Models.OpenAIGPT5Mini,
  userPsychology: Models.OpenAIGPT5Mini,
  typography: Models.OpenAIGPT5Mini,
  colorSystem: Models.OpenAIGPT5Mini,
  density: Models.OpenAIGPT5Mini,
  icon: Models.OpenAIGPT5Mini,
  image: Models.OpenAIGPT5Mini,
  video: Models.OpenAIGPT5Mini,
  atmosphere: Models.OpenAIGPT5Mini,
  animation: Models.OpenAIGPT5Mini,
  structure: Models.OpenAIGPT5Mini,
  microinteraction: Models.OpenAIGPT5Mini,
  statesTransitions: Models.OpenAIGPT5Mini,
  accessibility: Models.OpenAIGPT5Mini,
  synthesisValidator: Models.OpenAIGPT5Mini,
  codingFoundation: Models.AnthropicClaudeHaiku45,
  codingUI: Models.GoogleGemini3Flash,
  codingClone: Models.MoonshotKimiK25,
  codingComponents: Models.AnthropicClaudeHaiku45,
  codingIntegration: Models.AnthropicClaudeHaiku45,
} as const

export const SUPPORTED_MODELS: string[] = [
  Models.AnthropicClaudeOpus46,
  Models.AnthropicClaudeSonnet46,
  Models.AnthropicClaudeHaiku45,
  Models.OpenAIGPT53Codex,
  Models.OpenAIGPT52Codex,
  Models.OpenAIGPT51CodexMini,
  Models.OpenAIGPT5Mini,
  Models.GoogleGemini25Pro,
  Models.GoogleGemini25Flash,
  Models.GoogleGemini20Flash,
  Models.GoogleGemini3Flash,
  Models.MoonshotKimiK25,
  Models.AnthropicClaudeHaiku35,
]

export const MODEL_NAMES: Record<string, string> = {
  [Models.AnthropicClaudeOpus46]: 'Claude Opus 4.6',
  [Models.AnthropicClaudeSonnet46]: 'Claude Sonnet 4.6',
  [Models.AnthropicClaudeHaiku45]: 'Claude Haiku 4.5',
  [Models.OpenAIGPT53Codex]: 'GPT-5.3 Codex',
  [Models.OpenAIGPT52Codex]: 'GPT-5.2 Codex',
  [Models.OpenAIGPT51CodexMini]: 'GPT-5.1 Codex Mini',
  [Models.OpenAIGPT5Mini]: 'GPT-5 Mini',
  [Models.GoogleGemini25Pro]: 'Gemini 2.5 Pro',
  [Models.GoogleGemini25Flash]: 'Gemini 2.5 Flash',
  [Models.GoogleGemini20Flash]: 'Gemini 2.0 Flash',
  [Models.GoogleGemini3Flash]: 'Gemini 3 Flash',
  [Models.MoonshotKimiK25]: 'Kimi K2.5',
  [Models.AnthropicClaudeHaiku35]: 'Claude Haiku 3.5',
}

export const TEST_PROMPTS = [
  'Generate a Next.js app that allows to list and search Pokemons',
  'Create a `golang` server that responds with "Hello World" to any request',
]
