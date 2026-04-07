import z from 'zod/v3'
import type { AnimationTier } from './animation-system'

export const creativeDirectionSchema = z.object({
  heroStrategy: z
    .enum([
      'gradient-mesh',
      'split-screen-image',
      'full-bleed-image',
      'animated-particles',
      'video-background',
      'minimal-text',
      'geometric-pattern',
      'illustration-hero',
      'dashboard-header',
      'none',
    ])
    .describe(
      `Hero section strategy based on app type:
- gradient-mesh → SaaS landing, AI product (animated CSS gradient background, premium feel)
- split-screen-image → Fintech, enterprise, healthcare (text left, visual right, trustworthy)
- full-bleed-image → Ecommerce, restaurant, travel (product-forward, immersive)
- animated-particles → Agency, creative portfolio (Three.js/CSS particles, maximum visual impact)
- video-background → Agency, entertainment, events (ambient looping video/CSS animation fallback)
- minimal-text → Developer tool, documentation, blog (clean, content-first, no hero noise)
- geometric-pattern → Startup, AI product (CSS geometric shapes, modern, technical)
- illustration-hero → Education, healthcare, community (friendly, approachable)
- dashboard-header → Dashboard, admin, CRUD (compact header with breadcrumbs, no hero)
- none → Internal tools, API-only (skip hero entirely)`
    ),
  pageComposition: z
    .array(
      z.enum([
        'hero',
        'logo-cloud',
        'features-grid',
        'features-bento',
        'features-alternating',
        'stats-counter',
        'testimonials',
        'pricing-table',
        'pricing-cards',
        'cta-banner',
        'cta-split',
        'faq-accordion',
        'team-grid',
        'blog-preview',
        'newsletter',
        'footer-minimal',
        'footer-rich',
        'sidebar-nav',
        'dashboard-stats',
        'data-table',
        'chart-section',
        'form-section',
        'contact-split',
        'portfolio-grid',
        'portfolio-masonry',
        'timeline',
        'comparison-table',
        'how-it-works',
        'integrations-grid',
        'social-proof',
      ])
    )
    .describe(
      `Ordered list of page sections to generate. Pick from: hero, logo-cloud, features-grid, features-bento, features-alternating, stats-counter, testimonials, pricing-table, pricing-cards, cta-banner, cta-split, faq-accordion, team-grid, blog-preview, newsletter, footer-minimal, footer-rich, sidebar-nav, dashboard-stats, data-table, chart-section, form-section, contact-split, portfolio-grid, portfolio-masonry, timeline, comparison-table, how-it-works, integrations-grid, social-proof.
Match to app type:
- SaaS landing → hero, logo-cloud, features-bento, stats-counter, testimonials, pricing-cards, faq-accordion, cta-banner, footer-rich
- Portfolio → hero, portfolio-masonry, features-alternating, testimonials, contact-split, footer-minimal
- Dashboard → sidebar-nav, dashboard-stats, chart-section, data-table
- Ecommerce → hero, features-grid, comparison-table, testimonials, pricing-cards, faq-accordion, footer-rich
- Blog → hero, blog-preview, newsletter, footer-minimal
- Documentation → sidebar-nav, features-alternating, faq-accordion, footer-minimal
NEVER include sections that don't make sense (no pricing on a portfolio, no testimonials on a dashboard)`
    ),
  iconStrategy: z
    .object({
      library: z
        .enum(['lucide', 'phosphor', 'heroicons'])
        .describe(
          'lucide = clean/minimal (default, best for SaaS/dashboards), phosphor = bold/personality (startups, creative), heroicons = solid/trustworthy (enterprise, fintech)'
        ),
      style: z
        .enum(['outline', 'filled', 'duotone'])
        .describe(
          'outline = professional/clean (default for all libraries), filled = bold/high-contrast (dark themes, CTAs — works with all libraries), duotone = premium/personality (ONLY valid with phosphor library — if library is lucide or heroicons, MUST use outline or filled instead)'
        ),
      density: z
        .enum(['sparse', 'moderate', 'rich'])
        .describe(
          'sparse = icons only on key CTAs and nav (minimal sites), moderate = icons on features + nav + buttons (standard), rich = icons everywhere including labels and lists (dashboards, feature-heavy)'
        ),
    })
    .describe('Icon system decisions'),
  buttonSystem: z
    .object({
      primaryShape: z
        .enum(['pill', 'rounded', 'sharp', 'soft'])
        .describe(
          'pill = rounded-full (modern/friendly), rounded = rounded-lg (standard), sharp = rounded-none (brutalist/editorial), soft = rounded-md (professional)'
        ),
      primaryStyle: z
        .enum(['solid', 'gradient', 'glow', 'outline-fill'])
        .describe(
          'solid = flat fill (clean), gradient = subtle gradient fill (premium), glow = solid + shadow-lg glow effect (CTAs), outline-fill = border with hover fill (elegant)'
        ),
      size: z
        .enum(['compact', 'standard', 'large'])
        .describe(
          'compact = px-3 py-1.5 text-sm (dashboards), standard = px-5 py-2.5 text-sm (default), large = px-8 py-4 text-base (landing page CTAs)'
        ),
    })
    .describe('Button design system'),
  mediaStrategy: z
    .object({
      heroMedia: z
        .enum([
          'css-gradient',
          'css-pattern',
          'placeholder-image',
          'abstract-shapes',
          'none',
        ])
        .describe(
          'What visual to use in the hero: css-gradient = animated mesh gradient (SaaS), css-pattern = geometric/dot pattern (technical), placeholder-image = Unsplash relevant image (ecommerce/lifestyle), abstract-shapes = CSS floating shapes (creative), none = text-only (minimal)'
        ),
      imageCategory: z
        .string()
        .describe(
          'Unsplash category for placeholder images. Match to app domain: "technology" for SaaS, "nature" for wellness, "food" for restaurant, "office" for enterprise, "fashion" for ecommerce, "architecture" for real-estate, "people" for social. Use picsum.photos/seed/{relevant-word}/width/height for URLs.'
        ),
      useAvatars: z
        .boolean()
        .describe(
          'Whether to include avatar images (testimonials, team sections). true for: landing pages with social proof, team pages. false for: dashboards, documentation, blogs.'
        ),
      useMockups: z
        .boolean()
        .describe(
          'Whether to include device mockup frames (laptop/phone screenshots). true for: SaaS landing, app showcases. false for: dashboards, blogs, portfolios.'
        ),
    })
    .describe('Media and image strategy'),
  scrollAnimations: z
    .object({
      heroEntrance: z
        .enum([
          'stagger-fade-up',
          'scale-fade',
          'slide-from-left',
          'typewriter-reveal',
          'none',
        ])
        .describe(
          'Hero text entrance animation. stagger-fade-up = words animate up one by one (premium default), scale-fade = scale from 0.95 + fade (subtle), slide-from-left = text slides in (editorial), typewriter-reveal = character by character (dev tools), none = instant (dashboards)'
        ),
      sectionReveal: z
        .enum(['fade-up', 'fade-slide', 'blur-fade', 'none'])
        .describe(
          'How content sections appear on scroll. fade-up = translateY(20px) + opacity (standard), fade-slide = translateX + opacity (editorial), blur-fade = blur(4px) + opacity (premium), none = instant (dashboards)'
        ),
      cardStagger: z
        .boolean()
        .describe(
          'Whether feature cards should stagger their entrance. true for: landing pages, portfolios (visual polish). false for: dashboards, dense layouts (performance).'
        ),
      navBlurOnScroll: z
        .boolean()
        .describe(
          'Whether the nav should get backdrop-blur when scrolling. true for: most landing pages and marketing sites (premium feel). false for: dashboards with fixed sidebars.'
        ),
      counterAnimation: z
        .boolean()
        .describe(
          'Whether numbers should animate (count up) when in view. true for: stats sections, pricing, dashboards with KPIs. false for: static content.'
        ),
    })
    .describe('Scroll-based animation decisions per element'),
})

