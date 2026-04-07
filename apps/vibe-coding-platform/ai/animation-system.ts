import z from 'zod/v3'

export const animationScoresSchema = z.object({
  visualAmbition: z
    .number()
    .min(0)
    .max(10)
    .describe(
      'How flashy should the app be? 0 = utility/dashboard, 10 = agency portfolio. SaaS landing = 6-7, dev tool = 2-3, AI product = 5, e-commerce = 5-6, creative portfolio = 9-10.'
    ),
  performanceBudget: z
    .number()
    .min(0)
    .max(10)
    .describe(
      'How fast must it load? 10 = instant (dashboards, tools), 5 = acceptable delay (portfolios), 3 = heavy is OK (art sites). Mobile-first = 8+.'
    ),
  complexityCeiling: z
    .number()
    .min(0)
    .max(10)
    .describe(
      'How complex can the code be? 0 = beginner can maintain, 10 = senior dev required. CRUD = 2, SaaS = 5, Three.js heavy = 8-9.'
    ),
  userContext: z
    .number()
    .min(0)
    .max(10)
    .describe(
      'Is the user technical enough to maintain this? 0 = non-technical, 10 = senior dev. Inferred from prompt language and project type.'
    ),
  appType: z
    .enum([
      'saas_landing',
      'developer_tool',
      'agency_portfolio',
      'ai_product',
      'ecommerce',
      'startup_mvp',
      'creative_portfolio',
      'blog',
      'dashboard',
      'documentation',
      'social_app',
      'healthcare',
      'fintech',
      'other',
    ])
    .describe('The type of application being built'),
})

export type AnimationScores = z.infer<typeof animationScoresSchema>

export type AnimationTier =
  | 'css-only'
  | 'css-framer'
  | 'css-threejs'
  | 'css-spline'
  | 'css-lottie'

export interface AnimationDecision {
  tier: AnimationTier
  premiumLibrary: string | null
  allowedLibraries: string[]
  patterns: string[]
  dependencies: string[]
  instruction: string
}

const APP_TYPE_DEFAULTS: Record<
  string,
  { tier: AnimationTier; reason: string }
> = {
  saas_landing: {
    tier: 'css-framer',
    reason: 'Scroll reveals, text animations, section transitions',
  },
  developer_tool: {
    tier: 'css-only',
    reason: 'Clean, fast, no distraction',
  },
  agency_portfolio: {
    tier: 'css-threejs',
    reason: 'Visual impact IS the product',
  },
  ai_product: {
    tier: 'css-framer',
    reason: 'Smart-looking, not overwhelming',
  },
  ecommerce: {
    tier: 'css-framer',
    reason: 'Smooth transitions, product hovers',
  },
  startup_mvp: {
    tier: 'css-only',
    reason: 'Fast to build, looks polished',
  },
  creative_portfolio: {
    tier: 'css-threejs',
    reason: 'Maximum visual impact',
  },
  blog: { tier: 'css-only', reason: 'Content-first, fast loading' },
  dashboard: {
    tier: 'css-only',
    reason: 'Data-heavy, performance critical',
  },
  documentation: {
    tier: 'css-only',
    reason: 'Utility-first, zero distraction',
  },
  social_app: {
    tier: 'css-framer',
    reason: 'Smooth interactions, engaging transitions',
  },
  healthcare: {
    tier: 'css-only',
    reason: 'Clean, calm, accessible — no aggressive animations',
  },
  fintech: {
    tier: 'css-framer',
    reason: 'Precise, purposeful micro-interactions only',
  },
  other: { tier: 'css-framer', reason: 'Balanced default' },
}

