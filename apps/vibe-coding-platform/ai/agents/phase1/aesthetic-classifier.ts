import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import {
  aestheticClassificationSchema,
  type AestheticClassification,
  type PromptAnalysis,
  type Brief,
} from '../types'

export async function runAestheticClassifier(
  analysis: PromptAnalysis,
  brief: Brief
): Promise<AestheticClassification> {
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.aestheticClassifier),
    schema: aestheticClassificationSchema,
    prompt: `You are the Aesthetic Classifier Agent — the third agent in Phase 1. You make the single most consequential decision in the entire pipeline: what kind of product is this, aesthetically, and what tier of visual ambition is appropriate.

## Aesthetic Families (pick EXACTLY ONE — hybrids produce generic output)
- minimalist-systematic — Vercel/Linear register, grid-driven, systematic, restrained
- brutalist-raw — heavy type, stark contrast, no decoration, raw grid
- editorial-magazine — dominant typography, asymmetric layout, photo-driven
- luxury-refined — restraint, whitespace, understated color, premium materials feel
- technical-terminal — monospace, dense, dark-first, data-forward
- organic-natural — soft curves, earthy palette, irregular geometry
- playful-product — rounded, colorful, approachable, consumer-friendly
- corporate-enterprise — structured, safe, high information density, trust signals
- developer-oss — minimal chrome, code-forward, Vercel/Linear/Neon register
- ai-native — gradient surfaces, glass morphism done right, generative feel
- fintech-data — Bloomberg meets consumer, precision + confidence

## Visual Tiers (this controls which downstream agents fire)
- tier-1-minimal: Tokens, typography, clean components, zero atmosphere. Fast to build. Right for internal tools, MVPs, developer utilities.
  SKIPS: atmosphere agent, animation agent, video agent, sound bindings
- tier-2-polished: Full color system, considered typography, subtle microinteractions, light atmosphere. Right for most SaaS, landing pages, consumer apps.
  SKIPS: video agent, sound bindings, 3D icons
- tier-3-premium: Everything — 3D icons, animated atmosphere, sound design, scroll-driven animations, full motion system. Right for marketing sites, flagship products.
  SKIPS: nothing

## Density Classes
- sparse: generous whitespace, one focal point per screen, Apple-register
- balanced: standard SaaS density, Notion/Linear register
- dense: maximum information per pixel, Bloomberg/Raycast/terminal register

## Motion Personalities
- still: no animation beyond necessary transitions
- purposeful: animation only where it communicates something
- expressive: animation as brand voice

## Signature Element
Pick ONE distinctive design element that makes this product unique:
- A specific typographic treatment on the hero heading
- A distinctive hover behavior on cards
- An unusual grid that breaks the expected layout
- A specific use of negative space
- A color moment — one accent used sparingly
- A scroll behavior that reveals content unexpectedly
This signature element is PROTECTED — it cannot be removed in the critic pass.

## Prompt Analysis
\`\`\`json
${JSON.stringify(analysis, null, 2)}
\`\`\`

## Emotional Brief
\`\`\`json
${JSON.stringify(brief, null, 2)}
\`\`\``,
  })

  return object
}
