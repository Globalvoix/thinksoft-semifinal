import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import {
  userPsychologySchema,
  type UserPsychology,
  type PromptAnalysis,
  type Brief,
} from '../types'

export async function runUserPsychology(
  analysis: PromptAnalysis,
  brief: Brief
): Promise<UserPsychology> {
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.userPsychology),
    schema: userPsychologySchema,
    prompt: `You are the User Psychology Agent. You map the audience's mental state, identify trust signals needed, and understand the anxiety-confidence spectrum for this product.

## Your Tasks
1. Map the user's mental model — what are they trying to accomplish, what's their cognitive load, when do they visit, what emotional state are they in?
2. Identify trust signals — what does this audience need to see to feel safe/confident?
3. Map anxiety points — what might make users hesitate, and how to mitigate through design?
4. Understand conversion psychology — what motivates action and what creates barriers?

## Target Audience
Primary: ${analysis.targetAudience.primary}
Demographics: ${analysis.targetAudience.demographics}
Mental State: ${analysis.targetAudience.mentalState}
Inferred Details: ${analysis.targetAudience.inferredDetails}

## Product Category: ${analysis.productCategory}
## Content Model: ${analysis.contentSignals.interactionModel}
## Inferred Tone: ${analysis.inferredTone}

## Brief
${brief.emotionalBrief}

## Design Principles
${brief.designPrinciples.join('\n- ')}

Think deeply about the psychology of someone using this type of product. What are their fears? What gives them confidence? How does the visual design influence their trust and willingness to engage?`,
  })

  return object
}