export function computeAnimationTier(scores: AnimationScores): AnimationTier {
  const appDefault = APP_TYPE_DEFAULTS[scores.appType]

  const ambitionScore =
    (scores.visualAmbition * 2 +
      (10 - scores.performanceBudget) +
      scores.complexityCeiling +
      scores.userContext) /
    5

  if (ambitionScore <= 3) return 'css-only'
  if (ambitionScore <= 5) return appDefault?.tier === 'css-only' ? 'css-only' : 'css-framer'
  if (ambitionScore <= 7) return appDefault?.tier || 'css-framer'
  if (ambitionScore <= 9) return 'css-spline'
  return 'css-threejs'
}

const CSS_PATTERNS = `### CSS Animation Patterns (always available)
- **Aurora mesh gradient**: 4 radial gradients with @keyframes translate, creates flowing color background
- **Shimmer loading skeleton**: linear-gradient animation sliding across placeholder elements
- **Floating blob morphing**: border-radius keyframes + transform for organic shapes
- **Animated noise overlay**: feTurbulence SVG filter for subtle texture
- **Glowing card border**: background conic-gradient with rotation animation
- **Grid dot background**: radial-gradient repeat pattern
- **Gradient text animation**: background-clip text + gradient position shift
- **Typewriter cursor blink**: step() animation on border-right
- **Smooth hover lifts**: transform translateY + box-shadow transition
- **Skeleton pulse**: opacity keyframe on placeholder blocks`

const FRAMER_PATTERNS = `### Framer Motion Patterns (premium tier)
- **Staggered card entrance**: variants with staggerChildren, whileInView trigger
- **Layout animations**: layoutId for shared element transitions between routes
- **AnimatePresence**: exit animations for route/component unmounts
- **Scroll-linked progress**: useScroll + useTransform for parallax effects
- **Gesture interactions**: whileHover, whileTap, drag with spring physics
- **Page transitions**: motion.div with initial/animate/exit + AnimatePresence
- **Stagger text reveal**: split text into spans, animate with staggerChildren
- **Magnetic button effect**: useMotionValue + useTransform on mousemove
- **Number counter**: useSpring + useInView for animated counting
- Use \`framer-motion\` package. Do NOT use GSAP — Framer Motion only.`

const THREEJS_PATTERNS = `### Three.js Patterns (premium tier — ONE canvas per page)
- **Particle field**: BufferGeometry + Points material, mouse-reactive
- **Floating geometric shapes**: IcosahedronGeometry with slow rotation
- **Interactive cursor ripple**: Raycaster + vertex displacement on plane
- **Abstract fluid blob**: ShaderMaterial with simplex noise
- **Connecting dots network**: LineSegments with proximity-based connections
- **Gradient orb**: custom ShaderMaterial with animated color stops
- Use @react-three/fiber and @react-three/drei for React integration
- MUST lazy-load: \`const Scene = dynamic(() => import('./Scene'), { ssr: false })\`
- Only ONE <Canvas> per page`

const SPLINE_PATTERNS = `### Spline Patterns (premium tier — ONE embed per page)
- **Hero 3D object**: @splinetool/react-spline embed, interactive
- **Interactive product mockup**: embedded Spline scene with event handlers
- **Floating abstract shape**: ambient 3D decoration
- MUST lazy-load: \`const Spline = dynamic(() => import('@splinetool/react-spline'), { ssr: false })\`
- Only ONE Spline embed per page maximum`

const LOTTIE_PATTERNS = `### Lottie Patterns (premium tier — micro-interactions)
- **Feature illustration loop**: LottieFiles JSON embed
- **Loading state animation**: small looping indicator
- **Success/error micro-feedback**: one-shot animation on state change
- **Empty state illustration**: friendly animation when no data
- Use \`lottie-react\` package, lazy-load animation JSON files`

const TIER_CONFIG: Record<
  AnimationTier,
  {
    premiumLibrary: string | null
    dependencies: string[]
    patterns: string
  }
