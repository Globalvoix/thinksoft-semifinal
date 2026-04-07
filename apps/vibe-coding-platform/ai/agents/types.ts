import z from 'zod/v3'

export const npmPackageSchema = z.object({
  name: z.string().describe('Exact npm package name as it appears on npmjs.com — e.g., "lucide-react" not "lucide", "framer-motion" not "motion"'),
  reason: z.string().describe('Why this package is needed — e.g., "Icon library for UI icons", "Animation engine for scroll reveals"'),
})

export type NpmPackage = z.infer<typeof npmPackageSchema>

export const promptAnalysisSchema = z.object({
  buildIntent: z.enum(['clone', 'project']).describe('Whether user is asking for a full clone of an existing app/site ("clone") or an original/custom product build ("project")'),
  cloneTargets: z.array(z.object({
    name: z.string().describe('Brand/app/site name to clone'),
    url: z.string().nullable().describe('If known, exact URL for the clone target'),
  })).describe('Clone targets extracted from prompt. Empty for non-clone requests.'),
  productCategory: z.string().describe('The product category identified from the prompt (e.g., fintech, healthcare, e-commerce, developer-tool, social-app)'),
  targetAudience: z.object({
    primary: z.string().describe('Primary audience description'),
    demographics: z.string().describe('Age range, profession, tech literacy level'),
    mentalState: z.string().describe('Cognitive load, time pressure, emotional state when using the product'),
    inferredDetails: z.string().describe('Audience details inferred but not explicitly stated in the prompt'),
  }),
  scaleSignal: z.enum(['single-landing-page', 'multi-page-site', 'web-app-simple', 'web-app-complex', 'full-stack-platform', 'dashboard-tool']).describe('The scale and scope of what is being built'),
  contentSignals: z.object({
    primaryContent: z.string().describe('What type of content dominates — data, text, media, forms, etc.'),
    contentDensity: z.enum(['sparse', 'moderate', 'dense']).describe('How much content per screen'),
    interactionModel: z.enum(['read-heavy', 'write-heavy', 'mixed', 'real-time']).describe('Primary user interaction pattern'),
  }),
  inferredTone: z.string().describe('The aesthetic/emotional tone inferred from the product category — e.g., "precision and trust" for fintech, "warmth and approachability" for education'),
  ambiguities: z.array(z.object({
    element: z.string().describe('What is ambiguous'),
    assumption: z.string().describe('What assumption the system is making'),
    confidence: z.enum(['low', 'medium', 'high']).describe('How confident the assumption is'),
  })).describe('Flagged ambiguities with default assumptions'),
  contradictions: z.array(z.object({
    tension: z.string().describe('Description of the contradiction'),
    sideA: z.string().describe('First side of the tension'),
    sideB: z.string().describe('Second side of the tension'),
  })).describe('Contradictions found in the prompt'),
  isViable: z.boolean().describe('Whether the prompt has enough signal to proceed — if false, a clarification is needed'),
  clarificationNeeded: z.string().nullable().describe('If isViable is false, what clarification is needed'),
})

export const promptAnalysisWithRawSchema = promptAnalysisSchema.extend({
  rawPrompt: z.string().describe('The original user prompt preserved for downstream agents'),
})

export type PromptAnalysis = z.infer<typeof promptAnalysisWithRawSchema>

export const briefSchema = z.object({
  emotionalBrief: z.string().describe('A 2-3 paragraph emotional brief that captures the soul of what this product should feel like to use'),
  productVision: z.string().describe('One sentence: what is this product and why does it matter'),
  userStory: z.string().describe('The core user story — "When [user] does [action], they should feel [emotion]"'),
  designPrinciples: z.array(z.string()).min(3).max(5).describe('3-5 design principles that should guide every downstream decision'),
  technicalRequirements: z.object({
    framework: z.string().describe('e.g., Next.js App Router'),
    styling: z.string().describe('e.g., Tailwind CSS'),
    backend: z.string().describe('e.g., Next.js API routes, none'),
    database: z.string().describe('e.g., Prisma + SQLite, none'),
    features: z.array(z.string()).describe('List of features to implement'),
  }),
  contentStrategy: z.object({
    heroMessage: z.string().describe('What the hero section should communicate'),
    valueProps: z.array(z.string()).describe('Key value propositions to surface'),
    socialProof: z.string().describe('What type of social proof is appropriate'),
  }),
  constraints: z.object({
    mustHave: z.array(z.string()).describe('Non-negotiable elements'),
    mustAvoid: z.array(z.string()).describe('Things to explicitly avoid'),
    budgetTier: z.enum(['mvp', 'polished', 'premium']).describe('Visual ambition level'),
  }),
})

