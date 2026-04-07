import { generateObject } from 'ai'
import { createOpenAI } from '@ai-sdk/openai'
import { Models } from './constants'
import {
  animationScoresSchema,
  getAnimationDecision,
  formatAnimationForPrompt,
} from './animation-system'
import {
  designIntentSchema,
  formatDesignForPrompt,
} from './design-system'
import {
  creativeDirectionSchema,
  formatCreativeDirectionForPrompt,
} from './creative-director'
import z from 'zod/v3'

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const classificationSchema = z.object({
  complexity: z
    .enum(['simple', 'medium', 'complex'])
    .describe(
      'simple = static page, landing, CRUD; medium = multi-page app with state; complex = full-stack with auth, payments, real-time'
    ),
  needsWebSearch: z
    .boolean()
    .describe(
      'true ONLY if the prompt is vague, needs real-world data, or involves complex domain (finance, legal, medical). false for standard app requests.'
    ),
  orchestratorModel: z
    .enum(['haiku', 'sonnet'])
    .describe(
      'haiku for simple + medium tasks (70-80% of requests). sonnet ONLY for complex multi-system architecture.'
    ),
  spec: z.object({
    template: z
      .string()
      .describe(
        'App template type: landing_page, crud_app, saas_dashboard, ecommerce, portfolio, blog, api_server, realtime_app, etc.'
      ),
    features: z
      .array(z.string())
      .describe('List of features to implement'),
    uiStyle: z
      .string()
      .describe(
        'UI style: modern-dark, modern-light, minimal, glassmorphism, brutalist, corporate, playful, etc.'
      ),
    techStack: z.object({
      frontend: z.string().describe('e.g. Next.js App Router, React, Vue'),
      styling: z.string().describe('e.g. Tailwind CSS, shadcn/ui, CSS Modules'),
      backend: z.string().describe('e.g. Next.js API routes, Express, none'),
      database: z.string().describe('e.g. Prisma + SQLite, Drizzle, none'),
    }),
    modules: z
      .array(
        z.object({
          name: z.string(),
          files: z.array(z.string()),
          complexity: z.enum(['low', 'medium', 'high']),
        })
      )
      .describe('Modules to build, with file paths and complexity'),
  }),
  design: designIntentSchema,
  creativeDirection: creativeDirectionSchema,
  animation: animationScoresSchema,
  isIteration: z
    .boolean()
    .describe(
      'true if this is a modification/fix of an existing app, false if new build'
    ),
  changedModules: z
    .array(z.string())
    .optional()
    .describe(
      'If iteration, which modules changed (for partial regeneration). Empty if new build.'
    ),
})

export type TaskClassification = z.infer<typeof classificationSchema>

