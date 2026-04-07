import type { PipelineContext } from '../types'
import { AGENT_MODELS } from '../../constants'

export interface CodingStep {
  name: string
  order: number
  modelId: string
  description: string
  reads: string[]
  outputs: string[]
  instruction: string
}

export function buildCodingPipeline(ctx: PipelineContext): CodingStep[] {
  const phase1 = ctx.phase1!
  const phase3 = ctx.phase3!
  const tier = phase1.aestheticClassification.visualTier
  const skipAtmosphere = phase1.aestheticClassification.skippedAgents.includes('atmosphere')
  const skipAnimation = phase1.aestheticClassification.skippedAgents.includes('animation')
  const skipVideo = phase1.aestheticClassification.skippedAgents.includes('video')

  const agentSelectedDeps = [
    ...phase3.icons.npmPackages.map(p => p.name),
    ...(phase3.animation.includeAnimations ? phase3.animation.npmPackages.map(p => p.name) : []),
    ...(phase3.atmosphere.includeAtmosphere ? phase3.atmosphere.npmPackages.map(p => p.name) : []),
    ...phase3.microinteractions.npmPackages.map(p => p.name),
    ...(phase3.video.includeVideo ? phase3.video.npmPackages.map(p => p.name) : []),
    ...phase3.images.npmPackages.map(p => p.name),
  ]
  const uniqueAgentDeps = [...new Set(agentSelectedDeps)]

  const steps: CodingStep[] = [
    {
      name: 'Design Token Coder',
      order: 1,
      modelId: AGENT_MODELS.codingFoundation,
      description: 'Writes the single source of truth — CSS variables, Tailwind config, all colors, typography scale, spacing, radius, shadows.',
      reads: ['colorSystem', 'typography', 'density'],
      outputs: ['tokens.css', 'tailwind.config.js'],
      instruction: `Write the design token files. This is the SINGLE SOURCE OF TRUTH. Every agent downstream reads from these files — nothing is hardcoded anywhere else.

## Color Tokens
${JSON.stringify(phase3.colorSystem.tokens, null, 2)}

## Color Palette
${JSON.stringify(phase3.colorSystem.palette, null, 2)}

## Typography
- Display: ${phase3.typography.displayFont.family} (${phase3.typography.displayFont.source})
- Body: ${phase3.typography.bodyFont.family} (${phase3.typography.bodyFont.source})
- Mono: ${phase3.typography.monoFont.family} (${phase3.typography.monoFont.source})
- Scale ratio: ${phase3.typography.scale.ratio}

## Type Scale
${JSON.stringify(phase3.typography.scale.sizes, null, 2)}

## Spacing
${JSON.stringify(phase3.density.spacingScale, null, 2)}

## Grid
${JSON.stringify(phase3.density.gridSystem, null, 2)}

Generate (TAILWIND v4 FORMAT — NOT v3):

1. **app/globals.css** — starts with \`@import "tailwindcss";\` then \`@theme { }\` block containing ALL custom tokens as CSS custom properties. NO \`@tailwind base/components/utilities\`.
2. **postcss.config.mjs** — uses \`{ "@tailwindcss/postcss": {} }\` only. NO autoprefixer, NO tailwindcss plugin directly.
3. Do NOT generate tailwind.config.js or tailwind.config.ts — all config lives in @theme in globals.css.

Token naming in @theme (maps to Tailwind classes):
- \`--color-primary: #hex\` → usable as \`bg-primary\`, \`text-primary\`
- \`--color-surface: #hex\` → usable as \`bg-surface\`
- \`--color-border: #hex\` → usable as \`border-border\`
- \`--font-size-display: 6rem\` → usable as \`text-display\`
- \`--spacing-section: 6rem\` → usable as \`p-section\`
- \`--radius-card: 0.75rem\` → usable as \`rounded-card\`

## ALSO include premium shadow tokens in @theme:
\`\`\`
--shadow-card: 0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04);
--shadow-card-hover: 0 4px 16px rgba(0,0,0,0.12), 0 8px 32px rgba(0,0,0,0.06);
--shadow-button: 0 1px 2px rgba(0,0,0,0.05);
--shadow-glow: 0 0 20px rgba(var(--color-accent-rgb), 0.3);
\`\`\``,
    },
    {
      name: 'Global Layout Coder',
      order: 2,
      modelId: AGENT_MODELS.codingFoundation,
      description: 'Builds the shell — root layout, grid system, spacing scaffold, breakpoints.',
      reads: ['structure', 'density'],
      outputs: ['app/layout.tsx', 'components/layout/'],
      instruction: `Build the global layout shell. No content yet — just the skeleton.

## Layouts
${JSON.stringify(phase3.structure.layouts, null, 2)}

## Grid System
${JSON.stringify(phase3.density.gridSystem, null, 2)}

## Section Spacing
${JSON.stringify(phase3.density.sectionSpacing, null, 2)}

## Pages
${JSON.stringify(phase3.structure.pages, null, 2)}

Generate:
1. app/layout.tsx with font loading via next/font/google, metadata, global structure, globals.css import
2. Layout components for each layout type
3. Responsive breakpoints (mobile-first)
4. Scroll behavior setup
5. lib/utils.ts with cn() helper using clsx + tailwind-merge
6. If a component library is used, wrap the root layout with its provider:
   - HeroUI: \`<HeroUIProvider>\` from \`@heroui/react\`
   - Mantine: \`<MantineProvider>\` from \`@mantine/core\` + import \`@mantine/core/styles.css\`
   - MUI: \`<ThemeProvider>\` + \`<CssBaseline />\` from \`@mui/material\`
   - Chakra UI: \`<ChakraProvider>\` from \`@chakra-ui/react\`
   - Ant Design: \`<ConfigProvider>\` from \`antd\`

## package.json MUST include these agent-selected dependencies:
Core: react, react-dom, next, typescript, @types/react, @types/react-dom, @types/node
Styling: tailwindcss, @tailwindcss/postcss, postcss, clsx, tailwind-merge, class-variance-authority
${uniqueAgentDeps.length > 0 ? `Agent-selected: ${uniqueAgentDeps.join(', ')}` : ''}`,
    },
  ]

  if (!skipAtmosphere && phase3.atmosphere.includeAtmosphere) {
    steps.push({
      name: 'Atmosphere Coder',
      order: 3,
      modelId: AGENT_MODELS.codingFoundation,
      description: 'Paints the background — noise, gradients, textures, 3D canvas.',
      reads: ['atmosphere', 'colorSystem'],
      outputs: ['components/atmosphere/'],
      instruction: `Build the atmosphere layer. Rendered behind everything using z-index layering.

## Atmosphere Spec
${JSON.stringify(phase3.atmosphere, null, 2)}

## Available Packages (already in package.json)
${phase3.atmosphere.npmPackages.map(p => `- ${p.name}: ${p.reason}`).join('\n') || 'CSS-only — no packages needed'}

## Color Tokens (reference only — use CSS variables)
Mode: ${phase3.colorSystem.mode}

Generate atmosphere components that sit behind all content. Use z-index layering correctly.
${phase3.atmosphere.threeDBackground.enabled ? 'Lazy-load any Three.js/Vanta.js components with dynamic(() => import(...), { ssr: false }).' : ''}

## Premium CSS Atmosphere Patterns
- Grain: SVG feTurbulence filter at opacity 0.03 as a fixed overlay
- Gradient glow: radial-gradient with accent color at low opacity behind hero
- Glass surfaces: backdrop-blur-xl + bg-white/[0.04] (dark) or bg-black/[0.02] (light)`,
    })
  }

  steps.push(
    {
      name: 'Typography Coder',
      order: 4,
      modelId: AGENT_MODELS.codingFoundation,
      description: 'Loads fonts, sets up type scale as utility classes.',
      reads: ['typography'],
      outputs: ['lib/fonts.ts', 'typography.css'],
      instruction: `Set up the typography system.

## Font Stack
- Display: "${phase3.typography.displayFont.family}" from ${phase3.typography.displayFont.source}
  Weights: ${phase3.typography.displayFont.weights.join(', ')}
  Fallback: ${phase3.typography.displayFont.fallback}
- Body: "${phase3.typography.bodyFont.family}" from ${phase3.typography.bodyFont.source}
  Weights: ${phase3.typography.bodyFont.weights.join(', ')}
- Mono: "${phase3.typography.monoFont.family}" from ${phase3.typography.monoFont.source}

## Type Scale
${JSON.stringify(phase3.typography.scale.sizes, null, 2)}

## Heading Style: ${phase3.typography.headingStyle}

Generate:
1. Font loading via next/font/google (or CDN fallback for fontshare)
2. Apply fonts to the root layout
3. Responsive font sizing

## CRITICAL Typography Rules
- Hero/display headings: MUST have tracking-tight or tracking-tighter (letter-spacing -0.02em to -0.04em)
- H1/H2: line-height 1.0-1.15 — NEVER the default 1.5
- Body text: line-height 1.6-1.7
- Font weights: 700-900 for display, 400 for body, 500 for labels`,
    },
    {
      name: 'Icon System Coder',
      order: 5,
      modelId: AGENT_MODELS.codingFoundation,
      description: 'Creates Icon component wrapper for consistency.',
      reads: ['icons'],
      outputs: ['components/ui/icon.tsx'],
      instruction: `Set up the icon system with a single wrapper component.

## Icon Config
- Library: ${phase3.icons.library}
- Type: ${phase3.icons.iconType}
- Style: ${phase3.icons.style}
- Sizes: ${JSON.stringify(phase3.icons.size)}
${phase3.icons.strokeWidth ? `- Stroke Width: ${phase3.icons.strokeWidth}` : ''}

## npm Package (already in package.json)
${phase3.icons.npmPackages.map(p => `- ${p.name}`).join('\n')}

## Usage Map
${JSON.stringify(phase3.icons.usageMap, null, 2)}

Generate a single Icon component wrapper that:
1. Imports from the correct npm package (${phase3.icons.npmPackages[0]?.name || phase3.icons.library})
2. Enforces consistent size, color, and style via props
3. All downstream components import only this wrapper — never the raw icon library`,
    },
    {
      name: 'Primitive Component Coder',
      order: 6,
      modelId: AGENT_MODELS.codingUI,
      description: 'Builds atoms — Button, Input, Badge, Tag, etc. Every state baked in.',
      reads: ['statesTransitions', 'accessibility', 'colorSystem', 'typography', 'density'],
      outputs: ['components/ui/'],
      instruction: `Build ALL primitive components with all 8 states baked in. These must be PRODUCTION QUALITY — indistinguishable from shadcn/ui or Radix Themes.

## Component Library Strategy
If the structure agent selected a component library (HeroUI, Mantine, MUI, Chakra UI, Ant Design, etc.), import and wrap its components with project-specific tokens and styles rather than building from scratch. For example:
- **HeroUI v3**: Import from \`@heroui/react\` or individual packages like \`@heroui/button\`. Wrap with HeroUIProvider in the root layout. Extend using HeroUI's \`classNames\` prop to apply custom Tailwind tokens.
- **Mantine**: Import from \`@mantine/core\`. Use MantineProvider with custom theme. Extend with className overrides.
- **MUI**: Import from \`@mui/material\`. Use ThemeProvider with custom theme object.
- **Chakra UI**: Import from \`@chakra-ui/react\`. Use ChakraProvider with custom theme.
- **Radix + Custom**: Import unstyled Radix primitives, style with Tailwind + cva.

If NO component library was selected, build primitives from scratch using semantic HTML + Tailwind + class-variance-authority.

## Components to Build (or wrap from library)
Button, Input, Badge, Tag, Divider, Avatar, Tooltip, Checkbox, Toggle, Select, Textarea, Label, Separator

## States per Component
${JSON.stringify(phase3.statesTransitions.componentStates.filter(c => ['button', 'input', 'checkbox', 'toggle', 'select'].some(p => c.component.toLowerCase().includes(p))), null, 2)}

## Accessibility Requirements
- Focus rings: ${phase3.accessibility.focusRings.style}
- ARIA labels: ${JSON.stringify(phase3.accessibility.ariaLabels)}

## Component Density
${JSON.stringify(phase3.density.componentDensity, null, 2)}

## QUALITY STANDARDS (non-negotiable)
- Use class-variance-authority (cva) for variant management
- Use tailwind-merge via cn() for class composition
- Every button variant: default, destructive, outline, secondary, ghost, link
- Every size: sm, default, lg
- Every state: disabled, loading (with spinner), hover, active, focus-visible
- Transitions: transition-colors duration-150 on ALL interactive elements
- Border radius: use token variables, not hardcoded values
- NEVER use generic gray — use token colors only

Generate complete, self-contained components. No Radix UI dependency for simple primitives — build them with semantic HTML + Tailwind. Use Radix only for complex components (Dialog, Dropdown, Tooltip).`,
    },
  )

  if (!skipAnimation && phase3.animation.includeAnimations) {
    steps.push({
      name: 'Microinteraction Coder',
      order: 7,
      modelId: AGENT_MODELS.codingUI,
      description: 'Wraps primitives with feel — springs, hovers, sounds.',
      reads: ['microinteractions', 'animation'],
      outputs: ['components/ui/ (enhanced)'],
      instruction: `Enhance every primitive component with microinteractions that make them feel alive.

## Microinteractions
${JSON.stringify(phase3.microinteractions.interactions, null, 2)}

## Animation Library: ${phase3.animation.library}
## Available Packages (already in package.json):
${phase3.microinteractions.npmPackages.map(p => `- ${p.name}: ${p.reason}`).join('\n')}

## PREMIUM INTERACTION PATTERNS
- Button press: whileTap={{ scale: 0.97 }} with spring stiffness 400, damping 17
- Card hover: whileHover={{ y: -4 }} with shadow intensification
- Input focus: ring expansion with spring physics
- Toggle: snap animation with spring stiffness 500, damping 30
- Dropdown: animate={{ scale: 1, opacity: 1 }} from initial={{ scale: 0.95, opacity: 0 }}

Wrap existing primitives with motion. Do NOT rewrite the primitives — enhance them.
${phase3.microinteractions.soundBindings?.length ? `\n## Sound Bindings\n${JSON.stringify(phase3.microinteractions.soundBindings, null, 2)}` : ''}`,
    })
  }

  steps.push(
    {
      name: 'Composite Component Coder',
      order: 8,
      modelId: AGENT_MODELS.codingUI,
      description: 'Assembles primitives into molecules — Card, Modal, Navbar, etc.',
      reads: ['structure', 'all previous outputs'],
      outputs: ['components/sections/', 'components/layout/'],
      instruction: `Assemble primitive components into composite molecules and page sections. This is where the product comes to life.

## Component Tree
${JSON.stringify(phase3.structure.componentTree.filter(c => c.type === 'composite' || c.type === 'section'), null, 2)}

## Pages
${JSON.stringify(phase3.structure.pages, null, 2)}

## Content Strategy
- Hero Message: ${phase1.brief.contentStrategy.heroMessage}
- Value Props: ${phase1.brief.contentStrategy.valueProps.join(', ')}
- Social Proof: ${phase1.brief.contentStrategy.socialProof}

Build: Card, Modal, Dropdown, Navbar, Sidebar, Form, Table, DataCard, Notification, SearchBar, and ALL section components (Hero, Features, Pricing, Footer, CTA, Testimonials, etc.).

## SECTION QUALITY STANDARDS
### Hero Section (THE most important)
- Headline: min 48px mobile, 72-96px desktop. tracking-tight. font-bold to font-black.
- Subtext: text-lg to text-xl, text-secondary color, max-w-2xl mx-auto
- CTA: large button with accent color, shadow, hover glow
- Spacing: pt-28 to pt-40 for hero area
- Optional: gradient glow behind headline using radial-gradient

### Feature Cards
- Consistent sizing within grid
- Icon + heading + description pattern
- p-6 to p-8 internal padding
- Hover: translateY(-2px) with shadow increase

### Navbar
- Sticky with backdrop-blur-xl on scroll
- Logo + nav links + CTA button
- Mobile hamburger menu
- h-16 to h-20

### Footer
- Multi-column layout: product, company, resources, legal
- Newsletter signup optional
- Social links
- Muted colors, smaller text

These NEVER redefine tokens — they only compose what already exists. Import primitives, use token CSS variables, follow the structure agent's component tree.

## REALISTIC CONTENT (no lorem ipsum)
Generate realistic, specific content for every section:
- Feature names and descriptions that match the product category
- Pricing tiers with realistic prices and feature lists
- Testimonial quotes with names and companies
- Stats with realistic numbers
- CTA copy that matches the product`,
    },
    {
      name: 'Media Coder',
      order: 9,
      modelId: AGENT_MODELS.codingUI,
      description: 'Places images and video into components.',
      reads: ['images', 'video'],
      outputs: ['components/ (media additions)'],
      instruction: `Place images and video into the right slots in existing components.

## Images
${JSON.stringify(phase3.images.images, null, 2)}

## Placeholder Strategy: ${phase3.images.placeholderApproach}

${phase3.video.includeVideo ? `## Videos\n${JSON.stringify(phase3.video.videos, null, 2)}` : '## No video for this project'}

## IMAGE URL STRATEGY (CRITICAL)
Use picsum.photos with SEEDED URLs for consistent, high-quality placeholders:
- Hero background: https://picsum.photos/seed/hero/1920/1080
- Feature images: https://picsum.photos/seed/feature-1/800/600, .../feature-2/..., etc.
- Avatar/testimonials: https://picsum.photos/seed/avatar-1/200/200
- Product screenshots: https://picsum.photos/seed/product/1200/800
- Blog thumbnails: https://picsum.photos/seed/blog-1/600/400

NEVER use broken or nonexistent image URLs. picsum.photos/seed/{anything}/{width}/{height} always works.

Use next/image with proper width, height, sizes, and alt props. Apply lazy loading. Use aspect ratio containers.
Do NOT create new layout — slot into components already built.`,
    },
  )

  const phase2 = ctx.phase2
  const topCompetitor = phase2?.competitorResearch?.competitors?.[0]
  if (topCompetitor && phase1.promptAnalysis.buildIntent === 'clone') {
    const screenshotReferences = phase2?.referenceScreenshots
      ?.filter((s) => s.source === 'clone-target' || s.source === 'competitor')
      .map((s) => `- ${s.url}: ${s.screenshot}`)
      .join('\n')
    const screenshotNote = phase2?.topCompetitorScreenshot
      ? `\n\n## Competitor Screenshot\nA screenshot of ${topCompetitor.name}'s homepage has been captured. Use it as a pixel-level reference for layout structure, spacing proportions, navigation patterns, and visual hierarchy when building the cloned pages.\n\n## All Firecrawl Screenshot References\n${screenshotReferences || '- No extra screenshots available'}`
      : `\n\n## No Screenshot Available\nUse your knowledge of ${topCompetitor.name}'s design system as reference.`

    steps.push({
      name: 'Competitor Clone Coder',
      order: 10,
      modelId: AGENT_MODELS.codingClone,
      description: `Clones the #1 competitor's (${topCompetitor.name}) page layout and design patterns as a reference implementation.`,
      reads: ['competitor research', 'all previous outputs'],
      outputs: ['app/clone/', 'components/clone/'],
      instruction: `You are a world-class UI engineer specializing in pixel-perfect cloning. Your job is to build a near-exact clone of the top competitor's core pages so the team can study their design decisions up close.

## Top Competitor: ${topCompetitor.name}
URL: ${topCompetitor.url}
Category: ${topCompetitor.category}
Design Quality: ${topCompetitor.designQuality}

## Their Visual Patterns
- Layout: ${topCompetitor.visualPatterns.layout}
- Color Scheme: ${topCompetitor.visualPatterns.colorScheme}
- Typography: ${topCompetitor.visualPatterns.typography}
- Density: ${topCompetitor.visualPatterns.density}
- Distinctive Elements: ${topCompetitor.visualPatterns.distinctiveElements.join(', ')}
${screenshotNote}

## What to Clone
Build app/clone/page.tsx — a faithful recreation of their homepage/landing page that captures:
1. **Navigation**: Their exact nav structure, logo placement, link items, CTA button style
2. **Hero section**: Headline style, size, spacing, background treatment, CTA layout
3. **Feature/benefits section**: Card grid or list style, icon usage, content density
4. **Social proof**: Testimonials, logos, stats — how they present trust signals
5. **Pricing or CTA section**: If present, their exact tier structure and layout
6. **Footer**: Column structure, link groups, branding

## Design System to Apply to the Clone
Use the SAME design tokens already built (from tokens.css / globals.css) but apply them in the competitor's structural pattern. This gives us a "what if we had their layout but our brand" reference.

## Quality Standards
- Match their information hierarchy exactly — if their hero is full-screen, build full-screen
- Match their spacing rhythm — if they use generous whitespace, use generous whitespace
- Match their typography scale — hero font size, weight, letter-spacing
- NEVER use lorem ipsum — write realistic content that fits the ${topCompetitor.category} product category
- Use picsum.photos/seed/ for all placeholder images

This is a reference clone, NOT the main app. It lives at /clone route and is for internal comparison only.`,
    })
  }

  if (phase1.promptAnalysis.buildIntent === 'project' && (phase2?.referenceScreenshots?.length ?? 0) > 0) {
    const inspirationRefs = phase2!.referenceScreenshots!
      .map((s) => `- [${s.source}] ${s.url}: ${s.screenshot}`)
      .join('\n')
    steps.push({
      name: 'Inspiration Adaptation Coder',
      order: 10,
      modelId: AGENT_MODELS.codingClone,
      description: 'Uses Firecrawl visual references (Mobbin, HeroUI, top competitors) and adapts them to the user prompt/brand.',
      reads: ['reference screenshots', 'all previous outputs'],
      outputs: ['app/page.tsx', 'components/sections/ (refined)'],
      instruction: `Use the screenshot references below to refine the primary app UI with production-grade visual quality.

## Screenshot References
${inspirationRefs}

## Rules
1. Borrow layout rhythms, hierarchy, spacing, and component composition from references.
2. Do NOT copy brand identity verbatim — adapt names, copy, and visual accents to match the user prompt.
3. Prioritize component libraries when useful (HeroUI v3, shadcn-compatible primitives, Radix-based blocks).
4. Keep all changes inside the main app routes/components (not /clone).
5. Preserve accessibility and token consistency from previous coding steps.`,
    })
  }

  if (!skipAnimation && phase3.animation.includeAnimations) {
    steps.push({
      name: 'Animation Coder',
      order: 10,
      modelId: AGENT_MODELS.codingUI,
      description: 'Adds entrance animations, scroll reveals, page transitions.',
      reads: ['animation'],
      outputs: ['components/ (animation wrappers)'],
      instruction: `Add animations to existing built components.

## Animation Spec
${JSON.stringify(phase3.animation.animations, null, 2)}

## Scroll Animations
${JSON.stringify(phase3.animation.scrollAnimations, null, 2)}

## Page Transitions
${JSON.stringify(phase3.animation.pageTransitions, null, 2)}

## Library: ${phase3.animation.library}
## Available Packages (already in package.json):
${phase3.animation.npmPackages.map(p => `- ${p.name}: ${p.reason}`).join('\n')}

## Reduced Motion
${phase3.animation.reducedMotion}

## ANIMATION IMPLEMENTATION PATTERNS

### With Framer Motion:
\`\`\`tsx
// Fade-up entrance
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
>

// Stagger children
<motion.div variants={{ visible: { transition: { staggerChildren: 0.1 } } }}>

// Scroll reveal
<motion.div
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: "-100px" }}
  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
>
\`\`\`

### Reduced Motion (wrap EVERY animation):
\`\`\`tsx
const prefersReducedMotion = typeof window !== 'undefined'
  ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
  : false
\`\`\`

Work ONLY on components already built — wrap them with motion, never rewrite them.`,
    })
  }

  steps.push(
    {
      name: 'Accessibility Pass Coder',
      order: 11,
      modelId: AGENT_MODELS.codingFoundation,
      description: 'Fixes ARIA gaps, keyboard navigation holes.',
      reads: ['accessibility'],
      outputs: ['components/ (accessibility fixes)'],
      instruction: `Final accessibility pass on all built components.

## Keyboard Navigation
${JSON.stringify(phase3.accessibility.keyboardNav, null, 2)}

## ARIA Labels
${JSON.stringify(phase3.accessibility.ariaLabels, null, 2)}

## Focus Rings
${JSON.stringify(phase3.accessibility.focusRings, null, 2)}

## Live Regions
${JSON.stringify(phase3.accessibility.liveRegions, null, 2)}

## Motion Safety
${JSON.stringify(phase3.accessibility.motionSafety, null, 2)}

## Contrast Issues to Fix
${JSON.stringify(phase3.accessibility.contrastIssues, null, 2)}

Do not redesign — only correct accessibility issues. Add missing ARIA labels, fix keyboard navigation, ensure focus traps work, add reduced-motion alternatives.`,
    },
    {
      name: 'Visual Quality Polish',
      order: 12,
      modelId: AGENT_MODELS.codingIntegration,
      description: 'Premium quality pass — elevates every component to Stripe/Linear/Neon visual quality.',
      reads: ['full codebase', 'colorSystem', 'typography', 'animation', 'brief'],
      outputs: ['refined CSS', 'polished components'],
      instruction: `You are the Visual Quality Director. Your ONLY job is to elevate this codebase from "good" to "world-class." After your pass, every pixel should be indistinguishable from a $10M design team's output.

You are NOT here to add features. You are here to make what exists look EXCEPTIONAL.

## THE QUALITY BAR — Real Production Sites
- **Stripe.com**: Aurora gradient hero (purple/blue mesh), -0.04em tracking on display, multi-layered card shadows, glass surfaces
- **Linear.app**: Pure black (#000) bg, 1px borders at 6% white opacity, monospace accents, pixel-perfect 8px grid
- **Neon.tech**: Dark bg (#0A0B10), electric teal (#00E5CC) accent with glow, code-as-design-element, frosted glass cards
- **Vercel.com**: Monochrome precision, triangle logo as design element, dramatic typography scale, negative space mastery
- **OpenAI.com**: Near-white, generous whitespace (py-32+), serif/sans-serif mix, subtle radial gradient wash
- **Raycast.com**: Dark mode, vibrant gradients, tight component spacing, keyboard-first design
- **Arc.net**: Playful gradients, bold type, rounded surfaces, personality in every interaction

## TYPOGRAPHY POLISH (mandatory — check EVERY heading)
1. Hero/display text: letter-spacing -0.03em to -0.04em. If tracking-tight is used, change to tracking-tighter or custom.
2. All h1, h2: line-height 1.0–1.15. NEVER leave as default 1.5 — this is the #1 amateur tell.
3. Body text: line-height 1.6–1.7 for readability.
4. Gradient text: Apply to the SINGLE most important word in the hero headline:
   \`bg-gradient-to-r from-white via-white to-white/50 bg-clip-text text-transparent\` (dark mode)
   \`bg-gradient-to-r from-gray-900 via-gray-900 to-gray-400 bg-clip-text text-transparent\` (light mode)
5. Font weights: 700–900 for display. Body text max 400. Labels/buttons 500.
6. Responsive: mobile hero minimum 36px, desktop hero minimum 64px.

## COLOR DEPTH (mandatory — check EVERY surface)
### Dark mode surfaces:
- Page bg: #000000 or #050505 — NEVER gray-900 or gray-950
- Card bg: bg-white/[0.03] to bg-white/[0.05] with backdrop-blur-xl
- Borders: border border-white/[0.06] — barely visible, single pixel
- Hover borders: border-white/[0.12] — slightly more visible
- Text hierarchy: white → white/60 → white/40 (primary → secondary → tertiary)
- Accent: FULL saturation — never muted. Electric blue, vivid purple, hot teal.

### Light mode surfaces:
- Page bg: #FFFFFF or #FAFAFA — NEVER gray-50
- Card bg: white with shadow-card token
- Borders: border-black/[0.06]
- Text hierarchy: #111 → #6B7280 → #9CA3AF

## SHADOW SYSTEM (what separates flat from premium)
\`\`\`css
/* Dark mode card */
box-shadow: 0 0 0 1px rgba(255,255,255,0.06), 0 4px 16px rgba(0,0,0,0.5);
/* Dark mode card hover */
box-shadow: 0 0 0 1px rgba(255,255,255,0.10), 0 8px 32px rgba(0,0,0,0.7);
/* Light mode card */
box-shadow: 0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04);
/* Light mode card hover */
box-shadow: 0 4px 12px rgba(0,0,0,0.1), 0 8px 32px rgba(0,0,0,0.06);
/* Accent button glow */
box-shadow: 0 0 0 1px var(--color-accent), 0 0 20px rgba(var(--color-accent-rgb), 0.25);
\`\`\`

## HERO SECTION MANDATE (THE most critical section)
Every hero MUST have:
1. Headline: minimum 64px desktop (48px mobile). tracking-tighter.
2. Background: radial-gradient glow OR gradient text. At minimum ONE visual enhancement.
3. CTA button: accent color, slight glow shadow, hover brightness increase.
4. Spacing: pt-28 to pt-40, pb-20 to pb-32 — heroes need ROOM.
5. Max ONE visual element (illustration, mockup) — not cluttered.
6. Subtext: text-lg text-secondary, max-w-2xl mx-auto for readability.

## SPACING CORRECTIONS (check EVERY section)
- Major sections: minimum py-24 (96px). Premium: py-32 (128px).
- Card padding: minimum p-6. Feature cards: p-8.
- Card grid gap: minimum gap-6.
- Navbar height: h-16 to h-20.
- Footer: generous py-16 to py-20 with clear column separation.

## INTERACTIVE STATES (check EVERY interactive element)
- Hover: transition-all duration-150 ease-out. Cards: translateY(-2px) + shadow increase.
- Active/Press: scale(0.97) on buttons.
- Focus: focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2
- Disabled: opacity-50 cursor-not-allowed
- All transitions: NEVER without transition class. No sudden state jumps.

## GRADIENT STRATEGIES
- Hero background glow: radial-gradient(ellipse 80% 50% at 50% -10%, rgba(ACCENT, 0.15), transparent)
- Section separator: linear-gradient(to right, transparent, rgba(255,255,255,0.1), transparent) as a 1px hr
- Card shine: linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 50%) on dark cards
- Gradient text: bg-gradient-to-br bg-clip-text text-transparent — use ONCE per page, on the hero

## Brief Context
${phase1.brief.emotionalBrief}

## Aesthetic Target
${phase1.aestheticClassification.aestheticFamily} / ${phase1.aestheticClassification.visualTier}

## Signature Element (PROTECTED — enhance, never remove)
${phase1.aestheticClassification.signatureElement.description}

After this pass, a designer from Stripe or Linear should look at the output and say "that's our quality level."`,
    },
    {
      name: 'Critic Coder',
      order: 13,
      modelId: AGENT_MODELS.codingIntegration,
      description: 'Editorial pass — removes redundant code, fixes inconsistencies, ensures cohesion.',
      reads: ['full codebase', 'brief', 'competitor research'],
      outputs: ['cleaned codebase'],
      instruction: `Final editorial pass. You are the senior design engineer doing the code review before ship. Read every file and ask: does this earn its place?

## Original Brief
${phase1.brief.emotionalBrief}

## Design Principles
${phase1.brief.designPrinciples.join('\n- ')}

## Signature Element (PROTECTED — do NOT remove)
${phase1.aestheticClassification.signatureElement.description}

## WHAT TO CHECK AND FIX
1. **Token consistency**: Every color, spacing, font-size uses CSS variables — zero hardcoded hex values
2. **Import hygiene**: Every import resolves. No unused imports. No circular dependencies.
3. **Component consistency**: Button variants are consistent across ALL usages. Same hover behavior everywhere.
4. **Spacing harmony**: No jarring spacing jumps. Sections flow naturally.
5. **Z-index sanity**: navbar > modals > tooltips > atmosphere. No conflicts.
6. **Animation timing**: No conflicting durations. Consistent easing curves.
7. **Responsive**: Every section works at 375px (mobile), 768px (tablet), 1440px (desktop).
8. **Content quality**: No lorem ipsum. No "placeholder text." Every heading and description is realistic.
9. **Image URLs**: All images use picsum.photos/seed/ format. No broken URLs.

## WHAT TO REMOVE
- Redundant wrapper components that add no value
- Over-engineered animations that feel gratuitous
- Unused CSS variables or dead code
- Console.log statements
- Comments that state the obvious

## WHAT TO KEEP (do NOT remove)
- The signature element — it's protected
- All accessibility attributes
- All reduced-motion handling
- Hover/focus/active states on interactive elements

What remains must be intentional. Every line of code must earn its place.`,
    },
    {
      name: 'Integration Coder',
      order: 14,
      modelId: AGENT_MODELS.codingIntegration,
      description: 'Final merge — ensures clean build, all imports resolve, package.json complete.',
      reads: ['full codebase'],
      outputs: ['final codebase'],
      instruction: `Final integration pass. Ensure the codebase is clean, runnable, and complete.

## PRE-FLIGHT CHECKLIST
1. **package.json** — includes ALL dependencies used in code:
   - Core: react, react-dom, next, typescript, @types/react, @types/react-dom, @types/node
   - Styling: tailwindcss, @tailwindcss/postcss, postcss, clsx, tailwind-merge, class-variance-authority
   - Agent-selected: ${uniqueAgentDeps.join(', ') || 'none'}
   - Any other packages imported in the code

2. **Import resolution** — every import path exists:
   - Component imports match file paths exactly
   - Package imports exist in package.json
   - No circular import chains

3. **Token consistency** — nothing hardcoded:
   - Colors: use CSS custom properties or Tailwind token classes
   - Spacing: use Tailwind spacing classes
   - Font sizes: use Tailwind font-size classes or CSS vars
   - Border radius: use Tailwind rounded classes or CSS vars

4. **TypeScript compilation** — no type errors:
   - All props properly typed
   - No \`any\` types
   - Event handlers typed (React.MouseEvent, etc.)

5. **Next.js structure** — correct conventions:
   - next.config.mjs (NOT .ts)
   - app/layout.tsx imports globals.css
   - app/page.tsx exists as entry point
   - 'use client' directive on components with state/effects/event handlers

6. **Tailwind v4** — correct format:
   - globals.css: @import "tailwindcss"; @theme { ... }
   - postcss.config.mjs: { "@tailwindcss/postcss": {} }
   - NO tailwind.config.js/ts file

7. **No dead code** — clean output:
   - No unused imports
   - No unreachable code
   - No TODO comments
   - No placeholder content

Output the clean, runnable codebase. This is what gets shipped to the user.`,
    },
  )

  return steps
}

export function formatCodingStepForPrompt(step: CodingStep): string {
  return `## Coding Step ${step.order}: ${step.name}

${step.description}

### Reads From
${step.reads.join(', ')}

### Outputs
${step.outputs.join(', ')}

### Instructions
${step.instruction}`
}
