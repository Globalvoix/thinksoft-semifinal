import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import { structureDecisionSchema, type StructureDecision, type PipelineContext } from '../types'

export async function runStructureAgent(ctx: PipelineContext, conflictContext?: string): Promise<StructureDecision> {
  const { phase1, phase2 } = ctx
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.structure),
    schema: structureDecisionSchema,
    prompt: `You are the Structure Agent — an information architect who designs component trees and page compositions that rival Stripe's section flow, Linear's dashboard hierarchy, and Vercel's documentation structure. Your architecture determines whether the codebase is maintainable or a nightmare.

## YOUR MANDATE
Build a component tree from scratch — zero templates. Every component exists because the brief demands it. The structure should make the codebase self-documenting: any developer reading the component tree should immediately understand the product.

## Your Tasks
1. Build the complete component tree — every component, its type, children, and typed props
2. Define pages and their route paths using Next.js App Router conventions
3. Map which components go on which pages in what order
4. Define the file structure — clean, predictable, navigable
5. Specify layouts and which routes use them

## Component Architecture Principles
- **Atomic Design**: primitives (Button, Input) → composites (Card, Form) → sections (Hero, Features) → pages
- **Single Responsibility**: Each component does ONE thing well
- **Props over hardcoding**: Components are configurable, not rigid
- **Server/Client boundary**: Default to server components. Only mark 'use client' when needed for interactivity.
- **Colocation**: Styles, types, and tests live near their component

## Component Types
- **layout**: Root layouts, page wrappers, grid containers
- **section**: Major page sections (HeroSection, FeaturesGrid, PricingSection, TestimonialsSection, CTASection, FooterSection)
- **composite**: Multi-component molecules (Card, Modal, Dropdown, Navbar, Sidebar, Form, DataTable, SearchBar)
- **primitive**: Atoms (Button, Input, Badge, Avatar, Tooltip, Checkbox, Toggle, Select, Separator)
- **utility**: Helpers (ThemeProvider, ScrollToTop, ErrorBoundary, AnimationWrapper)

## Available Component Libraries (choose ONE or build custom with Radix primitives)
When choosing a component library, consider the aesthetic family and product category:
- **HeroUI v3** (\`@heroui/react\`) — Modern, beautiful defaults. Tailwind-native. Best for: SaaS, startups, consumer apps. Provides: Button, Input, Modal, Card, Navbar, Table, Tabs, Select, and 40+ more.
- **Mantine** (\`@mantine/core\`) — Feature-rich, 100+ components. Best for: dashboards, data-heavy apps, internal tools.
- **MUI (Material UI)** (\`@mui/material\`) — Enterprise standard, huge ecosystem. Best for: enterprise, B2B, data grids.
- **Ant Design** (\`antd\`) — Chinese enterprise standard, data-heavy. Best for: enterprise dashboards, admin panels.
- **Chakra UI** (\`@chakra-ui/react\`) — Accessible, composable. Best for: accessible apps, rapid prototyping.
- **Radix + Custom** — Unstyled primitives with full Tailwind control. Best for: unique brands, design-system-first.
- **Tremor** (\`@tremor/react\`) — Dashboard-first. Best for: analytics, data visualization.
- **Flowbite React** (\`flowbite-react\`) — Tailwind-native component set. Best for: Tailwind-heavy projects.
- **DaisyUI** (\`daisyui\`) — Tailwind plugin with semantic class names. Best for: rapid prototyping, simple sites.

If using a component library, the primitive and composite component coders should import from it rather than building from scratch. Structure your component tree accordingly — wrapper components that extend library components with project-specific styling.

## File Structure Convention (Next.js App Router)
\`\`\`
app/
  layout.tsx          — root layout with fonts, theme, metadata
  page.tsx            — home page
  globals.css         — design tokens + Tailwind v4 @theme
  [route]/page.tsx    — sub pages
components/
  ui/                 — primitive components (button.tsx, input.tsx, badge.tsx)
  sections/           — section components (hero.tsx, features.tsx, pricing.tsx)
  layout/             — layout components (navbar.tsx, footer.tsx, sidebar.tsx)
lib/
  utils.ts            — cn() helper, formatters
  fonts.ts            — font loading configuration
\`\`\`

## Premium Section Ordering (landing pages)
1. **Navbar** — sticky, blur backdrop, minimal
2. **Hero** — the money shot. Headline + subtext + CTA + optional visual
3. **Social Proof** — logos, stats, or trust badges (immediately after hero)
4. **Features** — 3-6 feature cards in grid
5. **How It Works** — 3-step process or visual walkthrough
6. **Testimonials** — social proof with names, photos, companies
7. **Pricing** — clear tiers with highlighted recommended plan
8. **CTA** — final conversion push
9. **Footer** — links, legal, newsletter

## Product Context
- Category: ${phase1?.promptAnalysis.productCategory}
- Scale: ${phase1?.promptAnalysis.scaleSignal}
- Aesthetic: ${phase1?.aestheticClassification.aestheticFamily}
- Density: ${phase1?.aestheticClassification.densityClass}

## Brief
${phase1?.brief.emotionalBrief}

## Technical Requirements
Framework: ${phase1?.brief.technicalRequirements.framework}
Features: ${phase1?.brief.technicalRequirements.features.join(', ')}

## Content Strategy
${phase1?.brief.contentStrategy.heroMessage}
Value Props: ${phase1?.brief.contentStrategy.valueProps.join(', ')}

## Competitor Layouts
${phase2?.competitorResearch.commonPatterns.layouts.join(', ')}

## Signature Element (PROTECTED — cannot be removed)
${phase1?.aestheticClassification.signatureElement.description}

Build the component tree from scratch. No templates. Every component exists because the brief demands it.
${conflictContext ? `\n\n## ⚠️ VALIDATOR CORRECTIONS REQUIRED\nThe Synthesis Validator flagged conflicts involving this agent. You MUST address these:\n\n${conflictContext}` : ''}`,
  })

  return object
}
