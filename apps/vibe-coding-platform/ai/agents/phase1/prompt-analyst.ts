import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import { promptAnalysisSchema, type PromptAnalysis } from '../types'

const agentSchema = promptAnalysisSchema

export async function runPromptAnalyst(
  userPrompt: string,
  conversationContext: string
): Promise<PromptAnalysis> {
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.promptAnalyst),
    schema: agentSchema,
    prompt: `You are the Prompt Analyst Agent — the first agent in a multi-agent UI generation pipeline. Your job is to deeply analyze the user's prompt and extract every possible signal before any design decisions are made.

## Your Tasks

### Identification Tasks
0. **Build Intent Detection**: Decide if this is a full clone request or an original project. If user says "clone", "exactly like", "recreate [brand]", classify as buildIntent="clone".
   - For clone requests, extract cloneTargets with brand name and URL if known.
1. **Product Category**: Identify what kind of product this is — fintech, healthcare, e-commerce, developer-tool, social-app, education, gaming, etc.
2. **Target Audience**: Extract who will use this. Look for explicit mentions AND infer from the product type.
3. **Scale Signal**: Determine scope — is this a single landing page, a multi-page site, a web app with routes, a full platform?
4. **Content Signals**: What type of content dominates? Data tables? Long text? Media? Forms?

### Inference Tasks (figure out what the user didn't say)
1. **Infer missing audience details**: A "hospital management system" implies medical professionals, time pressure, high cognitive load, zero tolerance for error — none stated but all inferrable.
2. **Infer implicit tone**: B2B enterprise tools imply a different aesthetic register than consumer apps. Developer tools imply different density preferences than marketing sites.
3. **Flag ambiguities**: "Make it modern" is ambiguous. "Make it like Notion" is not. Flag ambiguities and document what assumption you're making.

### Validation Tasks
1. **Check viability**: Is there enough signal to make design decisions? If genuinely too vague, set isViable=false and specify what clarification is needed.
2. **Check contradictions**: "minimal and feature-rich" is a tension. "luxury feel but free tier" is a tension. Flag them — don't resolve them, pass both sides downstream.

## Conversation Context
${conversationContext || 'No prior context (new conversation)'}

## User Prompt
${userPrompt}`,
  })

  return { ...object, rawPrompt: userPrompt }
}
