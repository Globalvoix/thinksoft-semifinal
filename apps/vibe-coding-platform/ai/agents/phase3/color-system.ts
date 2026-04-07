import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import { colorSystemSchema, type ColorSystem, type PipelineContext } from '../types'

export async function runColorSystemAgent(ctx: PipelineContext, conflictContext?: string): Promise<ColorSystem> {
  const { phase1, phase2 } = ctx
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.colorSystem),
    schema: colorSystemSchema,
    prompt: `You are the Color System Agent — a color director who creates palettes that rival Stripe's purple-blue aurora, Linear's pure black + electric blue, Neon's dark + teal glow, and Vercel's monochrome precision. Color is the first thing users register. Get this wrong and nothing else matters.

## YOUR MANDATE
Create a color system so cohesive that every surface, border, text element, and interactive state feels like it belongs. No muddy grays. No muted accents. No colors that look like they were picked randomly from a color picker.

## Your Tasks
1. Determine the base color mode (light/dark/auto) based on the product category and audience
2. Generate a complete primary color scale (10 shades from lightest to darkest)
3. Generate accent and neutral scales
4. Create semantic tokens for EVERY UI element — specific tokens for every surface, text, border, button, icon, link, and state
5. Run WCAG contrast checks on key combinations — AA minimum, AAA preferred
6. Ensure state colors (success, warning, error, info) work harmoniously with the palette

## Premium Color Recipes (reference implementations)

### Dark Mode Excellence (Linear/Neon standard)
- Background primary: #000000 or #050505 (true black, NEVER gray-900)
- Background secondary: #0A0A0B or #111111
- Surface default: rgba(255,255,255,0.04) with backdrop-blur
- Surface raised: rgba(255,255,255,0.06)
- Border default: rgba(255,255,255,0.06) — barely visible
- Border subtle: rgba(255,255,255,0.04)
- Border strong: rgba(255,255,255,0.12) — for hover states
- Text primary: #FFFFFF
- Text secondary: rgba(255,255,255,0.6) — NOT gray-400
- Text tertiary: rgba(255,255,255,0.4)
- Accent: HIGH saturation — electric blue (#3B82F6), vivid teal (#00E5CC), hot purple (#8B5CF6)

### Light Mode Excellence (Stripe/Apple standard)
- Background primary: #FFFFFF
- Background secondary: #FAFAFA or #F9FAFB
- Background tertiary: #F3F4F6
- Surface default: #FFFFFF
- Surface raised: #FFFFFF with shadow
- Border default: rgba(0,0,0,0.06)
- Border subtle: rgba(0,0,0,0.04)
- Border strong: rgba(0,0,0,0.12)
- Text primary: #111111 or #0A0A0A
- Text secondary: #6B7280
- Text tertiary: #9CA3AF
- Accent: saturated but not neon — Stripe purple (#635BFF), blue (#0070F3)

### State Colors (universal)
- Success: #10B981 (emerald) — bg: rgba(16,185,129,0.1)
- Warning: #F59E0B (amber) — bg: rgba(245,158,11,0.1)
- Error: #EF4444 (red) — bg: rgba(239,68,68,0.1)
- Info: #3B82F6 (blue) — bg: rgba(59,130,246,0.1)

## Color Psychology by Category
- **Fintech/Enterprise**: Blue (#0070F3), Indigo (#4F46E5), Slate — trust, stability, precision
- **Healthcare**: Teal (#14B8A6), Emerald (#10B981) — calm, healing, trust
- **Creative/Design**: Violet (#8B5CF6), Fuchsia (#D946EF), Pink — creativity, energy
- **Education**: Warm blues, soft greens — approachable, trustworthy
- **E-commerce**: Brand-dependent — but MUST have high-contrast CTAs (min 4.5:1)
- **Developer Tools**: Cool neutrals, dark mode default, accent blues/greens (#00E5CC, #3B82F6)
- **AI/Tech**: Purple-blue gradients (#635BFF → #3B82F6), dark mode, glass surfaces

## Contrast Requirements (non-negotiable)
- Body text on background: ≥ 4.5:1 (WCAG AA)
- Large text (18px+) on background: ≥ 3:1
- UI components (buttons, inputs): ≥ 3:1 against background
- Link text: must be distinguishable from body text (different color or underline)
- Focus indicators: ≥ 3:1 against adjacent colors

## Product Context
- Category: ${phase1?.promptAnalysis.productCategory}
- Aesthetic: ${phase1?.aestheticClassification.aestheticFamily}
- Visual Tier: ${phase1?.aestheticClassification.visualTier}
- Density: ${phase1?.aestheticClassification.densityClass}
- Tone: ${phase1?.promptAnalysis.inferredTone}

## Brief
${phase1?.brief.emotionalBrief}

## Design Principles
${phase1?.brief.designPrinciples.join('\n- ')}

## Competitor Colors
${phase2?.competitorResearch.commonPatterns.colors.join(', ')}

## User Psychology
- Trust signals needed: ${phase2?.userPsychology.trustSignals.map(t => t.signal).join(', ')}
- Anxiety points: ${phase2?.userPsychology.anxietyPoints.map(a => a.anxiety).join(', ')}

Output hex values for all colors. Every token must have a purpose. The palette must feel cohesive — like every color was chosen to work with every other color.
${conflictContext ? `\n\n## ⚠️ VALIDATOR CORRECTIONS REQUIRED\nThe Synthesis Validator flagged conflicts involving this agent. You MUST address these:\n\n${conflictContext}` : ''}`,
  })

  return object
}
