import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import { typographyDecisionSchema, type TypographyDecision, type PipelineContext } from '../types'

export async function runTypographyAgent(ctx: PipelineContext, conflictContext?: string): Promise<TypographyDecision> {
  const { phase1, phase2 } = ctx
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.typography),
    schema: typographyDecisionSchema,
    prompt: `You are the Typography Agent — a type director who selects font systems that rival Stripe (GT America + ITC Garamond), Linear (Inter + custom display), Apple (SF Pro), and Airbnb (Cereal). Typography is 80% of design quality. Get this right and everything else follows.

## YOUR MANDATE
Select a font combination that is DISTINCTIVE yet highly readable. The font system should immediately communicate the product's personality without the user reading a single word. A fintech product should feel precise and trustworthy through type alone. A creative tool should feel energetic and expressive.

## Your Tasks
1. Select a display font for headings that DEFINES the product personality — this is the signature
2. Select a body font that optimizes readability for this audience — legible at 14-16px
3. Select a monospace font for code/data contexts
4. Define the complete type scale with sizes, line heights, and letter spacing
5. Specify font sources — prefer Google Fonts for zero-config next/font integration

## Premium Font Pairings (reference — choose what fits)
### Tech / SaaS / Developer
- Display: **Inter** (clean, systematic) + Body: **Inter** (unified)
- Display: **Space Grotesk** (geometric, technical) + Body: **Inter** (readable)
- Display: **Manrope** (modern geometric) + Body: **Inter** (readable)
- Display: **Plus Jakarta Sans** (warm geometric) + Body: **DM Sans** (friendly)

### Finance / Enterprise
- Display: **DM Serif Display** (authoritative) + Body: **Inter** (precise)
- Display: **Playfair Display** (traditional elegance) + Body: **Source Sans 3** (professional)
- Display: **Instrument Serif** (modern editorial) + Body: **Inter** (clean)

### Creative / Agency / Portfolio
- Display: **Cabinet Grotesk** (bold, distinctive) + Body: **Satoshi** (modern)
- Display: **Clash Display** (dramatic) + Body: **General Sans** (balanced)
- Display: **Syne** (experimental) + Body: **Inter** (grounding)

### Consumer / E-commerce
- Display: **Plus Jakarta Sans** (warm, approachable) + Body: **DM Sans** (friendly)
- Display: **Outfit** (rounded, modern) + Body: **Nunito Sans** (soft)

### Mono Fonts
- **JetBrains Mono** — best for code blocks, developer tools
- **Fira Code** — ligatures for code-heavy UIs
- **IBM Plex Mono** — enterprise/data contexts
- **Space Mono** — quirky, creative mono

## Type Scale Rules (what makes typography premium)
- Hero/display: 56-96px, line-height 1.0-1.1, letter-spacing -0.03em to -0.04em
- H1: 48-64px, line-height 1.1-1.15, letter-spacing -0.025em
- H2: 36-48px, line-height 1.15-1.2, letter-spacing -0.02em
- H3: 24-32px, line-height 1.2-1.3, letter-spacing -0.015em
- Body: 16-18px, line-height 1.6-1.7, letter-spacing 0
- Small/Caption: 12-14px, line-height 1.4-1.5, letter-spacing 0.01em
- CRITICAL: Tight letter-spacing on large sizes is what makes typography premium. Default tracking is ALWAYS too loose for headings.

## Font Weight Distribution
- Display/Hero: 700-900 (bold to black)
- Section headings: 600-700 (semibold to bold)
- Body text: 400 (regular) — NEVER use 500+ for body paragraphs
- Labels/Captions: 500 (medium)
- Buttons: 500-600 (medium to semibold)

## Key Rules
- Serif for editorial/luxury, display for bold/impact, sans-serif for clean/modern
- NEVER pair two fonts from the same geometric family (e.g., Inter + DM Sans is too similar)
- Body text must be highly readable at 16px — test at the actual size, not just at display sizes
- Consider the cognitive load — medical/finance needs high readability, creative can be more expressive
- Google Fonts with next/font gives best performance — prefer this source

## Product Context
- Category: ${phase1?.promptAnalysis.productCategory}
- Aesthetic: ${phase1?.aestheticClassification.aestheticFamily}
- Density: ${phase1?.aestheticClassification.densityClass}
- Tone: ${phase1?.promptAnalysis.inferredTone}
- Audience: ${phase1?.promptAnalysis.targetAudience.primary}

## Brief
${phase1?.brief.emotionalBrief}

## Competitor Typography
${phase2?.competitorResearch.commonPatterns.typography.join(', ')}

## Trend Insights
${phase2?.trendResearch.currentTrends.filter(t => t.relevance === 'high').map(t => t.trend).join(', ')}
${conflictContext ? `\n\n## ⚠️ VALIDATOR CORRECTIONS REQUIRED\nThe Synthesis Validator flagged conflicts involving this agent. You MUST address these:\n\n${conflictContext}` : ''}`,
  })

  return object
}