export type CreativeDirection = z.infer<typeof creativeDirectionSchema>

const HERO_STRATEGY_DETAILS: Record<string, string> = {
  'gradient-mesh': `**Hero: Animated Gradient Mesh**
Create a full-width hero with an animated CSS mesh gradient background using 3-4 radial-gradient layers with @keyframes animation (translate + scale, 15-20s infinite). Text overlays with strong contrast. Use the primary and accent colors from the DESIGN SYSTEM.
\`\`\`css
.mesh-gradient {
  background: radial-gradient(at 40% 20%, var(--primary) 0px, transparent 50%),
              radial-gradient(at 80% 0%, var(--accent) 0px, transparent 50%),
              radial-gradient(at 0% 50%, var(--primary-light) 0px, transparent 50%),
              radial-gradient(at 80% 50%, var(--accent-light) 0px, transparent 50%);
  animation: meshMove 15s ease-in-out infinite;
}
\`\`\``,

  'split-screen-image': `**Hero: Split Screen**
Two-column layout (lg:grid-cols-2). Left: headline + subtext + CTA buttons. Right: image or illustration from a relevant Unsplash category. Clean separation. Trust-building layout.`,

  'full-bleed-image': `**Hero: Full-Bleed Image**
Full-width background image with dark overlay (bg-black/50). Large centered text with strong contrast. CTA buttons centered below. Use a relevant Unsplash image as background-image with object-cover.`,

  'animated-particles': `**Hero: Animated Particles / 3D**
If animation tier allows Three.js: particle field or floating geometry behind text.
If CSS-only: create particle effect with multiple small divs + @keyframes float animation at different speeds/delays. 20-30 particles with opacity variations.`,

  'video-background': `**Hero: Video/Motion Background**
Use a CSS animation as the "video" background — flowing gradients, morphing shapes, or aurora effects. Layer text on top with bg-black/40 overlay for readability. DO NOT use actual video elements.`,

  'minimal-text': `**Hero: Minimal Text**
Large display heading (text-5xl to text-7xl) with generous whitespace above and below. Optional subtle line or accent element. Body text below in secondary color. Clean, content-first.`,

  'geometric-pattern': `**Hero: Geometric Pattern**
CSS grid of subtle geometric shapes (circles, lines, dots) as background decoration. Use opacity-10 to opacity-20 so they don't compete with text. Programmatic grid pattern or SVG pattern fill.`,

  'illustration-hero': `**Hero: Illustration Style**
Friendly, approachable hero with placeholder illustration area (use a colorful abstract SVG or CSS shapes). Rounded elements, warm colors, inviting copy. Good for healthcare, education, community.`,

  'dashboard-header': `**Hero: Dashboard Header (compact)**
No traditional hero. Use a compact header bar with page title, breadcrumbs, and action buttons. Immediately into content. Maximize screen real estate for data.`,

  none: `**No Hero Section**
Skip the hero entirely. Start directly with content or navigation.`,
}

