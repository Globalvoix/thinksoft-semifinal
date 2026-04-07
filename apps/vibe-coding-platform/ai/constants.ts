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
  promptAnalyst: Models.GoogleGemini25Flash,
  briefOptimizer: Models.GoogleGemini25Flash,
  aestheticClassifier: Models.GoogleGemini25Flash,
  competitorResearch: Models.GoogleGemini25Flash,
  trendResearch: Models.GoogleGemini25Flash,
  userPsychology: Models.GoogleGemini25Flash,
  typography: Models.GoogleGemini25Flash,
  colorSystem: Models.GoogleGemini25Flash,
  density: Models.GoogleGemini25Flash,
  icon: Models.GoogleGemini25Flash,
  image: Models.GoogleGemini25Flash,
  video: Models.GoogleGemini25Flash,
  atmosphere: Models.GoogleGemini25Flash,
  animation: Models.GoogleGemini25Flash,
  structure: Models.GoogleGemini25Flash,
  microinteraction: Models.GoogleGemini25Flash,
  statesTransitions: Models.GoogleGemini25Flash,
  accessibility: Models.GoogleGemini25Flash,
  synthesisValidator: Models.GoogleGemini25Flash,
  codingFoundation: Models.MoonshotKimiK25,
  codingUI: Models.MoonshotKimiK25,
  codingClone: Models.MoonshotKimiK25,
  codingComponents: Models.MoonshotKimiK25,
  codingIntegration: Models.MoonshotKimiK25,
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