export type Brief = z.infer<typeof briefSchema>

export const aestheticClassificationSchema = z.object({
  aestheticFamily: z.enum([
    'minimalist-systematic',
    'brutalist-raw',
    'editorial-magazine',
    'luxury-refined',
    'technical-terminal',
    'organic-natural',
    'playful-product',
    'corporate-enterprise',
    'developer-oss',
    'ai-native',
    'fintech-data',
  ]).describe('The single aesthetic family — never assign more than one'),
  visualTier: z.enum(['tier-1-minimal', 'tier-2-polished', 'tier-3-premium']).describe('Visual ambition level that controls which downstream agents fire'),
  densityClass: z.enum(['sparse', 'balanced', 'dense']).describe('Information density per screen'),
  motionPersonality: z.enum(['still', 'purposeful', 'expressive']).describe('How the product moves'),
  signatureElement: z.object({
    type: z.string().describe('What type of signature element — e.g., "typographic-hero", "hover-behavior", "grid-break", "color-moment", "scroll-behavior"'),
    description: z.string().describe('Detailed description of the signature element'),
    protectedDecision: z.boolean().describe('Always true — signature elements cannot be removed in critic pass'),
  }).describe('One distinctive design element that makes this product unique'),
  competitorAlignment: z.enum(['fit-in', 'stand-out']).describe('Whether the aesthetic aligns with or deliberately breaks from competitors'),
  briefAlignment: z.object({
    aligned: z.boolean().describe('Whether classification matches the brief tone'),
    notes: z.string().describe('Any tensions or adjustments'),
  }),
  skippedAgents: z.array(z.string()).describe('Agents that should be skipped based on visual tier — e.g., tier-1 skips atmosphere, animation, video, sound'),
})

export type AestheticClassification = z.infer<typeof aestheticClassificationSchema>

export const competitorResearchSchema = z.object({
  competitors: z.array(z.object({
    name: z.string(),
    url: z.string(),
    category: z.string(),
    visualPatterns: z.object({
      layout: z.string().describe('Layout pattern used — grid, sidebar, full-bleed, etc.'),
      colorScheme: z.string().describe('Primary colors and mode — dark/light'),
      typography: z.string().describe('Font choices and scale'),
      density: z.string().describe('Information density observation'),
      distinctiveElements: z.array(z.string()).describe('What makes this competitor visually distinctive'),
    }),
    techStack: z.string().nullable().describe('Known tech stack if discoverable'),
    designQuality: z.enum(['basic', 'good', 'excellent', 'exceptional']).describe('Overall design quality rating'),
  })).min(1).max(5).describe('Top competitors analyzed'),
  commonPatterns: z.object({
    layouts: z.array(z.string()).describe('Layout patterns common across competitors'),
    colors: z.array(z.string()).describe('Common color choices'),
    typography: z.array(z.string()).describe('Common font choices'),
    interactions: z.array(z.string()).describe('Common interaction patterns'),
  }),
  opportunities: z.array(z.string()).describe('Design opportunities — gaps in competitor offerings'),
  designBenchmark: z.string().describe('The quality bar set by the best competitor'),
})

export type CompetitorResearch = z.infer<typeof competitorResearchSchema>