const PAGE_SECTION_PATTERNS: Record<string, string> = {
  'logo-cloud': `Horizontal row of 5-6 grayscale company logos (use placeholder SVG rectangles with company names as text). "Trusted by" or "Used by teams at" label above. Provides social proof.`,
  'features-grid': `3-column grid (lg:grid-cols-3) of feature cards. Each card: icon + heading + short description. Use icons from the specified icon library. Consistent card styling.`,
  'features-bento': `Bento grid layout with mixed-size feature cards (some span-2, some span-1). The largest card can include a visual/screenshot. Modern, premium feel.`,
  'features-alternating': `Alternating left-right sections. Each feature: text on one side, visual on the other. Alternates direction each row. Good for detailed feature showcases.`,
  'stats-counter': `Horizontal row of 3-4 large numbers with labels. Numbers should use tabular-nums and animate (count up) when scrolled into view. Bold, impactful.`,
  testimonials: `2-3 testimonial cards with quote text, author name, role, and avatar image (use avatar placeholders). Star rating optional. Social proof section.`,
  'pricing-table': `Comparison table with 2-3 tiers. Highlight the recommended tier. Include feature checkmarks/crosses. CTA button per tier. Clear hierarchy.`,
  'pricing-cards': `2-3 pricing cards side by side. Middle card elevated/highlighted as "Popular" or "Recommended". Each with feature list and CTA button.`,
  'cta-banner': `Full-width banner with compelling headline and CTA button. Accent background color or gradient. Strong visual contrast to drive action.`,
  'cta-split': `Two-column CTA section. Left: compelling copy. Right: form or action buttons. Often with a different background color.`,
  'faq-accordion': `Expandable FAQ section using Radix Accordion. 6-8 questions. Clean expand/collapse animation. Good for reducing support queries.`,
  'team-grid': `Grid of team member cards with avatar, name, role, and optional social links. 3-4 columns on desktop.`,
  'blog-preview': `Grid of 3-4 blog post preview cards with thumbnail image, title, excerpt, date, and read-more link. Link to blog section.`,
  newsletter: `Email signup section with heading, brief copy, and email input + submit button. Often combined with a footer.`,
  'footer-minimal': `Clean footer with logo, copyright, and a few essential links. Single row on desktop.`,
  'footer-rich': `Multi-column footer with logo, navigation columns, social links, newsletter signup, and copyright. Standard marketing footer.`,
  'sidebar-nav': `Fixed sidebar navigation with icon + label links. Collapsible on mobile. Active state indicator. Dashboard standard.`,
  'dashboard-stats': `Row of 4 stat cards (KPI cards) at the top of dashboard. Each with label, large number, trend indicator (up/down arrow + percentage). Use tabular-nums.`,
  'data-table': `Sortable data table with header row, pagination, and search/filter. Use @tanstack/react-table if available, otherwise a clean custom table.`,
  'chart-section': `Area chart or bar chart showing key metrics. Use recharts. Clean axis labels, tooltips on hover. Responsive container.`,
  'form-section': `Multi-field form with validation states. Clean input styling matching the design system. Submit button + cancel. Error messages.`,
  'contact-split': `Two-column contact section. Left: contact info (address, email, phone). Right: contact form. Map optional.`,
  'portfolio-grid': `Grid of project cards with thumbnail images, titles, and tags. Hover effect reveals brief description. Links to project details.`,
  'portfolio-masonry': `Masonry-style layout for portfolio pieces. Mixed heights. Hover overlay with project name. Premium gallery feel.`,
  timeline: `Vertical timeline with alternating left/right items. Date + event title + description. Good for about pages, changelog, history.`,
  'comparison-table': `Feature comparison matrix. Rows = features, Columns = products/plans. Checkmarks, crosses, and values. Sticky header.`,
  'how-it-works': `3-step horizontal process (numbered circles connected by lines). Each step: number + heading + description. Clear flow.`,
  'integrations-grid': `Grid of integration/partner logos or cards. Shows ecosystem breadth. 4-6 column grid with hover effects.`,
  'social-proof': `Combined social proof section: user count, star ratings, press mentions, or trust badges. Compact, credible.`,
}

