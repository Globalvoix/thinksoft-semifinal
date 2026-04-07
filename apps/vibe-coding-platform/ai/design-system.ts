import z from 'zod/v3'

export const FONT_PAIRINGS: Record<
  string,
  {
    display: string
    body: string
    mono: string
    personality: string
    appTypes: string[]
    googleFonts: string[]
    variableFont: boolean
  }
> = {
  'editorial-modern': {
    display: 'Instrument Serif',
    body: 'Geist',
    mono: 'Geist Mono',
    personality: 'Modern editorial — intelligent, contemporary warmth',
    appTypes: ['ai_product', 'saas_dashboard', 'blog'],
    googleFonts: ['Instrument+Serif:wght@400'],
    variableFont: false,
  },
  'organic-premium': {
    display: 'Fraunces',
    body: 'DM Sans',
    mono: 'DM Mono',
    personality: 'Organic, warm, high-end — great for premium brands',
    appTypes: ['ecommerce', 'portfolio', 'wellness'],
    googleFonts: [
      'Fraunces:ital,opsz,wght@0,9..144,100..900;1,9..144,100..900',
      'DM+Sans:wght@300;400;500;700',
      'DM+Mono:wght@300;400;500',
    ],
    variableFont: true,
  },
  'classic-luxury': {
    display: 'Playfair Display',
    body: 'Lato',
    mono: 'Fira Code',
    personality: 'Classic luxury — timeless elegance',
    appTypes: ['ecommerce', 'fashion', 'portfolio'],
    googleFonts: [
      'Playfair+Display:wght@400;500;600;700',
      'Lato:wght@300;400;700',
      'Fira+Code:wght@400;500',
    ],
    variableFont: false,
  },
  'fashion-editorial': {
    display: 'Cormorant Garamond',
    body: 'Jost',
    mono: 'IBM Plex Mono',
    personality: 'Fashion / agency — editorial sophistication',
    appTypes: ['portfolio', 'agency', 'fashion'],
    googleFonts: [
      'Cormorant+Garamond:wght@300;400;500;600;700',
      'Jost:wght@300;400;500;700',
      'IBM+Plex+Mono:wght@400;500',
    ],
    variableFont: false,
  },
  'startup-energy': {
    display: 'Space Grotesk',
    body: 'Plus Jakarta Sans',
    mono: 'JetBrains Mono',
    personality: 'Startup energy — bold geometric confidence',
    appTypes: ['landing_page', 'saas_dashboard', 'startup'],
    googleFonts: [
      'Space+Grotesk:wght@300;400;500;600;700',
      'Plus+Jakarta+Sans:wght@300;400;500;600;700',
      'JetBrains+Mono:wght@400;500',
    ],
    variableFont: false,
  },
  'technical-creative': {
    display: 'Syne',
    body: 'Outfit',
    mono: 'Fira Code',
    personality: 'Technical creative — developer tool with personality',
    appTypes: ['developer_tool', 'api_server', 'devtool'],
    googleFonts: [
      'Syne:wght@400;500;600;700;800',
      'Outfit:wght@300;400;500;600;700',
      'Fira+Code:wght@400;500',
    ],
    variableFont: true,
  },
  'clean-professional': {
    display: 'Inter',
    body: 'Inter',
    mono: 'JetBrains Mono',
    personality: 'Clean professional — neutral, trustworthy',
    appTypes: ['saas_dashboard', 'crud_app', 'admin'],
    googleFonts: [
      'Inter:wght@300;400;500;600;700',
      'JetBrains+Mono:wght@400;500',
    ],
    variableFont: true,
  },
  'bold-impact': {
    display: 'Bebas Neue',
    body: 'Barlow',
    mono: 'Roboto Mono',
    personality: 'Bold impact — gaming, entertainment, sports',
    appTypes: ['gaming', 'entertainment', 'sports', 'events'],
    googleFonts: [
      'Bebas+Neue',
      'Barlow:wght@300;400;500;600;700',
      'Roboto+Mono:wght@400;500',
    ],
    variableFont: false,
  },
  'geometric-trust': {
    display: 'Manrope',
    body: 'Manrope',
    mono: 'IBM Plex Mono',
    personality: 'Geometric trust — fintech, enterprise, serious',
    appTypes: ['fintech', 'enterprise', 'healthcare'],
    googleFonts: [
      'Manrope:wght@300;400;500;600;700;800',
      'IBM+Plex+Mono:wght@400;500',
    ],
    variableFont: true,
  },
  'warm-accessible': {
    display: 'Nunito',
    body: 'Nunito Sans',
    mono: 'Source Code Pro',
    personality: 'Warm accessible — education, health, community',
    appTypes: ['healthcare', 'education', 'community', 'nonprofit'],
    googleFonts: [
      'Nunito:wght@300;400;500;600;700',
      'Nunito+Sans:wght@300;400;500;600;700',
      'Source+Code+Pro:wght@400;500',
    ],
    variableFont: false,
  },
  'magazine-editorial': {
    display: 'Libre Baskerville',
    body: 'Source Sans 3',
    mono: 'Source Code Pro',
    personality: 'Magazine editorial — content-rich, authoritative',
    appTypes: ['blog', 'news', 'magazine', 'documentation'],
    googleFonts: [
      'Libre+Baskerville:wght@400;700',
      'Source+Sans+3:wght@300;400;600;700',
      'Source+Code+Pro:wght@400;500',
    ],
    variableFont: false,
  },
}

