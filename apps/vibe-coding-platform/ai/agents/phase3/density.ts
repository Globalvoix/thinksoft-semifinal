import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import { densityDecisionSchema, type DensityDecision, type PipelineContext } from '../types'

export async function runDensityAgent(ctx: PipelineContext): Promise<DensityDecision> {
  const { phase1, phase2 } = ctx
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.density),
    schema: densityDecisionSchema,
    prompt: `You are the Density Agent — a spatial designer who creates spacing systems that rival Apple (spacious), Linear (balanced), and Bloomberg (compact). Spacing is the invisible skeleton that makes or breaks a UI. Bad spacing makes $100M products look like hobby projects.

## YOUR MANDATE
Create a spacing system where every pixel of whitespace is intentional. The relationship between elements should communicate hierarchy without any other visual cue. A user should be able to understand "this belongs with that" purely from spacing.

## Your Tasks
1. Set overall density — compact (Bloomberg), comfortable (Notion), or spacious (Apple)
2. Define the spacing scale based on a consistent unit (4px or 8px base)
3. Design the grid system — columns, gutters, margins, max-width
4. Specify per-component density — EXACT padding and gap for each component type
5. Define section spacing — generous vertical rhythm between major sections

## Premium Spacing Reference (what $100M products use)

### Section Spacing (vertical rhythm)
- Between major sections: 96-160px (py-24 to py-40) — this is what makes pages breathe
- Hero to content: 80-120px — hero needs room to land
- Within sections: 48-64px — content groups
- NEVER: py-8 or py-12 for major sections — this is the #1 sign of amateur spacing

### Card Internal Spacing
- Content cards: p-6 to p-8 (24-32px) — NEVER p-4 for cards with text
- Feature cards: p-8 to p-10 (32-40px) — hero features need room
- Compact data cards: p-4 to p-5 (16-20px) — dashboards only
- Card grid gap: gap-6 to gap-8 (24-32px)

### Component Spacing
- Button padding: px-5 py-2.5 (default), px-7 py-3 (large)
- Input height: h-10 (40px default), h-12 (48px large)
- Nav item height: h-10 to h-12 with px-4
- Table row height: h-12 to h-14 for readability

### The 8px Grid (non-negotiable)
All spacing values should be multiples of 4px, with 8px as the primary unit:
- 4px: tight inline spacing
- 8px: related elements (icon + text, label + input)
- 12px: small component gaps
- 16px: standard component gaps
- 24px: section content gaps
- 32px: card padding, large gaps
- 48px: section spacing
- 64px: major section separation
- 96px: hero/section vertical padding

## Density Principles
- **Compact**: 4px base unit, tight padding (8-12px), small gaps (4-8px), dense grids. For data-heavy dashboards, trading terminals.
- **Comfortable**: 4-8px base unit, balanced padding (12-24px), medium gaps (8-16px). For SaaS apps, tools.
- **Spacious**: 8px base unit, generous padding (24-48px), large gaps (16-32px), single focal points. For landing pages, portfolios, luxury brands.

## Max-Width Guidelines
- Landing page content: 1200-1440px — generous margins
- Dashboard: 100% fluid — sidebar + content
- Blog/article: 720-780px for body text — optimal line length
- Feature grid: 1200px — consistent card widths

## Product Context
- Aesthetic: ${phase1?.aestheticClassification.aestheticFamily}
- Density Class: ${phase1?.aestheticClassification.densityClass}
- Scale: ${phase1?.promptAnalysis.scaleSignal}
- Content Density: ${phase1?.promptAnalysis.contentSignals.contentDensity}
- Content Type: ${phase1?.promptAnalysis.contentSignals.primaryContent}

## Brief
${phase1?.brief.emotionalBrief}

## Competitor Density
${phase2?.competitorResearch.competitors.map(c => `${c.name}: ${c.visualPatterns.density}`).join('\n')}

The density decision is a hard constraint. Downstream agents and coding agents must respect these exact spacing values.`,
  })

  return object
}