const ELEMENT_ANIMATION_MAP_FRAMER = `### Element-Level Animations (Framer Motion)
Apply these animations to SPECIFIC elements — not everything:

| Element | Animation | Implementation |
|---------|-----------|----------------|
| Hero headline | Stagger word reveal | Split into <motion.span> per word, staggerChildren: 0.08, y: 20→0, opacity: 0→1 |
| Hero subtext | Delayed fade up | motion.p, delay: 0.4, y: 10→0, opacity: 0→1 |
| Hero CTA buttons | Scale in | motion.div, delay: 0.6, scale: 0.95→1, opacity: 0→1 |
| Feature cards | Scroll stagger | whileInView, staggerChildren: 0.1, y: 30→0, opacity: 0→1 |
| Stats numbers | Count up | useSpring + useInView, animate from 0 to target |
| Testimonial cards | Fade slide | whileInView, x: -20→0, opacity: 0→1 |
| Nav on scroll | Blur backdrop | useScroll + useTransform → backdrop-blur-xl when scrollY > 50 |
| Buttons | Spring hover | whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 }, spring transition |
| Cards | Hover lift | whileHover: { y: -4 }, spring transition |
| Modal/Dialog | Scale blur | initial: { scale: 0.95, opacity: 0 }, animate: { scale: 1, opacity: 1 } |
| Pricing toggle | Layout anim | layoutId for the active indicator sliding between monthly/yearly |
| FAQ accordion | Height anim | AnimatePresence + motion.div with height: 0→auto |

### DO NOT animate:
- Body text paragraphs (distracting)
- Table rows (performance killer)
- Form inputs (annoying)
- Footer content (nobody watches the footer load)
- Sidebar nav items (needs to feel instant)`

