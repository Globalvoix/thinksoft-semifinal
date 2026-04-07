import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import { briefSchema, type Brief, type PromptAnalysis } from '../types'

export async function runBriefOptimizer(
  analysis: PromptAnalysis
): Promise<Brief> {
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.briefOptimizer),
    schema: briefSchema,
    prompt: `You are the Brief Optimizer Agent — the second agent in a multi-agent UI generation pipeline. You take the structured output from the Prompt Analyst and rewrite it into an emotional, actionable design brief.

## Your Job
Transform the raw analysis into a brief that captures the SOUL of this product. Not just what it does — how it should FEEL to use. Every downstream agent (typography, color, animation, etc.) reads this brief to make their decisions.

## Rules
1. The emotional brief should be visceral and specific. Not "clean and modern" — instead "the quiet confidence of a Swiss watch display case, where every element earns its place through precision rather than decoration."
2. Design principles should be actionable constraints, not vague aspirations. Not "user-friendly" — instead "every interaction completes in under 200ms of visual feedback."
3. Technical requirements should be concrete and buildable.
4. Content strategy should specify the actual messaging hierarchy.
5. Constraints should be sharp — what MUST exist and what MUST be avoided.

## Ambiguities from Analysis
${analysis.ambiguities.map(a => `- ${a.element}: Assuming "${a.assumption}" (confidence: ${a.confidence})`).join('\n')}

## Contradictions from Analysis
${analysis.contradictions.map(c => `- ${c.tension}: ${c.sideA} vs ${c.sideB}`).join('\n')}

Resolve these contradictions in the brief. Pick a side or find the synthesis — but never leave the tension unresolved for downstream agents.

## Prompt Analysis Input
\`\`\`json
${JSON.stringify(analysis, null, 2)}
\`\`\``,
  })

  return object
}
