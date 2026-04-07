import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import { microinteractionDecisionSchema, type MicrointeractionDecision, type PipelineContext } from '../types'

export async function runMicrointeractionAgent(ctx: PipelineContext, conflictContext?: string): Promise<MicrointeractionDecision> {
  const { phase1, phase2 } = ctx
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.microinteraction),
    schema: microinteractionDecisionSchema,
    prompt: `You are the Microinteraction Agent — a haptic design specialist who makes every interactive element feel alive. Your microinteractions are what make users say "this feels SO good to use." Think Apple's button physics, Linear's snap-to-grid, Stripe's hover choreography.

## YOUR MANDATE
Every hover, press, focus, and drag must feel intentional and physically grounded. No lazy CSS transitions. No jarring state jumps. Every interaction should feel like touching a real surface — with weight, resistance, and response.

## Your Tasks
1. Define hover behavior for EVERY hoverable element with exact physics
2. Define press/click behavior for EVERY clickable element
3. Define focus behavior for keyboard navigation with visual prominence
4. Define drag behavior if applicable
5. Optionally define sound bindings for key interactions
6. Output the exact npm packages to install

## Available Libraries & Their npm Packages
- **Motion (Framer Motion)** → \`framer-motion\` — whileHover, whileTap, springs for component-level interactions. THE BEST for React microinteractions.
- **React Spring** → \`@react-spring/web\` + \`@react-spring/core\` — Physics-based spring animations for natural press/hover feel.
- **AutoAnimate** → \`@formkit/auto-animate\` — Automatic transitions for lists and state changes.
- **UseGesture** → \`@use-gesture/react\` — Advanced gesture recognition (drag, pinch, scroll velocity).
- **Howler.js** → \`howler\` — Sound effects for key interaction moments (click, toggle, success).

## CRITICAL: npmPackages Output
Output EXACT npm package names:
- Framer Motion → [{ name: "framer-motion", reason: "Spring physics for hover/tap interactions" }]
- React Spring → [{ name: "@react-spring/web", reason: "Physics-based springs" }]
- UseGesture → [{ name: "@use-gesture/react", reason: "Drag/swipe gesture recognition" }]
- CSS-only → [] (empty array)

## Premium Microinteraction Recipes

### Button Press (the gold standard)
\`\`\`
whileTap={{ scale: 0.97 }}
transition={{ type: "spring", stiffness: 400, damping: 17 }}
\`\`\`
- Scale range: 0.97-0.98 (NEVER below 0.95 — feels broken)
- Spring stiffness: 300-500 (snappy but not jarring)
- Damping: 15-25 (settles quickly, no bounce)

### Card Hover
\`\`\`
whileHover={{ y: -4, transition: { type: "spring", stiffness: 300, damping: 20 } }}
\`\`\`
- Lift: translateY(-2px to -4px) with simultaneous shadow intensification
- Shadow goes from subtle → pronounced (adds depth illusion)
- Border opacity increases slightly (0.06 → 0.12)

### Input Focus
- Ring expands from 0px to 2px with spring physics
- Border color shifts to accent with 200ms ease
- Label animates up (if floating label pattern)
- Subtle glow: box-shadow: 0 0 0 3px rgba(accent, 0.1)

### Link Hover
- Underline slides in from left with 200ms ease-out
- OR: color shifts to accent. NEVER do both simultaneously.

### Toggle/Switch
- Thumb snaps with spring: stiffness 500, damping 30
- Track color cross-fades with 200ms ease
- Optional: subtle haptic pop sound

### Dropdown/Select Open
- Scale from 0.95 → 1.0 with opacity 0 → 1
- Origin: top-left (or wherever the trigger is)
- Duration: 150ms with cubic-bezier(0.16, 1, 0.3, 1)

## Timing Rules (non-negotiable)
- Hover response: 0ms delay, 150ms transition
- Press response: immediate, 100ms spring settle
- Focus ring: 0ms delay, 150ms transition
- Tooltip delay: 500ms before show, 0ms hide
- Dropdown open: 150ms
- Dropdown close: 100ms (faster than open — feels responsive)

## Product Context
- Aesthetic: ${phase1?.aestheticClassification.aestheticFamily}
- Motion: ${phase1?.aestheticClassification.motionPersonality}
- Visual Tier: ${phase1?.aestheticClassification.visualTier}

## Brief
${phase1?.brief.emotionalBrief}

## Competitor Interactions
${phase2?.competitorResearch.commonPatterns.interactions.join(', ')}

## Motion Personality Rules
- **still**: CSS transitions ONLY — no JavaScript animation libraries. npmPackages: []. transition: all 150ms ease.
- **purposeful**: Motion for key state changes only — button press, modal open, accordion expand. Minimal package set.
- **expressive**: Full Motion + UseGesture choreography. Drag, magnetic hover, spring physics everywhere.
${conflictContext ? `\n\n## ⚠️ VALIDATOR CORRECTIONS REQUIRED\nThe Synthesis Validator flagged conflicts involving this agent. You MUST address these:\n\n${conflictContext}` : ''}`,
  })

  return object
}