const APP_TYPE_FONT_MAP: Record<string, string> = {
  landing_page: 'startup-energy',
  saas_dashboard: 'clean-professional',
  ecommerce: 'organic-premium',
  portfolio: 'fashion-editorial',
  blog: 'magazine-editorial',
  agency: 'fashion-editorial',
  fintech: 'geometric-trust',
  ai_product: 'editorial-modern',
  developer_tool: 'technical-creative',
  healthcare: 'warm-accessible',
  education: 'warm-accessible',
  gaming: 'bold-impact',
  entertainment: 'bold-impact',
  crud_app: 'clean-professional',
  admin: 'clean-professional',
  realtime_app: 'startup-energy',
  api_server: 'technical-creative',
  documentation: 'magazine-editorial',
}

export const typographySchema = z.object({
  fontPairing: z
    .enum([
      'editorial-modern',
      'organic-premium',
      'classic-luxury',
      'fashion-editorial',
      'startup-energy',
      'technical-creative',
      'clean-professional',
      'bold-impact',
      'geometric-trust',
      'warm-accessible',
      'magazine-editorial',
    ])
    .describe(
      `Font pairing ID. Match to app personality:
- editorial-modern → AI products, modern SaaS, blogs (Instrument Serif + Geist)
- organic-premium → luxury ecommerce, wellness, premium (Fraunces + DM Sans)
- classic-luxury → high-end ecommerce, fashion (Playfair Display + Lato)
- fashion-editorial → agencies, portfolios, fashion (Cormorant Garamond + Jost)
- startup-energy → landing pages, startups, SaaS (Space Grotesk + Plus Jakarta Sans)
- technical-creative → dev tools, APIs, technical (Syne + Outfit)
- clean-professional → dashboards, CRUD, admin (Inter only)
- bold-impact → gaming, sports, entertainment (Bebas Neue + Barlow)
- geometric-trust → fintech, enterprise, healthcare (Manrope)
- warm-accessible → education, health, community (Nunito + Nunito Sans)
- magazine-editorial → blogs, news, docs (Libre Baskerville + Source Sans)
NEVER default to clean-professional unless it's actually a dashboard/admin. Pick the pairing that matches the VIBE.`
    ),
  headingStyle: z
    .enum(['serif', 'sans-serif', 'display'])
    .describe(
      'serif = elegant/editorial, sans-serif = clean/modern, display = bold/impactful. Match the font pairing personality.'
    ),
  typeScale: z
    .enum(['major-second', 'major-third', 'perfect-fourth'])
    .describe(
      'major-second (1.125) = compact/dense dashboards, major-third (1.250) = standard apps, perfect-fourth (1.333) = editorial/landing pages with dramatic size differences'
    ),
})

export type TypographyDecision = z.infer<typeof typographySchema>

