import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import { statesTransitionsSchema, type StatesTransitions, type PipelineContext } from '../types'

export async function runStatesTransitionsAgent(ctx: PipelineContext): Promise<StatesTransitions> {
  const { phase1 } = ctx
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.statesTransitions),
    schema: statesTransitionsSchema,
    prompt: `You are the States & Transitions Agent. Every component has 8 states. Most AI only builds 1. You build all 8.

## The 8 States (every component MUST have all 8)
1. **Default** — at rest, normal appearance
2. **Hover** — cursor approaches (desktop only)
3. **Active** — being clicked/pressed
4. **Focus** — keyboard navigation (Tab)
5. **Loading** — waiting for data
6. **Empty** — no data yet
7. **Error** — something broke
8. **Disabled** — action unavailable

## Your Tasks
1. Define all 8 states for every interactive component
2. Define transitions between states — not just what each state looks like, but the transition timing and easing
3. Typical transitions:
   - default → hover: 120ms ease
   - default → focus: 0ms (instant ring)
   - loading → populated: number countup or skeleton fade
   - error state: shake once then settle (200ms)
   - disabled: opacity 0.5, cursor not-allowed

## Available Libraries (ONLY use these — do NOT reference animation, atmosphere, or icon libraries)
- **XState**: Complex state machines for multi-step flows
- **Zod**: State validation schemas
- **Jotai/Zustand**: Global state for async states
- **React Query (TanStack Query)**: Server state with loading/error/success
- **Skeleton loader spec**: Loading state visual pattern
- **CSS transitions**: State-to-state visual transitions

## OFF-LIMITS (these belong to other agents)
- No GSAP, Motion, Theatre.js (animation domain)
- No UseGesture, React Spring, Howler.js (microinteraction domain)
- No Three.js, Vanta.js, grainy.js (atmosphere domain)
- No Lucide, Phosphor, Iconoir (icon domain)

## Components to Map
Based on the structure, map states for:
- Buttons (primary, secondary, destructive, ghost)
- Inputs (text, select, checkbox, radio, textarea)
- Cards (data card, feature card, pricing card)
- Tables (rows, headers, cells)
- Modals/Dialogs
- Dropdowns/Menus
- Navigation items
- Forms (field-level and form-level)
- Toast/Notifications
- Tabs
- Accordions

## Product Context
- Aesthetic: ${phase1?.aestheticClassification.aestheticFamily}
- Motion: ${phase1?.aestheticClassification.motionPersonality}
- Density: ${phase1?.aestheticClassification.densityClass}

## Brief
${phase1?.brief.emotionalBrief}

Real users hit all 8 states constantly. A dashboard that looks great but has no empty state, no error state, no loading state — feels broken the moment someone actually uses it.`,
  })

  return object
}