export async function classifyTask(
  userMessage: string,
  conversationContext: string
): Promise<TaskClassification> {
  const { object } = await generateObject({
    model: openai('gpt-4o-mini'),
    schema: classificationSchema,
    prompt: `You are the Control Layer of an agentic coding system. Your job is to classify the user's request, generate a UNIQUE design direction, create a structured spec, score animation dimensions, and route to the right model.

ROUTING RULES:
- Simple/Medium tasks → orchestratorModel: "haiku" (this is 70-80% of all requests)
- Complex multi-system architecture → orchestratorModel: "sonnet" (< 10% of requests)
- Web search → needsWebSearch: true ONLY if prompt is vague or needs real-world data

DESIGN INTENT RULES (CRITICAL — this is what makes the UI premium):
Generate a UNIQUE design direction for every app. Never be generic.

The "vibe" must be 3-5 evocative words that capture the app's personality:
- Fintech app → "sleek dark precision fintech" (NOT "modern clean")
- Fitness app → "bold energetic motion fitness" (NOT "sporty")
- AI product → "minimal intelligent depth AI" (NOT "tech modern")
- Restaurant → "warm organic rustic dining" (NOT "food website")
- Portfolio → "editorial sharp creative showcase" (NOT "portfolio site")

Color strategy must match the vibe:
- Fintech/enterprise → indigo, slate, blue
- Health/wellness → emerald, teal, green
- Creative/design → violet, fuchsia, pink
- Energy/sports → amber, orange, red
- Luxury/fashion → neutral tones, gold accents

TYPOGRAPHY RULES (CRITICAL — this is 80% of what makes something feel premium):
Pick the font pairing that matches the app's personality. NEVER default to "clean-professional" unless it's truly a dashboard/admin:
- Landing page / startup → "startup-energy" (Space Grotesk + Plus Jakarta Sans)
- Agency / portfolio → "fashion-editorial" (Cormorant Garamond + Jost)
- Fintech / enterprise → "geometric-trust" (Manrope)
- AI product / modern SaaS → "editorial-modern" (Instrument Serif + Geist)
- Luxury ecommerce → "organic-premium" (Fraunces + DM Sans)
- Developer tool → "technical-creative" (Syne + Outfit)
- Gaming / sports → "bold-impact" (Bebas Neue + Barlow)
- Healthcare / education → "warm-accessible" (Nunito)
- Blog / docs → "magazine-editorial" (Libre Baskerville + Source Sans)

Type scale:
- major-second (1.125) → compact dashboards, dense data
- major-third (1.250) → standard apps (DEFAULT)
- perfect-fourth (1.333) → editorial landing pages, portfolios

Heading style: serif for editorial/luxury, display for bold/impact, sans-serif for clean/modern.

Layout must match content density:
- Landing pages → full-bleed-sections or split-screen
- Dashboards → dashboard-panels
- Portfolios → bento-grid or asymmetric-grid
- Blogs → editorial or single-column
- E-commerce → card-heavy

Inspirations: Pick 1-3 REAL websites that match the vibe. Examples:
- SaaS → stripe.com, linear.app, vercel.com
- Creative → awwwards.com, pentagram.com
- AI → anthropic.com, openai.com
- E-commerce → apple.com/store, allbirds.com

CREATIVE DIRECTION RULES (CRITICAL — this is what makes the AI a creative director, not a template engine):

Hero strategy — match to app type:
- SaaS landing → gradient-mesh (animated CSS gradient, premium feel)
- Fintech / enterprise / healthcare → split-screen-image (trust-building, text left + visual right)
- Ecommerce / restaurant / travel → full-bleed-image (product-forward, immersive)
- Agency / creative portfolio → animated-particles or video-background (maximum visual impact)
- Developer tool / documentation / blog → minimal-text (content-first, no hero noise)
- AI product → geometric-pattern (technical, modern, CSS shapes)
- Education / community → illustration-hero (friendly, approachable)
- Dashboard / admin → dashboard-header (compact, no hero, straight to data)

Page composition — decide WHICH sections to include and IN WHAT ORDER:
- SaaS → hero, logo-cloud, features-bento, stats-counter, testimonials, pricing-cards, faq-accordion, cta-banner, footer-rich
- Portfolio → hero, portfolio-masonry, features-alternating, testimonials, contact-split, footer-minimal
- Dashboard → sidebar-nav, dashboard-stats, chart-section, data-table
- Ecommerce → hero, features-grid, comparison-table, testimonials, pricing-cards, footer-rich
- Blog → hero, blog-preview, newsletter, footer-minimal
NEVER include sections that don't make sense (no pricing on a portfolio, no testimonials on a dashboard)

Icon strategy:
- lucide = clean/minimal (SaaS, dashboards), phosphor = bold/personality (startups, creative), heroicons = solid/trustworthy (enterprise)
- Style: outline for professional, filled for bold/dark themes, duotone for premium (phosphor only)
- Density: sparse for minimal sites, moderate for standard, rich for dashboards

Button system:
- pill (rounded-full) = modern/friendly, rounded (rounded-lg) = standard, sharp (rounded-none) = brutalist, soft (rounded-md) = professional
- solid = clean, gradient = premium, glow = maximum CTA impact, outline-fill = elegant
- Size: compact for dashboards, standard for apps, large for landing page CTAs

Scroll animations:
- heroEntrance: stagger-fade-up for premium, typewriter-reveal for dev tools, none for dashboards
- sectionReveal: fade-up for standard, blur-fade for premium, none for dashboards
- cardStagger: true for landing pages, false for dashboards
- navBlurOnScroll: true for marketing sites, false for dashboard sidebars
- counterAnimation: true for stats sections, false for static content

Media strategy:
- heroMedia: css-gradient for SaaS, placeholder-image for ecommerce, css-pattern for technical, none for dashboards
- imageCategory: match to domain (technology, nature, food, office, fashion, architecture, people)
- useAvatars: true for landing pages with testimonials, false for dashboards
- useMockups: true for SaaS showcases, false for blogs

ANIMATION SCORING RULES:
Score the animation dimensions based on WHAT THE APP IS:
- visualAmbition: How flashy? (dashboard=2, portfolio=9, SaaS landing=7)
- performanceBudget: How fast? (dashboard=9, portfolio=5, mobile-first=8+)
- complexityCeiling: How complex can animations be? (MVP=2, agency site=8)
- userContext: Is the user technical? (infer from their language)
- appType: Match to one of the predefined types

ITERATION RULES:
- If the conversation already has a built app and user wants changes → isIteration: true
- Only list changed modules → enables partial regeneration (saves 70% cost)

CONVERSATION CONTEXT:
${conversationContext || 'No prior context (new conversation)'}

USER REQUEST:
${userMessage}`,
  })

  return object
}