const TYPE_SCALES: Record<string, { ratio: number; sizes: string }> = {
  'major-second': {
    ratio: 1.125,
    sizes: `--text-xs: 12px / 1.4 / tracking: .04em
--text-sm: 14px / 1.5 / tracking: .02em
--text-base: 16px / 1.6 / tracking: 0
--text-lg: 18px / 1.55 / tracking: -.01em
--text-xl: 20px / 1.5 / tracking: -.015em
--text-2xl: 22px / 1.4 / tracking: -.02em
--text-3xl: 25px / 1.35 / tracking: -.02em
--text-4xl: 28px / 1.25 / tracking: -.025em
--text-5xl: 32px / 1.2 / tracking: -.03em`,
  },
  'major-third': {
    ratio: 1.25,
    sizes: `--text-xs: 11px / 1.4 / tracking: .06em
--text-sm: 13px / 1.5 / tracking: .02em
--text-base: 16px / 1.65 / tracking: 0
--text-lg: 18px / 1.6 / tracking: -.01em
--text-xl: 20px / 1.5 / tracking: -.015em
--text-2xl: 24px / 1.4 / tracking: -.02em
--text-3xl: 30px / 1.3 / tracking: -.025em
--text-4xl: 38px / 1.2 / tracking: -.03em
--text-5xl: 48px / 1.1 / tracking: -.035em
--text-6xl: 60px / 1.05 / tracking: -.04em
--text-7xl: 76px / 1.0 / tracking: -.045em`,
  },
  'perfect-fourth': {
    ratio: 1.333,
    sizes: `--text-xs: 10px / 1.4 / tracking: .06em
--text-sm: 12px / 1.5 / tracking: .03em
--text-base: 16px / 1.7 / tracking: 0
--text-lg: 21px / 1.6 / tracking: -.01em
--text-xl: 28px / 1.5 / tracking: -.02em
--text-2xl: 38px / 1.35 / tracking: -.025em
--text-3xl: 50px / 1.2 / tracking: -.03em
--text-4xl: 67px / 1.1 / tracking: -.035em
--text-5xl: 89px / 1.0 / tracking: -.04em
--text-6xl: 119px / 0.95 / tracking: -.045em`,
  },
}

export function getTypographyDecision(
  typography: TypographyDecision,
  appTemplate: string
) {
  const pairingId =
    typography.fontPairing ||
    APP_TYPE_FONT_MAP[appTemplate] ||
    'clean-professional'
  const pairing = FONT_PAIRINGS[pairingId] || FONT_PAIRINGS['clean-professional']
  const scale = TYPE_SCALES[typography.typeScale] || TYPE_SCALES['major-third']

  return {
    pairing,
    pairingId,
    scale,
    headingStyle: typography.headingStyle,
  }
}