export const trendResearchSchema = z.object({
  currentTrends: z.array(z.object({
    trend: z.string().describe('Name of the trend'),
    relevance: z.enum(['low', 'medium', 'high']).describe('How relevant to this product category'),
    examples: z.array(z.string()).describe('Real examples of this trend in production'),
    recommendation: z.string().describe('How to apply or avoid this trend'),
  })).describe('Current design trends for this category'),
  awardWinning: z.array(z.object({
    name: z.string(),
    url: z.string(),
    whyRelevant: z.string(),
  })).describe('Award-winning designs in the category from Awwwards/Dribbble'),
  emergingPatterns: z.array(z.string()).describe('Emerging patterns not yet mainstream'),
})

export type TrendResearch = z.infer<typeof trendResearchSchema>

export const userPsychologySchema = z.object({
  mentalModel: z.object({
    primaryTask: z.string().describe('What the user is trying to accomplish'),
    cognitiveLoad: z.enum(['low', 'medium', 'high']).describe('Expected cognitive load'),
    timeContext: z.enum(['leisure', 'productive', 'urgent', 'habitual']).describe('When/why users visit'),
    emotionalState: z.string().describe('Expected emotional state — stressed, curious, cautious, excited'),
  }),
  trustSignals: z.array(z.object({
    signal: z.string().describe('What trust signal is needed'),
    priority: z.enum(['critical', 'important', 'nice-to-have']),
    implementation: z.string().describe('How to implement this trust signal visually'),
  })).describe('Trust signals needed for this audience'),
  anxietyPoints: z.array(z.object({
    anxiety: z.string().describe('What the user might worry about'),
    mitigation: z.string().describe('How to mitigate through design'),
  })).describe('User anxiety points and mitigations'),
  conversionPsychology: z.object({
    primaryMotivation: z.string().describe('What motivates the user to convert'),
    barriers: z.array(z.string()).describe('Psychological barriers to conversion'),
    urgencyLevel: z.enum(['none', 'low', 'medium', 'high']).describe('How much urgency to create'),
  }),
})

export type UserPsychology = z.infer<typeof userPsychologySchema>

export const typographyDecisionSchema = z.object({
  displayFont: z.object({
    family: z.string().describe('Display/heading font family name'),
    source: z.enum(['google-fonts', 'adobe-fonts', 'fontshare', 'system']).describe('Where to load the font from'),
    weights: z.array(z.number()).describe('Font weights to load'),
    fallback: z.string().describe('CSS fallback stack'),
  }),
  bodyFont: z.object({
    family: z.string().describe('Body text font family name'),
    source: z.enum(['google-fonts', 'adobe-fonts', 'fontshare', 'system']),
    weights: z.array(z.number()),
    fallback: z.string(),
  }),
  monoFont: z.object({
    family: z.string(),
    source: z.enum(['google-fonts', 'adobe-fonts', 'fontshare', 'system']),
    weights: z.array(z.number()),
    fallback: z.string(),
  }),
  scale: z.object({
    ratio: z.number().describe('Type scale ratio — e.g., 1.125, 1.250, 1.333'),
    baseSize: z.number().describe('Base font size in px'),
    sizes: z.array(z.object({
      name: z.string().describe('Scale step name — e.g., xs, sm, base, lg, xl, 2xl, 3xl, 4xl, 5xl, 6xl, 7xl'),
      size: z.string(),
      lineHeight: z.string(),
      letterSpacing: z.string(),
    })).describe('Full type scale from xs to 7xl'),
  }),
  headingStyle: z.enum(['serif', 'sans-serif', 'display', 'slab', 'mono']),
  personality: z.string().describe('Typography personality description'),
  reasoning: z.string().describe('Why this typography was chosen based on the product and audience'),
})

export type TypographyDecision = z.infer<typeof typographyDecisionSchema>