> = {
  'css-only': {
    premiumLibrary: null,
    dependencies: [],
    patterns: '',
  },
  'css-framer': {
    premiumLibrary: 'framer-motion',
    dependencies: ['framer-motion'],
    patterns: FRAMER_PATTERNS,
  },
  'css-threejs': {
    premiumLibrary: 'three',
    dependencies: ['@react-three/fiber', '@react-three/drei', 'three'],
    patterns: THREEJS_PATTERNS,
  },
  'css-spline': {
    premiumLibrary: '@splinetool/react-spline',
    dependencies: ['@splinetool/react-spline'],
    patterns: SPLINE_PATTERNS,
  },
  'css-lottie': {
    premiumLibrary: 'lottie-react',
    dependencies: ['lottie-react'],
    patterns: LOTTIE_PATTERNS,
  },
}

export function getAnimationDecision(
  scores: AnimationScores
): AnimationDecision {
  const tier = computeAnimationTier(scores)
  const config = TIER_CONFIG[tier]
  const appDefault = APP_TYPE_DEFAULTS[scores.appType]

  const patterns: string[] = [CSS_PATTERNS]
  if (config.patterns) {
    patterns.push(config.patterns)
  }

  let instruction = ''

  switch (tier) {
    case 'css-only':
      instruction = `CSS-ONLY animations. ${appDefault?.reason || 'Keep it clean and performant.'}
DO NOT import framer-motion, Three.js, Spline, or Lottie. Zero JS animation libraries.
CSS transitions, @keyframes, and transforms are your entire toolkit. Make them excellent.`
      break

    case 'css-framer':
      instruction = `CSS + Framer Motion. ${appDefault?.reason || 'Balanced animations.'}
Framer Motion for entrance animations, layout transitions, scroll-linked effects, and gestures.
CSS for gradients, hovers, skeletons, and base micro-interactions.
DO NOT use Three.js, Spline, GSAP, or Lottie. Framer Motion is the ONLY JS animation library.`
      break

    case 'css-threejs':
      instruction = `CSS + Three.js (@react-three/fiber). ${appDefault?.reason || 'High visual impact.'}
Three.js for ONE hero visual element (particle field, floating shapes, or fluid blob).
CSS for all other animations (hovers, transitions, gradients).
MUST lazy-load the Three.js scene. Only ONE <Canvas> element per page.
DO NOT use Framer Motion, Spline, GSAP, or Lottie. Three.js is the ONLY JS animation library.`
      break

    case 'css-spline':
      instruction = `CSS + Spline. ${appDefault?.reason || 'Premium 3D moments.'}
Spline for ONE hero 3D embed (interactive object or product mockup).
CSS for all other animations.
MUST lazy-load the Spline component. Only ONE embed per page.
DO NOT use Framer Motion, Three.js, GSAP, or Lottie. Spline is the ONLY JS animation library.`
      break

    case 'css-lottie':
      instruction = `CSS + Lottie. ${appDefault?.reason || 'Lightweight animated illustrations.'}
Lottie for feature illustrations, loading states, and micro-feedback animations.
CSS for all other animations.
Lazy-load Lottie JSON files.
DO NOT use Framer Motion, Three.js, Spline, or GSAP. Lottie is the ONLY JS animation library.`
      break
  }

  return {
    tier,
    premiumLibrary: config.premiumLibrary,
    allowedLibraries: config.dependencies,
    patterns,
    dependencies: config.dependencies,
    instruction,
  }
}

export function formatAnimationForPrompt(
  decision: AnimationDecision
): string {
  return `## ANIMATION SYSTEM (Tier: ${decision.tier})

### Instruction
${decision.instruction}

### Premium Library
${decision.premiumLibrary ? `\`${decision.premiumLibrary}\`` : 'None — CSS only'}

### Allowed Libraries
${decision.allowedLibraries.length ? decision.allowedLibraries.map((l) => `- \`${l}\``).join('\n') : '- None (CSS only)'}

### Available Patterns
${decision.patterns.join('\n\n')}

### HARD RULE
CSS is always the base. You get exactly ONE premium animation library on top (or none). Never import a second JS animation library. This constraint produces better, more cohesive design.`
}