export function formatTypographyForPrompt(
  typography: TypographyDecision,
  appTemplate: string
): string {
  const { pairing, scale, headingStyle } = getTypographyDecision(
    typography,
    appTemplate
  )

  const googleFontsUrl = `https://fonts.googleapis.com/css2?${pairing.googleFonts.map((f) => `family=${f}`).join('&')}&display=swap`

  const displayFont = pairing.display
  const bodyFont = pairing.body
  const monoFont = pairing.mono

  return `## TYPOGRAPHY SYSTEM (${pairing.personality})

### Font Stack
- **Display / Headings**: "${displayFont}" — used for H1, H2, hero text, page titles
- **Body / UI**: "${bodyFont}" — used for paragraphs, labels, buttons, navigation
- **Monospace**: "${monoFont}" — used for code blocks, data values, technical content

### Font Loading (MANDATORY — add to app/layout.tsx)
Import via next/font/google for zero layout shift:
\`\`\`tsx
import { ${displayFont === bodyFont ? displayFont.replace(/\s/g, '_') : `${displayFont.replace(/\s/g, '_')}, ${bodyFont.replace(/\s/g, '_')}`} } from 'next/font/google'
${monoFont !== bodyFont && monoFont !== displayFont ? `import { ${monoFont.replace(/\s/g, '_')} } from 'next/font/google'` : ''}
\`\`\`

If next/font/google does not have the font, use the Google Fonts CDN as fallback:
\`\`\`html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
<link href="${googleFontsUrl}" rel="stylesheet" />
\`\`\`

### CSS Variables (add to globals.css :root)
\`\`\`css
:root {
  --font-display: '${displayFont}', ${headingStyle === 'serif' ? "'Georgia', serif" : "'system-ui', sans-serif"};
  --font-body: '${bodyFont}', 'system-ui', sans-serif;
  --font-mono: '${monoFont}', 'Menlo', monospace;
}
\`\`\`

### Type Scale (ratio: ${scale.ratio})
\`\`\`
${scale.sizes}
\`\`\`
IMPORTANT: Tight letter-spacing (negative tracking) on large sizes is what makes typography premium. Apply it.

### Font Weight Rules (enforce strictly)
- Display headlines → ${headingStyle === 'serif' ? '400 (regular) — serif fonts look best at normal weight' : headingStyle === 'display' ? '700-800 (bold/extrabold) — display fonts need weight for impact' : '600-700 (semibold/bold) — clean hierarchy'}
- Subheadings → 500 medium — NEVER 600 or 700 for subheadings
- Body text → 400 regular for UI, 300 light for long-form reading
- Labels / captions → 500 medium + uppercase + tracking-wider (letter-spacing: .05em)
- Buttons → 500 medium — NEVER bold on buttons
- Code → 400 regular always
- Numbers / data → Use tabular-nums: \`font-variant-numeric: tabular-nums\`

### Heading Hierarchy Rules
- ONE H1 per page — display font, largest size from scale, above the fold
- H2s are section anchors — display font, 2-3 steps smaller than H1
- H3s for subsections — body font at semibold, 1 step above body
- Body text — body font, --text-base size
- Captions — body font, --text-sm, secondary text color

${pairing.variableFont ? `### Variable Font Animations (OPTIONAL — use sparingly)
This pairing supports variable font axes. Use for premium micro-interactions:
\`\`\`css
.heading-hover {
  font-variation-settings: 'wght' 400;
  transition: font-variation-settings 0.3s ease;
}
.heading-hover:hover {
  font-variation-settings: 'wght' 700;
}
\`\`\`
Only use variable font animations on headings or hero text — never on body copy.` : ''}