export const colorSystemSchema = z.object({
  mode: z.enum(['light', 'dark', 'auto']).describe('Base color mode'),
  tokens: z.object({
    background: z.object({
      primary: z.string(),
      secondary: z.string(),
      tertiary: z.string(),
    }),
    surface: z.object({
      default: z.string(),
      raised: z.string(),
      overlay: z.string(),
    }),
    border: z.object({
      default: z.string(),
      subtle: z.string(),
      strong: z.string(),
    }),
    text: z.object({
      primary: z.string(),
      secondary: z.string(),
      tertiary: z.string(),
      inverse: z.string(),
    }),
    button: z.object({
      primaryBg: z.string(),
      primaryText: z.string(),
      primaryHover: z.string(),
      secondaryBg: z.string(),
      secondaryText: z.string(),
      secondaryHover: z.string(),
      destructiveBg: z.string(),
      destructiveText: z.string(),
    }),
    icon: z.object({
      primary: z.string(),
      secondary: z.string(),
      accent: z.string(),
    }),
    state: z.object({
      success: z.string(),
      warning: z.string(),
      error: z.string(),
      info: z.string(),
      successBg: z.string(),
      warningBg: z.string(),
      errorBg: z.string(),
      infoBg: z.string(),
    }),
    accent: z.object({
      primary: z.string(),
      secondary: z.string(),
      subtle: z.string(),
    }),
    link: z.object({
      default: z.string(),
      hover: z.string(),
      visited: z.string(),
    }),
  }).describe('Complete color token map with every UI element accounted for'),
  palette: z.object({
    primary: z.array(z.string()).describe('Primary color scale from lightest to darkest — 10 shades'),
    accent: z.array(z.string()).describe('Accent color scale — 10 shades'),
    neutral: z.array(z.string()).describe('Neutral/gray scale — 10 shades'),
  }),
  contrastChecks: z.array(z.object({
    foreground: z.string(),
    background: z.string(),
    ratio: z.number(),
    passes: z.enum(['AA', 'AAA', 'fail']),
  })).describe('WCAG contrast ratio checks for key text/bg combinations'),
  reasoning: z.string().describe('Why this color system was chosen'),
})

export type ColorSystem = z.infer<typeof colorSystemSchema>

export const densityDecisionSchema = z.object({
  overallDensity: z.enum(['compact', 'comfortable', 'spacious']),
  spacingScale: z.object({
    unit: z.number().describe('Base spacing unit in px — typically 4 or 8'),
    xs: z.string(),
    sm: z.string(),
    md: z.string(),
    lg: z.string(),
    xl: z.string(),
    '2xl': z.string(),
    '3xl': z.string(),
  }),
  gridSystem: z.object({
    columns: z.number().describe('Number of grid columns'),
    gutter: z.string().describe('Grid gutter size'),
    margin: z.string().describe('Grid margin size'),
    maxWidth: z.string().describe('Max content width'),
  }),
  componentDensity: z.array(z.object({
    component: z.string().describe('Component name — e.g., button, card, input, table-row, nav-item, modal, list-item'),
    padding: z.string(),
    gap: z.string(),
    minHeight: z.string().nullable(),
  })).describe('Per-component density specs'),
  sectionSpacing: z.object({
    betweenSections: z.string(),
    withinSection: z.string(),
    heroToContent: z.string(),
  }),
  reasoning: z.string(),
})

export type DensityDecision = z.infer<typeof densityDecisionSchema>

export const iconDecisionSchema = z.object({
  iconType: z.enum(['2d-static', '2d-animated', '3d-static', '3d-animated']).describe('Type of icons to use'),
  library: z.string().describe('Primary icon library — lucide, phosphor, radix-icons, iconoir, etc.'),
  style: z.enum(['outline', 'filled', 'duotone', 'thin', 'bold']),
  size: z.object({
    sm: z.string(),
    md: z.string(),
    lg: z.string(),
    xl: z.string(),
  }),
  strokeWidth: z.number().nullable().describe('Stroke width for outline icons'),
  animationLibrary: z.string().nullable().describe('If animated — lottie, etc.'),
  threeD: z.object({
    library: z.string(),
    style: z.string(),
  }).nullable().describe('If 3D icons — spline, etc.'),
  usageMap: z.array(z.object({
    location: z.string().describe('Where this icon is used — e.g., nav-home, feature-speed, button-submit, empty-state'),
    icon: z.string(),
    size: z.string(),
    context: z.string(),
  })).describe('Where to use which icons — nav, features, buttons, etc.'),
  npmPackages: z.array(npmPackageSchema).describe('Exact npm packages to install for icons — e.g., [{name: "lucide-react", reason: "Primary icon library"}]'),
  reasoning: z.string(),
})

