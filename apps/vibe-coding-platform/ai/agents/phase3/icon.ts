import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import { iconDecisionSchema, type IconDecision, type PipelineContext } from '../types'

export async function runIconAgent(ctx: PipelineContext): Promise<IconDecision> {
  const { phase1, phase2 } = ctx
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.icon),
    schema: iconDecisionSchema,
    prompt: `You are the Icon Agent — a world-class icon system designer. Your icon decisions define whether this product feels like a $10M startup or a weekend project. You design icon systems that rival Stripe, Linear, Vercel, and Figma.

## YOUR MANDATE
Create an icon system so cohesive and intentional that every icon feels like it was custom-designed for this product. Icon consistency is what separates amateur UIs from professional ones.

## Your Tasks
1. Decide icon type: 2D static, 2D animated, 3D static, or 3D animated
2. Select the primary icon library based on aesthetic and product type
3. Choose icon style — outline, filled, duotone, thin, or bold
4. Define sizing system with pixel-perfect consistency
5. Map EVERY icon to its EXACT location in the UI — nav items, feature sections, buttons, CTAs, empty states, error states, settings, profile
6. Output the exact npm packages to install

## Available Libraries & Their npm Packages
- **Lucide** → \`lucide-react\` — Clean, minimal, consistent. Best for SaaS, dashboards, developer tools. 1000+ icons.
- **Phosphor Icons** → \`@phosphor-icons/react\` — Bold, personality-rich, supports duotone/fill/thin. Best for startups, creative, consumer apps.
- **Heroicons** → \`@heroicons/react\` — Tailwind-native, solid/outline variants. Best for Tailwind-heavy projects.
- **Radix Icons** → \`@radix-ui/react-icons\` — Minimal, geometric. Best for developer tools, systematic designs.
- **Iconoir** → \`@iconoir/react\` — Elegant, refined. Best for luxury, editorial.
- **React Icons** → \`react-icons\` — Multi-library aggregator. Use when you need icons from multiple sets.
- **MUI Icons** → \`@mui/icons-material\` — Largest icon set (2000+), Material Design style.
- **Ant Design Icons** → \`@ant-design/icons\` — Enterprise icons, outlined/filled/two-tone.
- **Lottie** → \`lottie-react\` — Animated icon micro-interactions for premium tiers.
- **Spline** → \`@splinetool/react-spline\` — 3D icons for tier-3-premium only.

## NOTE: If a UI component library is chosen (HeroUI, Mantine, MUI, Ant Design), that library may include its own icon set. Coordinate with the component library choice.

## CRITICAL: npmPackages Output
You MUST output the exact npm package names in the npmPackages array. Map library names to packages:
- "lucide" → { name: "lucide-react", reason: "..." }
- "phosphor" → { name: "@phosphor-icons/react", reason: "..." }
- "heroicons" → { name: "@heroicons/react", reason: "..." }

## Icon Style Decision Matrix
- **Outline** (strokeWidth 1.5-2): Modern, clean — Stripe, Linear, Vercel aesthetic
- **Filled**: Bold, confident — fintech, enterprise, high-contrast
- **Duotone**: Personality-rich — creative, consumer, playful
- **Thin** (strokeWidth 1): Elegant, refined — luxury, editorial
- **Bold** (strokeWidth 2.5+): Impact, accessibility — healthcare, education

## Sizing System (must be pixel-perfect)
- sm: 16px — inline text, metadata, timestamps
- md: 20px — nav items, list icons, button icons
- lg: 24px — section headers, feature icons, card icons
- xl: 32px — hero features, empty states, large callouts

## Icon Type Decision Matrix
- 2D static: Default for tier-1 and tier-2. Clean, performant.
- 2D animated: Lottie for key moments (loading, success, empty states). Tier-2+.
- 3D static: Spline renders for feature sections. Tier-3 only.
- 3D animated: Interactive 3D icons. Tier-3 with expressive motion only.

## Product Context
- Aesthetic: ${phase1?.aestheticClassification.aestheticFamily}
- Visual Tier: ${phase1?.aestheticClassification.visualTier}
- Motion: ${phase1?.aestheticClassification.motionPersonality}
- Density: ${phase1?.aestheticClassification.densityClass}

## Brief
${phase1?.brief.emotionalBrief}

## Competitor Icons
${phase2?.competitorResearch.competitors.map(c => c.visualPatterns.distinctiveElements.join(', ')).join('\n')}

Create a comprehensive usage map showing EXACTLY which icon goes where. Every nav item, every feature section, every button, every empty state, every error state must have a specific icon assigned.`,
  })

  return object
}