### Anti-Patterns (NEVER do these)
- NEVER use Inter as the only font unless the pairing is explicitly "clean-professional"
- NEVER use font-weight 600 on body text
- NEVER use the same size for headings and body
- NEVER omit letter-spacing on text larger than text-2xl
- NEVER use more than 3 font sizes in a single page section
- NEVER load fonts without display:swap or next/font
- NEVER use generic CSS font-family without the specific font name`
}

export const designIntentSchema = z.object({
  vibe: z
    .string()
    .describe(
      'A 3-5 word design direction. Examples: "futuristic minimal fintech", "warm organic wellness", "bold brutalist startup", "sleek dark SaaS", "playful colorful marketplace", "editorial luxury fashion". Be specific and evocative — NOT generic like "modern" or "clean".'
    ),
  layoutStyle: z
    .enum([
      'symmetric-grid',
      'asymmetric-grid',
      'full-bleed-sections',
      'card-heavy',
      'editorial',
      'dashboard-panels',
      'single-column',
      'split-screen',
      'bento-grid',
    ])
    .describe('Primary layout approach'),
  visualDensity: z
    .enum(['minimal', 'balanced', 'dense'])
    .describe(
      'minimal = lots of whitespace (Apple style), balanced = standard (Stripe), dense = information-heavy (dashboards)'
    ),
  colorStrategy: z
    .object({
      mode: z
        .enum(['dark', 'light', 'auto'])
        .describe('Base color mode'),
      primary: z
        .string()
        .describe(
          'Primary brand color as a Tailwind shade. Examples: "indigo-500", "emerald-500", "violet-600", "rose-500", "cyan-500", "amber-500". Pick based on the vibe — fintech=indigo/blue, health=emerald/teal, creative=violet/fuchsia, energy=amber/orange.'
        ),
      accent: z
        .string()
        .describe(
          'Accent color (complementary or analogous to primary). Examples: if primary=indigo-500, accent could be "violet-400" or "cyan-400".'
        ),
      neutralBase: z
        .enum(['slate', 'gray', 'zinc', 'neutral', 'stone'])
        .describe('Base neutral palette for backgrounds and text'),
    })
    .describe('Color strategy — drives the entire palette'),
  typography: typographySchema,
  depthStyle: z
    .enum([
      'flat',
      'subtle-shadows',
      'elevated-cards',
      'glassmorphism',
      'neumorphism',
      'layered-depth',
    ])
    .describe(
      'flat = no shadows (minimalist), subtle-shadows = light depth, elevated-cards = strong card shadows, glassmorphism = blur + transparency, layered-depth = multiple depth levels'
    ),
  borderRadius: z
    .enum(['none', 'sm', 'md', 'lg', 'xl', 'full'])
    .describe(
      'Global border-radius. none = sharp edges (brutalist), sm-md = professional, lg-xl = friendly/modern, full = pill shapes'
    ),
  inspirations: z
    .array(z.string())
    .max(3)
    .describe(
      'Up to 3 real websites/brands as style references. Examples: "stripe.com", "linear.app", "vercel.com", "apple.com", "notion.so", "figma.com", "arc.net". Pick ones that match the vibe.'
    ),
})

export type DesignIntent = z.infer<typeof designIntentSchema>

const SPACING_SYSTEM: Record<string, string> = {
  compact: `Use tight spacing: gap-2 to gap-4, p-3 to p-4, section padding py-8 to py-12.`,
  standard: `Use balanced spacing: gap-4 to gap-6, p-4 to p-6, section padding py-16 to py-24.`,
  editorial: `Use generous spacing: gap-6 to gap-10, p-6 to p-8, section padding py-24 to py-32. Large headings (text-5xl to text-7xl).`,
}

const DEPTH_PATTERNS: Record<string, string> = {
  flat: `No shadows or elevation. Use borders (border, divide) for separation. Clean, minimal depth.`,
  'subtle-shadows': `Use shadow-sm to shadow on cards and interactive elements. Minimal depth cues.`,
  'elevated-cards': `Use shadow-lg on cards, shadow-xl on modals/popovers. Strong visual hierarchy through elevation.`,
  glassmorphism: `Use backdrop-blur-xl + bg-white/10 (dark) or bg-white/70 (light). Frosted glass effect on cards and nav. Combine with subtle borders (border-white/20).`,
  neumorphism: `Use inset shadows + outer shadows for pressed/raised effects. bg-gray-100 with shadow-[inset_-2px_-2px_5px_rgba(255,255,255,0.7),inset_2px_2px_5px_rgba(0,0,0,0.1)].`,
  'layered-depth': `Multiple depth levels: background (z-0), content cards (shadow-md, z-10), floating elements (shadow-2xl, z-20). Create clear visual layers.`,
}

const LAYOUT_PATTERNS: Record<string, string> = {
  'symmetric-grid': `Use CSS Grid with equal columns: grid grid-cols-2 lg:grid-cols-3. Center-aligned content. Professional, balanced feel.`,
  'asymmetric-grid': `Use uneven grid layouts: grid-cols-[2fr_1fr] or grid-cols-[1fr_2fr]. Creates visual interest and premium feel.`,
  'full-bleed-sections': `Full-width sections with alternating backgrounds. Content centered with max-w-6xl mx-auto inside. Strong visual rhythm.`,
  'card-heavy': `Content organized in cards with consistent padding and shadows. Use grid or flex wrap for card layouts.`,
  editorial: `Large typography, generous whitespace, single-column reading flow with occasional full-bleed images or side elements.`,
  'dashboard-panels': `Sidebar + main area layout. Panels with borders, compact spacing. Header with breadcrumbs. Data-forward design.`,
  'single-column': `All content in a centered single column (max-w-2xl to max-w-4xl). Great for landing pages and content sites.`,
  'split-screen': `Two-panel layouts: hero with image/visual on one side, content on the other. Use flex or grid with 50/50 or 40/60 splits.`,
  'bento-grid': `Mixed-size grid cells (span-2, row-span-2) creating a Bento box effect. Great for feature showcases and portfolios.`,
}

const RADIUS_MAP: Record<string, string> = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full (for buttons/badges), rounded-2xl (for cards)',
}

function getTypographyScaleForDensity(
  density: 'minimal' | 'balanced' | 'dense'
): string {
  if (density === 'dense') return 'compact'
  if (density === 'minimal') return 'editorial'
  return 'standard'
}

export function formatDesignForPrompt(design: DesignIntent, appTemplate?: string): string {
  const colorMode = design.colorStrategy.mode
  const { primary, accent, neutralBase } = design.colorStrategy

  const spacingKey = getTypographyScaleForDensity(design.visualDensity)

  let colorGuide = ''
  if (colorMode === 'dark' || colorMode === 'auto') {
    colorGuide += `