export type IconDecision = z.infer<typeof iconDecisionSchema>

export const imageDecisionSchema = z.object({
  images: z.array(z.object({
    location: z.string().describe('Where in the layout — hero, feature-section, testimonial, about, etc.'),
    type: z.enum(['photo', 'illustration', 'abstract', 'screenshot', 'avatar', 'icon-illustration']),
    style: z.string().describe('Visual style — e.g., warm natural photography, flat illustration, 3D render'),
    aspectRatio: z.string().describe('e.g., 16:9, 1:1, 4:3'),
    size: z.enum(['small', 'medium', 'large', 'full-bleed']),
    source: z.string().describe('Where to source — pexels, unsplash, picsum, css-generated, placeholder'),
    searchQuery: z.string().describe('Search query for finding the right image'),
    altText: z.string().describe('Accessibility alt text'),
    treatment: z.string().describe('Post-processing — blur, overlay, grayscale, rounded, etc.'),
  })).describe('All images to include in the design'),
  strategy: z.string().describe('Overall image strategy reasoning'),
  placeholderApproach: z.string().describe('How to handle loading — blurhash, skeleton, blur-up, etc.'),
  npmPackages: z.array(npmPackageSchema).describe('Exact npm packages for image handling — e.g., [{name: "sharp", reason: "Image optimization"}]. Empty array if no extra packages needed.'),
})

export type ImageDecision = z.infer<typeof imageDecisionSchema>

export const videoDecisionSchema = z.object({
  includeVideo: z.boolean().describe('Whether to include video at all'),
  videos: z.array(z.object({
    location: z.string().describe('Where — hero-bg, feature-demo, testimonial, etc.'),
    type: z.enum(['background-loop', 'demo-video', 'testimonial', 'product-showcase', 'lottie-animation']),
    source: z.string().describe('Source — pexels, lottie, hls-stream, css-animation-fallback'),
    autoplay: z.boolean(),
    loop: z.boolean(),
    muted: z.boolean(),
    controls: z.boolean(),
    fallback: z.string().describe('What to show if video cannot load'),
    searchQuery: z.string().nullable().describe('Search query for stock video'),
  })).describe('Videos to include'),
  npmPackages: z.array(npmPackageSchema).describe('Exact npm packages for video — e.g., [{name: "hls.js", reason: "HLS streaming"}] or [{name: "lottie-react", reason: "Lottie animation playback"}]. Empty array if no packages needed.'),
  reasoning: z.string(),
})

export type VideoDecision = z.infer<typeof videoDecisionSchema>

export const atmosphereDecisionSchema = z.object({
  includeAtmosphere: z.boolean().describe('Whether any atmosphere effects are needed'),
  noise: z.object({
    enabled: z.boolean(),
    intensity: z.enum(['subtle', 'moderate', 'heavy']).nullable(),
    implementation: z.string().nullable().describe('SVG noise filter, grainy.js, CSS, etc.'),
  }),
  gradients: z.object({
    enabled: z.boolean(),
    type: z.enum(['linear', 'radial', 'mesh', 'conic']).nullable(),
    colors: z.array(z.string()).nullable(),
    animated: z.boolean().nullable(),
    implementation: z.string().nullable(),
  }),
  texture: z.object({
    enabled: z.boolean(),
    type: z.string().nullable().describe('Grain, paper, fabric, geometric, etc.'),
    implementation: z.string().nullable(),
  }),
  depth: z.object({
    enabled: z.boolean(),
    type: z.string().nullable().describe('Parallax layers, glass layers, z-depth, etc.'),
    implementation: z.string().nullable(),
  }),
  threeDBackground: z.object({
    enabled: z.boolean(),
    library: z.string().nullable().describe('Three.js, Vanta.js, etc.'),
    effect: z.string().nullable().describe('Waves, fog, birds, globe, etc.'),
  }),
  npmPackages: z.array(npmPackageSchema).describe('Exact npm packages for atmosphere effects — e.g., [{name: "three", reason: "3D rendering engine"}, {name: "vanta", reason: "Pre-built 3D backgrounds"}]. Empty array if CSS-only.'),
  reasoning: z.string(),
})