const ELEMENT_ANIMATION_MAP_CSS = `### Element-Level Animations (CSS Only)
Apply these CSS animations to SPECIFIC elements:

| Element | Animation | Implementation |
|---------|-----------|----------------|
| Hero headline | Fade in up | @keyframes fadeInUp { from { opacity:0; transform:translateY(20px) } to { opacity:1; transform:translateY(0) } } |
| Hero CTA | Delayed fade | animation-delay: 0.3s, same fadeInUp |
| Feature cards | Hover lift | transition: transform 0.2s, box-shadow 0.2s; &:hover { transform: translateY(-4px); box-shadow: ... } |
| Nav on scroll | Class toggle | JS: add 'scrolled' class when scrollY > 50 → .scrolled { backdrop-filter: blur(12px); background: rgba(..., 0.8) } |
| Buttons | Color shift | transition: all 0.15s ease; &:hover { filter: brightness(1.1) } |
| Stats numbers | No animation | Display static (animation requires JS) |
| Loading states | Pulse skeleton | @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:.5 } } |
| Background | Gradient shift | @keyframes gradientShift { 0% { background-position: 0% 50% } 100% { background-position: 100% 50% } } background-size: 200% |

### DO NOT animate (same rules):
- Body text, table rows, form inputs, footer content, sidebar nav`

const ANTI_PATTERNS: Record<string, string[]> = {
  saas_landing: [
    'No particle/3D backgrounds unless animation tier explicitly allows Three.js',
    'No dark mode by default for B2B SaaS (light mode builds trust for enterprise)',
    'No more than 3 CTAs above the fold (decision paralysis)',
    'No auto-playing carousels (users skip them, hurts conversion)',
    'No stock photo people in hero (feels generic — use gradients or abstract art)',
  ],
  dashboard: [
    'NO hero sections of any kind — go straight to data',
    'NO scroll animations — everything must feel instant',
    'NO glassmorphism on data-heavy panels (readability first)',
    'NO large images — dashboards are data-forward',
    'NO gradient backgrounds — use flat neutrals',
    'NO centered layouts — use sidebar + main panel always',
    'NO large font sizes in data areas — compact spacing',
  ],
  developer_tool: [
    'NO playful animations or bouncy effects',
    'NO warm/organic color palettes — use cool neutrals',
    'NO rounded-full buttons (too casual) — use rounded-md max',
    'NO stock photography — developers trust code, not images',
    'NO serif fonts — use monospace or clean sans-serif',
  ],
  agency_portfolio: [
    'NO template-looking layouts — every section must feel bespoke',
    'NO small typography — go big, go bold',
    'NO generic stock images — use CSS art, gradients, or abstract visuals',
    'NO standard grid layouts — use asymmetric or bento grids',
    'NO muted colors — be bold and distinctive',
  ],
  ecommerce: [
    'NO dark mode by default (products need to be seen clearly)',
    'NO heavy animations (slow page = lost sales)',
    'NO small product images — make them large and zoomable',
    'NO complex navigation — keep it simple and shoppable',
    'NO missing trust signals — include reviews, ratings, secure badges',
  ],
  healthcare: [
    'NO dark mode (healthcare must feel clean and trustworthy)',
    'NO aggressive animations (patients need calm interfaces)',
    'NO small text (accessibility is critical)',
    'NO red as primary color (triggers anxiety in medical context)',
    'NO glassmorphism (legibility over aesthetics)',
    'NO playful/casual tone — professional and reassuring',
  ],
  blog: [
    'NO heavy hero sections — content is king',
    'NO animations on article text — let people read',
    'NO sidebar clutter — keep reading experience clean',
    'NO small body text — minimum 16px for readability',
    'NO low contrast text — WCAG AA minimum always',
  ],
  documentation: [
    'NO hero sections — skip straight to content',
    'NO animations anywhere — instant rendering',
    'NO images in body content unless they are diagrams',
    'NO custom fonts — system fonts for fastest load',
    'NO color themes beyond light/dark toggle',
  ],
  ai_product: [
    'NO overuse of AI imagery (brain icons, neural networks) — too cliché',
    'NO purple gradients (overused in AI space)',
    'NO complex 3D scenes (slow, distracting from the product)',
    'NO chatbot widget on landing page (ironic for AI products)',
  ],
  startup_mvp: [
    'NO over-engineering the UI — ship fast, iterate later',
    'NO Three.js or complex animations — CSS only',
    'NO more than 5 pages — keep scope tight',
    'NO custom icon sets — use Lucide defaults',
  ],
  social_app: [
    'NO heavy hero sections — the feed IS the product',
    'NO dark gradients on content areas — legibility first',
    'NO slow animations on feed items — instant load feel',
  ],
  creative_portfolio: [
    'NO generic card layouts — break the grid',
    'NO small images — full-bleed, edge-to-edge visuals',
    'NO body text blocks — let the work speak',
    'NO conventional navigation — be creative with nav',
  ],
  fintech: [
    'NO dark mode as default (trust = light, clean interfaces)',
    'NO playful animations — movements must feel precise and purposeful',
    'NO rounded-full buttons — sharp or soft only (professional)',
    'NO warm color palettes — use cool tones (blue, slate, indigo)',
    'NO decorative elements — every pixel must communicate data or action',
  ],
}