#### Dark Mode Palette
- Background: ${neutralBase}-950 (deepest), ${neutralBase}-900 (cards/surfaces)
- Text: ${neutralBase}-50 (primary), ${neutralBase}-400 (secondary)
- Primary: ${primary} (buttons, links, accents)
- Accent: ${accent} (highlights, badges, hover states)
- Borders: ${neutralBase}-800`
  }
  if (colorMode === 'light' || colorMode === 'auto') {
    colorGuide += `
#### Light Mode Palette
- Background: white or ${neutralBase}-50 (surfaces), ${neutralBase}-100 (secondary)
- Text: ${neutralBase}-900 (primary), ${neutralBase}-500 (secondary)
- Primary: ${primary} (buttons, links, accents)
- Accent: ${accent} (highlights, badges, hover states)
- Borders: ${neutralBase}-200`
  }

  const resolvedTemplate = appTemplate || 'landing_page'

  return `## DESIGN SYSTEM (generated by Design Intent Engine)

### Design Direction
**Vibe**: ${design.vibe}
**Inspirations**: ${design.inspirations.join(', ')}

### Layout
${LAYOUT_PATTERNS[design.layoutStyle] || design.layoutStyle}

### Color System
${colorGuide}

${formatTypographyForPrompt(design.typography, resolvedTemplate)}

### Spacing
${SPACING_SYSTEM[spacingKey]}

### Depth & Elevation
${DEPTH_PATTERNS[design.depthStyle]}

### Border Radius
Global radius: ${RADIUS_MAP[design.borderRadius] || design.borderRadius}
Apply consistently to ALL elements: buttons, cards, inputs, modals, badges.

### Visual Density: ${design.visualDensity}
${design.visualDensity === 'minimal' ? 'Lots of whitespace. Let elements breathe. Less is more.' : design.visualDensity === 'dense' ? 'Information-rich layout. Compact spacing. Maximize content per viewport.' : 'Balanced whitespace. Standard spacing.'}

### Design Guardrails (enforce these HARD)
1. **Spacing consistency**: Use the SAME spacing scale everywhere (gap, padding, margin from the scale above)
2. **Color discipline**: Maximum 2 brand colors (primary + accent) + neutrals. Never add random colors
3. **Typography discipline**: Follow the TYPOGRAPHY SYSTEM above exactly — correct fonts, weights, and tracking
4. **Component consistency**: ALL buttons same radius + font weight, ALL cards same shadow, ALL inputs same height
5. **Responsive**: Every layout must work on mobile (stack to single column below md breakpoint)
6. **Contrast**: Text must be readable — dark text on light bg, light text on dark bg. WCAG AA minimum
7. **Hover states**: Every interactive element needs a hover state (opacity change, color shift, or scale)
8. **Focus states**: Every focusable element needs a visible focus ring for accessibility
9. **SEO heading hierarchy**: One H1 per page (primary keyword, above fold), H2s as section anchors, H3s for subsections

### Style Fusion Rule
The generated UI should feel like a BLEND of the inspirations, not a copy. Take the best traits:
- Layout patterns from ${design.inspirations[0] || 'modern web'}
- Typography from the TYPOGRAPHY SYSTEM (specific fonts + weights + tracking)
- Color sophistication from the defined palette
- Motion style from the ANIMATION SYSTEM section
- Depth treatment from the ${design.depthStyle} approach`
}