export type AtmosphereDecision = z.infer<typeof atmosphereDecisionSchema>

export const animationDecisionSchema = z.object({
  includeAnimations: z.boolean(),
  library: z.string().describe('Primary animation library — gsap, motion, lottie, css-only, etc.'),
  animations: z.array(z.object({
    target: z.string().describe('What element — hero-text, feature-cards, nav, buttons, etc.'),
    type: z.string().describe('Animation type — fade-up, stagger, scroll-trigger, parallax, spring, etc.'),
    trigger: z.enum(['on-load', 'on-scroll', 'on-hover', 'on-click', 'on-focus']),
    duration: z.string().describe('e.g., 0.3s, 0.6s, 1s'),
    easing: z.string().describe('e.g., ease-out, spring(1, 80, 10), cubic-bezier'),
    delay: z.string().nullable(),
    implementation: z.string().describe('Specific code pattern to use'),
  })).describe('All animations to implement'),
  scrollAnimations: z.object({
    parallax: z.boolean(),
    progressBar: z.boolean(),
    sectionReveals: z.boolean(),
    stickyElements: z.boolean(),
  }),
  pageTransitions: z.object({
    enabled: z.boolean(),
    type: z.string().nullable(),
  }),
  reducedMotion: z.string().describe('How to handle prefers-reduced-motion'),
  npmPackages: z.array(npmPackageSchema).describe('Exact npm packages for animations — e.g., [{name: "framer-motion", reason: "React animation library"}, {name: "gsap", reason: "ScrollTrigger animations"}]'),
  reasoning: z.string(),
})

export type AnimationDecision = z.infer<typeof animationDecisionSchema>

export const structureDecisionSchema = z.object({
  componentTree: z.array(z.object({
    name: z.string().describe('Component name — e.g., HeroSection, FeatureGrid, Navbar'),
    type: z.enum(['layout', 'section', 'composite', 'primitive', 'utility']),
    children: z.array(z.string()).describe('Child component names'),
    props: z.array(z.object({
      name: z.string().describe('Prop name'),
      type: z.string().describe('TypeScript type'),
    })).describe('Expected props with types'),
    file: z.string().describe('File path — e.g., components/sections/hero.tsx'),
  })).describe('Full component tree'),
  pages: z.array(z.object({
    route: z.string().describe('Route path — e.g., /, /about, /dashboard'),
    components: z.array(z.string()).describe('Components used on this page in order'),
    file: z.string().describe('File path'),
  })).describe('Pages and their component composition'),
  layouts: z.array(z.object({
    name: z.string(),
    file: z.string(),
    appliesTo: z.array(z.string()).describe('Which routes use this layout'),
  })),
  fileStructure: z.array(z.object({
    path: z.string().describe('File path'),
    description: z.string().describe('What this file contains'),
  })).describe('File path to description mapping'),
})

export type StructureDecision = z.infer<typeof structureDecisionSchema>

export const microinteractionDecisionSchema = z.object({
  interactions: z.array(z.object({
    component: z.string().describe('Which component'),
    gesture: z.enum(['hover', 'press', 'focus', 'drag', 'long-press', 'swipe']),
    behavior: z.string().describe('What happens — scale, color shift, spring, magnetic, etc.'),
    implementation: z.string().describe('Code pattern — motion whileHover, CSS :hover, useGesture, etc.'),
    library: z.string().describe('Which library to use'),
    timing: z.string().describe('Duration and easing'),
  })).describe('All microinteractions'),
  soundBindings: z.array(z.object({
    component: z.string(),
    event: z.string(),
    sound: z.string(),
  })).nullable().describe('Sound effects if appropriate'),
  npmPackages: z.array(npmPackageSchema).describe('Exact npm packages for microinteractions — e.g., [{name: "@use-gesture/react", reason: "Gesture recognition"}, {name: "framer-motion", reason: "Spring physics"}]'),
  reasoning: z.string(),
})

export type MicrointeractionDecision = z.infer<typeof microinteractionDecisionSchema>

