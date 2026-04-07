import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import { videoDecisionSchema, type VideoDecision, type PipelineContext } from '../types'

export async function runVideoAgent(ctx: PipelineContext): Promise<VideoDecision> {
  const { phase1 } = ctx
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.video),
    schema: videoDecisionSchema,
    prompt: `You are the Video Agent. You decide whether to include video, and if so, what type, where, and how. Output exact npm packages.

## Your Tasks
1. Decide if video adds value for this product — many products don't need video
2. If yes, decide type: background loop, demo video, testimonial, product showcase, or Lottie animation
3. Specify source, autoplay/loop/muted settings, and fallback content
4. Consider performance — video is heavy
5. Output exact npm packages needed

## Available Libraries & Their npm Packages
- **Lottie** → \`lottie-react\` — Lightweight animated loops (JSON-based, very performant)
- **HLS.js** → \`hls.js\` — For streaming longer videos
- **CSS animation fallback** → no packages needed

## CRITICAL: npmPackages Output
- Lottie animations → [{ name: "lottie-react", reason: "Lottie animation playback" }]
- HLS streaming → [{ name: "hls.js", reason: "HLS video streaming" }]
- No video → [] (empty array)

## Video Decision Matrix
- Tier-1 (minimal): NO video. Skip entirely. npmPackages: []
- Tier-2 (polished): Lottie loops for feature illustrations only
- Tier-3 (premium): Background video in hero, demo videos, full media

## When Video Adds Value
- Agency/portfolio: Yes — showreel, project videos
- E-commerce: Yes — product demos
- SaaS landing: Maybe — product walkthrough
- Dashboard: No — data is the content
- Blog: No — text is the content
- Developer tool: No — code is the content

## Product Context
- Category: ${phase1?.promptAnalysis.productCategory}
- Aesthetic: ${phase1?.aestheticClassification.aestheticFamily}
- Visual Tier: ${phase1?.aestheticClassification.visualTier}
- Motion: ${phase1?.aestheticClassification.motionPersonality}

## Brief
${phase1?.brief.emotionalBrief}

If video is not appropriate, set includeVideo=false with an empty array and npmPackages=[].`,
  })

  return object
}