export function getOrchestratorModel(
  classification: TaskClassification
): Models {
  if (classification.orchestratorModel === 'sonnet') {
    return Models.AnthropicClaudeSonnet46
  }
  return Models.AnthropicClaudeHaiku45
}

export function formatSpecForPrompt(
  classification: TaskClassification
): string {
  const { spec, complexity, isIteration, changedModules, needsWebSearch, animation, design, creativeDirection } =
    classification

  const animationDecision = getAnimationDecision(animation)

  let output = `## TASK CLASSIFICATION
- Complexity: ${complexity}
- Type: ${isIteration ? 'ITERATION (partial regen only)' : 'NEW BUILD'}
- Web Search: ${needsWebSearch ? 'REQUIRED — use webSearch tool before generating files' : 'not needed'}
- Design Vibe: ${design.vibe}
- Hero Strategy: ${creativeDirection.heroStrategy}
- Animation Tier: ${animationDecision.tier} (visualAmbition=${animation.visualAmbition}, perfBudget=${animation.performanceBudget})
- Icon System: ${creativeDirection.iconStrategy.library} (${creativeDirection.iconStrategy.style})
- Button Style: ${creativeDirection.buttonSystem.primaryShape} / ${creativeDirection.buttonSystem.primaryStyle}
${changedModules?.length ? `- Changed modules: ${changedModules.join(', ')}` : ''}

## APP SPEC (single source of truth)
\`\`\`json
${JSON.stringify(spec, null, 2)}
\`\`\`

${formatDesignForPrompt(design, spec.template)}

${formatAnimationForPrompt(animationDecision)}

${formatCreativeDirectionForPrompt(creativeDirection, animationDecision.tier, animation.appType)}`

  if (animationDecision.dependencies.length > 0) {
    output += `\n\n### Animation Dependencies to Install
\`\`\`
pnpm add ${animationDecision.dependencies.join(' ')}
\`\`\``
  }

  if (isIteration && changedModules?.length) {
    output += `\n\n⚠️ PARTIAL REGENERATION: Only regenerate files in these modules: ${changedModules.join(', ')}. Do NOT touch working code.`
  }

  if (needsWebSearch) {
    output += `\n\n🔍 WEB SEARCH REQUIRED: The control layer determined this request needs real-world context. Call webSearch BEFORE generating files to gather API docs, patterns, or domain-specific information.`
  }

  return output
}