const BUTTON_STYLE_DETAILS: Record<string, string> = {
  solid: `Flat background fill with the primary color. Hover: darken by one shade (e.g., indigo-500 → indigo-600). Clean and professional.`,
  gradient: `Subtle linear gradient using primary to accent. Hover: shift gradient position or increase saturation. Premium feel.
\`bg-gradient-to-r from-{primary} to-{accent} hover:from-{primary-dark} hover:to-{accent-dark}\``,
  glow: `Solid primary fill PLUS a matching shadow glow effect. Hover: intensify glow. Maximum CTA impact.
\`bg-{primary} shadow-lg shadow-{primary}/25 hover:shadow-xl hover:shadow-{primary}/40\``,
  'outline-fill': `Border-only button that fills on hover. Elegant, secondary feel.
\`border-2 border-{primary} text-{primary} hover:bg-{primary} hover:text-white transition-colors\``,
}

const BUTTON_SHAPE_MAP: Record<string, string> = {
  pill: 'rounded-full',
  rounded: 'rounded-lg',
  sharp: 'rounded-none',
  soft: 'rounded-md',
}

export function formatCreativeDirectionForPrompt(
  direction: CreativeDirection,
  animationTier: AnimationTier,
  appType: string
): string {
  const heroDetail =
    HERO_STRATEGY_DETAILS[direction.heroStrategy] || ''

  const sectionBlueprint = direction.pageComposition
    .map((section, i) => {
      const detail = PAGE_SECTION_PATTERNS[section]
      return `${i + 1}. **${section}**: ${detail || section}`
    })
    .join('\n')

  const iconLib = direction.iconStrategy.library
  const iconStyle =
    direction.iconStrategy.style === 'duotone' && iconLib !== 'phosphor'
      ? 'outline'
      : direction.iconStrategy.style
  let iconInstruction = ''
  if (iconLib === 'lucide') {
    iconInstruction = `Use \`lucide-react\` for all icons. Import individually: \`import { ArrowRight, Check, Star } from 'lucide-react'\`. Default size={20}, strokeWidth={1.5} for outline feel.`
  } else if (iconLib === 'phosphor') {
    iconInstruction = `Use \`@phosphor-icons/react\` for all icons. Import individually. Style: ${iconStyle === 'duotone' ? 'Use the duotone weight variant: <Icon weight="duotone" />' : iconStyle === 'filled' ? 'Use filled weight: <Icon weight="fill" />' : 'Use regular weight (outline default).'} Size={20} default.`
  } else {
    iconInstruction = `Use \`@heroicons/react\` for all icons. Import from \`@heroicons/react/24/${iconStyle === 'filled' ? 'solid' : 'outline'}\`. Size via className="h-5 w-5".`
  }

  const buttonShape = BUTTON_SHAPE_MAP[direction.buttonSystem.primaryShape]
  const buttonDetail = BUTTON_STYLE_DETAILS[direction.buttonSystem.primaryStyle] || ''

  const buttonSizeMap: Record<string, string> = {
    compact: 'px-3 py-1.5 text-sm',
    standard: 'px-5 py-2.5 text-sm',
    large: 'px-8 py-4 text-base',
  }
  const buttonSize = buttonSizeMap[direction.buttonSystem.size] || buttonSizeMap.standard

  const antiPatterns = ANTI_PATTERNS[appType] || ANTI_PATTERNS['startup_mvp'] || []

  const elementAnimMap =
    animationTier === 'css-framer'
      ? ELEMENT_ANIMATION_MAP_FRAMER
      : ELEMENT_ANIMATION_MAP_CSS

  const scrollDetail = []
  if (direction.scrollAnimations.heroEntrance !== 'none') {
    scrollDetail.push(
      `- Hero entrance: **${direction.scrollAnimations.heroEntrance}**`
    )
  }
  if (direction.scrollAnimations.sectionReveal !== 'none') {
    scrollDetail.push(
      `- Section reveal on scroll: **${direction.scrollAnimations.sectionReveal}**`
    )
  }
  if (direction.scrollAnimations.cardStagger) {
    scrollDetail.push('- Feature cards: **staggered entrance** (staggerChildren)')
  }
  if (direction.scrollAnimations.navBlurOnScroll) {
    scrollDetail.push(
      '- Navigation: **backdrop-blur on scroll** (sticky nav with glassmorphism after scroll)'
    )
  }
  if (direction.scrollAnimations.counterAnimation) {
    scrollDetail.push(
      '- Numbers/stats: **count-up animation** when scrolled into view'
    )
  }

  let mediaInstruction = ''
  if (direction.mediaStrategy.heroMedia === 'placeholder-image') {
    mediaInstruction = `Hero image: Use \`https://picsum.photos/seed/${direction.mediaStrategy.imageCategory}/1200/600\` as hero background.`
  } else if (direction.mediaStrategy.heroMedia === 'css-gradient') {
    mediaInstruction = `Hero visual: Animated CSS mesh gradient using primary + accent colors. No external images needed.`
  } else if (direction.mediaStrategy.heroMedia === 'css-pattern') {
    mediaInstruction = `Hero visual: CSS geometric pattern (dot grid, line grid, or subtle repeat pattern) using opacity-10 shapes.`
  } else if (direction.mediaStrategy.heroMedia === 'abstract-shapes') {
    mediaInstruction = `Hero visual: CSS floating abstract shapes (blurred circles, rotated rectangles) positioned absolutely behind text.`
  }

  if (direction.mediaStrategy.useAvatars) {
    mediaInstruction += `\nAvatars: Use \`https://i.pravatar.cc/40?img=N\` (N=1-70) for testimonial/team avatars. 40px for inline, 64px for cards.`
  }

  if (direction.mediaStrategy.useMockups) {
    mediaInstruction += `\nDevice mockups: Wrap product screenshots in CSS device frames (rounded-2xl border shadow-2xl for laptop, rounded-3xl for phone).`
  }

  const imageCategory = direction.mediaStrategy.imageCategory
  mediaInstruction += `\nGeneral images: Use \`https://picsum.photos/seed/${imageCategory}/WIDTH/HEIGHT\` for all placeholder images. Vary the seed word per image: "${imageCategory}-1", "${imageCategory}-2", etc.`

  return `## CREATIVE DIRECTION (generated by Creative Director AI)

### Hero Strategy
${heroDetail}

### Page Composition Blueprint
Build these sections IN THIS ORDER:
${sectionBlueprint}

### Icon System
${iconInstruction}
Icon density: **${direction.iconStrategy.density}** — ${direction.iconStrategy.density === 'sparse' ? 'Use icons sparingly: only on navigation items and primary CTAs.' : direction.iconStrategy.density === 'rich' ? 'Use icons liberally: on every feature card, button, nav item, list item, and label.' : 'Use icons on feature cards, navigation, buttons, and key interactive elements.'}

### Button System
- Shape: \`${buttonShape}\`
- Size: \`${buttonSize}\` (font-weight: 500 medium — NEVER bold)
- Primary style: ${buttonDetail}
- Secondary: \`border border-{neutral}-300 text-{neutral}-700 hover:bg-{neutral}-50\` (same shape)
- Ghost: \`text-{neutral}-600 hover:bg-{neutral}-100\` (same shape)
- Destructive: \`bg-red-500 text-white hover:bg-red-600\` (same shape)

### Media Strategy
${mediaInstruction}

### Scroll Animation Plan
${scrollDetail.length > 0 ? scrollDetail.join('\n') : 'No scroll animations (instant rendering — suited for data-heavy or utility apps).'}

${elementAnimMap}

### Anti-Patterns (NEVER DO THESE for ${appType})
${antiPatterns.map((p) => `- ${p}`).join('\n')}

### Premium Quality Checklist (enforce on EVERY generated file)
1. Every heading uses the DISPLAY font from typography system (not the body font)
2. Every button follows the button system above (same shape, same weight)
3. Every section follows the composition blueprint ORDER
4. Every icon comes from the specified library (${direction.iconStrategy.library})
5. Hero matches the strategy above — not a generic centered-text block
6. Colors are ONLY from the design system palette — no random hex values
7. Interactive elements have hover + focus + active states
8. All images use relevant placeholder URLs (not empty src or broken links)
9. Spacing is consistent with the typography scale from the design system
10. The page feels cohesive — every section visually belongs to the same app`
}