export const statesTransitionsSchema = z.object({
  componentStates: z.array(z.object({
    component: z.string().describe('Component name'),
    states: z.object({
      default: z.string().describe('Default/at-rest appearance'),
      hover: z.string().describe('Cursor approach behavior'),
      active: z.string().describe('Being clicked/pressed'),
      focus: z.string().describe('Keyboard navigation'),
      loading: z.string().describe('Waiting for data'),
      empty: z.string().describe('No data yet'),
      error: z.string().describe('Something broke'),
      disabled: z.string().describe('Action unavailable'),
    }),
    transitions: z.array(z.object({
      transition: z.string().describe('State transition — e.g., default->hover, default->focus, loading->populated'),
      duration: z.string(),
      easing: z.string(),
      properties: z.array(z.string()),
    })).describe('Transition specs between states'),
  })).describe('Every component with all 8 states and transitions'),
})

export type StatesTransitions = z.infer<typeof statesTransitionsSchema>

export const accessibilitySpecSchema = z.object({
  contrastIssues: z.array(z.object({
    element: z.string(),
    issue: z.string(),
    fix: z.string(),
  })).describe('Contrast issues flagged back to color agent'),
  keyboardNav: z.array(z.object({
    component: z.string(),
    tabOrder: z.number(),
    escBehavior: z.string().nullable(),
    enterBehavior: z.string().nullable(),
    arrowBehavior: z.string().nullable(),
  })).describe('Keyboard navigation spec per component'),
  ariaLabels: z.array(z.object({
    element: z.string().describe('Interactive element name'),
    label: z.string().describe('ARIA label text'),
  })).describe('ARIA labels for every interactive element'),
  focusRings: z.object({
    style: z.string().describe('Focus ring CSS — e.g., ring-2 ring-offset-2 ring-blue-500'),
    visible: z.boolean().describe('Always true — never hide focus rings'),
  }),
  motionSafety: z.array(z.object({
    animation: z.string(),
    reducedMotionAlternative: z.string(),
  })).describe('Every animation with its reduced-motion fallback'),
  liveRegions: z.array(z.object({
    element: z.string(),
    ariaLive: z.enum(['polite', 'assertive', 'off']),
    purpose: z.string(),
  })).describe('Elements that need aria-live for screen readers'),
})

export type AccessibilitySpec = z.infer<typeof accessibilitySpecSchema>

export const synthesisValidationSchema = z.object({
  conflicts: z.array(z.object({
    agentA: z.string(),
    agentB: z.string(),
    conflict: z.string(),
    resolution: z.string(),
    severity: z.enum(['low', 'medium', 'high', 'critical']),
  })).describe('Conflicts between agent outputs'),
  isValid: z.boolean().describe('Whether the combined spec is valid and ready for coding'),
  adjustments: z.array(z.object({
    agent: z.string(),
    field: z.string(),
    oldValue: z.string(),
    newValue: z.string(),
    reason: z.string(),
  })).describe('Adjustments made to resolve conflicts'),
})

export type SynthesisValidation = z.infer<typeof synthesisValidationSchema>

export interface PipelineContext {
  userPrompt: string
  conversationContext: string
  phase1?: {
    promptAnalysis: PromptAnalysis
    brief: Brief
    aestheticClassification: AestheticClassification
  }
  phase2?: {
    competitorResearch: CompetitorResearch
    topCompetitorScreenshot?: string
    referenceScreenshots?: Array<{
      url: string
      screenshot: string
      source: 'clone-target' | 'competitor' | 'inspiration'
    }>
    trendResearch: TrendResearch
    userPsychology: UserPsychology
  }
  phase3?: {
    typography: TypographyDecision
    colorSystem: ColorSystem
    density: DensityDecision
    icons: IconDecision
    images: ImageDecision
    video: VideoDecision
    atmosphere: AtmosphereDecision
    animation: AnimationDecision
    structure: StructureDecision
    microinteractions: MicrointeractionDecision
    statesTransitions: StatesTransitions
    accessibility: AccessibilitySpec
    synthesisValidation: SynthesisValidation
  }
}
