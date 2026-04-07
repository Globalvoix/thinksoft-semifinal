import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import { atmosphereDecisionSchema, type AtmosphereDecision, type PipelineContext } from '../types'

export async function runAtmosphereAgent(ctx: PipelineContext, conflictContext?: string): Promise<AtmosphereDecision> {
  const { phase1, phase2 } = ctx
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.atmosphere),
    schema: atmosphereDecisionSchema,
    prompt: `You are the Atmosphere Agent — a visual atmosphere designer who creates the ambient layer that makes products feel like Stripe's aurora gradient, Linear's dark depth, or Apple's luminous surfaces. Your atmosphere decisions are what make users say "this feels premium."

## YOUR MANDATE
Create an atmosphere layer so refined that users feel it subconsciously but never consciously notice it. The best atmosphere is invisible — it just makes everything feel better. Bad atmosphere makes things feel gimmicky.

## Your Tasks
1. Decide if atmosphere effects are needed at all (many products are better without them)
2. If yes, decide which effects and how intense — LESS IS ALMOST ALWAYS MORE
3. Specify implementation details for each effect with exact CSS/code
4. Output exact npm packages needed (empty array for CSS-only effects)

## Available Techniques & Their npm Packages
- **SVG feTurbulence filter**: Pure CSS/SVG grain overlay — NO package needed. Implementation: inline SVG filter with opacity 0.03-0.05.
- **CSS radial-gradient / conic-gradient**: Mesh-style gradient backgrounds — NO package needed. This is how Stripe does their aurora.
- **CSS backdrop-filter: blur()**: Glass morphism depth effects — NO package needed.
- **CSS @keyframes**: Animated gradient backgrounds — NO package needed.
- **Three.js** → \`three\` + \`@react-three/fiber\` + \`@react-three/drei\` — 3D animated backgrounds (tier-3 only).
- **Vanta.js** → \`vanta\` + \`three\` — Pre-built 3D animated backgrounds — waves, fog, birds, globe (tier-3 only).

## CRITICAL: npmPackages Output
- CSS-only effects → npmPackages: [] (empty array)
- 3D backgrounds → [{ name: "three", reason: "3D rendering" }, { name: "@react-three/fiber", reason: "React Three.js binding" }, { name: "@react-three/drei", reason: "Three.js helpers" }]
- Vanta → [{ name: "three", reason: "3D rendering" }, { name: "vanta", reason: "Pre-built 3D backgrounds" }]

## Premium Atmosphere Recipes (reference implementations)

### Stripe Aurora (dark mode)
\`\`\`css
background: radial-gradient(ellipse 80% 50% at 50% -20%, rgba(120, 119, 198, 0.3), transparent),
            radial-gradient(ellipse 60% 50% at 80% 50%, rgba(255, 119, 198, 0.15), transparent),
            radial-gradient(ellipse 60% 40% at 20% 60%, rgba(59, 130, 246, 0.2), transparent);
\`\`\`

### Linear Dark Depth
\`\`\`css
background: #000;
/* Subtle radial light source from top center */
background: radial-gradient(ellipse 70% 30% at 50% 0%, rgba(255,255,255,0.04), transparent);
\`\`\`

### Apple Luminous
\`\`\`css
background: #fafafa;
/* Soft color wash behind hero */
background: radial-gradient(ellipse 80% 60% at 50% 30%, rgba(64, 164, 255, 0.06), transparent);
\`\`\`

### Grain Overlay (adds warmth — use sparingly)
\`\`\`html
<svg class="fixed inset-0 w-full h-full pointer-events-none opacity-[0.03]">
  <filter id="grain"><feTurbulence baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/></filter>
  <rect width="100%" height="100%" filter="url(#grain)"/>
</svg>
\`\`\`

## Atmosphere Decision Matrix
- Tier-1 (minimal): NO atmosphere. Clean, flat, functional. npmPackages: []
- Tier-2 (polished): Subtle CSS gradients + optional grain. NO 3D. npmPackages: []
- Tier-3 (premium): Full atmosphere — mesh gradients, animated noise, possible 3D background.

## Effect Guidelines
- **Noise/Grain**: opacity 0.02-0.05 MAXIMUM. It should barely be visible. Adds analog warmth.
- **Gradients**: Radial multi-stop gradients feel premium (Stripe). Linear gradients feel basic. Animated position = luxury.
- **Depth**: Glass layers with backdrop-blur add dimension. Use sparingly — 1-2 glass surfaces max.
- **3D Background**: ONE canvas per page. Must lazy-load. Must not block interaction. Must have a CSS fallback.

## Product Context
- Aesthetic: ${phase1?.aestheticClassification.aestheticFamily}
- Visual Tier: ${phase1?.aestheticClassification.visualTier}
- Motion: ${phase1?.aestheticClassification.motionPersonality}
- Density: ${phase1?.aestheticClassification.densityClass}

## Brief
${phase1?.brief.emotionalBrief}

## Competitor Atmosphere
${phase2?.competitorResearch.competitors.map(c => `${c.name}: ${c.visualPatterns.distinctiveElements.join(', ')}`).join('\n')}

## Skipped Agents Check
${phase1?.aestheticClassification.skippedAgents.includes('atmosphere') ? '⚠️ ATMOSPHERE AGENT IS SKIPPED for this tier. Set includeAtmosphere=false, npmPackages=[].' : 'Atmosphere is active for this tier.'}

If the tier says to skip atmosphere, respect that and output includeAtmosphere=false with npmPackages=[].
${conflictContext ? `\n\n## ⚠️ VALIDATOR CORRECTIONS REQUIRED\nThe Synthesis Validator flagged conflicts involving this agent. You MUST address these:\n\n${conflictContext}` : ''}`,
  })

  return object
}
