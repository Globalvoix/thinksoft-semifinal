import type {
  PipelineContext,
  PromptAnalysis,
  Brief,
  AestheticClassification,
  VideoDecision,
  AtmosphereDecision,
  AnimationDecision,
  StructureDecision,
  MicrointeractionDecision,
  StatesTransitions,
  AccessibilitySpec,
  SynthesisValidation,
} from './types'
import { formatWhitelistForPrompt } from '../constraints'
import { runPromptAnalyst } from './phase1/prompt-analyst'
import { runBriefOptimizer } from './phase1/brief-optimizer'
import { runAestheticClassifier } from './phase1/aesthetic-classifier'
import { runCompetitorResearch } from './phase2/competitor-research'
import { runInspirationScreenshotResearch, runTrendResearch } from './phase2/trend-research'
import { runUserPsychology } from './phase2/user-psychology'
import { runTypographyAgent } from './phase3/typography'
import { runColorSystemAgent } from './phase3/color-system'
import { runDensityAgent } from './phase3/density'
import { runIconAgent } from './phase3/icon'
import { runImageAgent } from './phase3/image'
import { runVideoAgent } from './phase3/video'
import { runAtmosphereAgent } from './phase3/atmosphere'
import { runAnimationAgent } from './phase3/animation'
import { runStructureAgent } from './phase3/structure'
import { runMicrointeractionAgent } from './phase3/microinteraction'
import { runStatesTransitionsAgent } from './phase3/states-transitions'
import { runAccessibilityAgent } from './phase3/accessibility'
import { runSynthesisValidator } from './phase3/synthesis-validator'
import { buildCodingPipeline, formatCodingStepForPrompt } from './phase4/coding-agents'

export interface PipelineProgress {
  phase: string
  agent: string
  status: 'running' | 'complete' | 'error'
  detail?: string
}

export class PipelineNonViableError extends Error {
  constructor(public clarification: string) {
    super(clarification)
    this.name = 'PipelineNonViableError'
  }
}

type ProgressCallback = (progress: PipelineProgress) => void

function report(cb: ProgressCallback | undefined, progress: PipelineProgress) {
  if (cb) cb(progress)
  console.log(`[Pipeline] ${progress.phase} > ${progress.agent}: ${progress.status}${progress.detail ? ` — ${progress.detail}` : ''}`)
}

export async function runPhase1(
  userPrompt: string,
  conversationContext: string,
  onProgress?: ProgressCallback
): Promise<PipelineContext['phase1']> {
  report(onProgress, { phase: 'Phase 1', agent: 'Prompt Analyst', status: 'running' })
  const promptAnalysis: PromptAnalysis = await runPromptAnalyst(userPrompt, conversationContext)
  report(onProgress, { phase: 'Phase 1', agent: 'Prompt Analyst', status: 'complete', detail: `Category: ${promptAnalysis.productCategory}` })

  if (!promptAnalysis.isViable) {
    throw new PipelineNonViableError(
      promptAnalysis.clarificationNeeded || 'The prompt is too vague to proceed.'
    )
  }

  report(onProgress, { phase: 'Phase 1', agent: 'Brief Optimizer', status: 'running' })
  const brief: Brief = await runBriefOptimizer(promptAnalysis)
  report(onProgress, { phase: 'Phase 1', agent: 'Brief Optimizer', status: 'complete', detail: brief.productVision })

  report(onProgress, { phase: 'Phase 1', agent: 'Aesthetic Classifier', status: 'running' })
  const aestheticClassification: AestheticClassification = await runAestheticClassifier(promptAnalysis, brief)
  report(onProgress, { phase: 'Phase 1', agent: 'Aesthetic Classifier', status: 'complete', detail: `${aestheticClassification.aestheticFamily} / ${aestheticClassification.visualTier}` })

  return { promptAnalysis, brief, aestheticClassification }
}

export async function runPhase2(
  ctx: PipelineContext,
  onProgress?: ProgressCallback
): Promise<PipelineContext['phase2']> {
  const { phase1 } = ctx
  if (!phase1) throw new Error('Phase 1 must complete before Phase 2')
  const intent = phase1.promptAnalysis.buildIntent

  report(onProgress, {
    phase: 'Phase 2',
    agent: 'Research Agents',
    status: 'running',
    detail: intent === 'clone'
      ? 'Clone intent detected — prioritizing Firecrawl screenshot collection + competitor analysis'
      : 'Project intent detected — gathering UI inspirations + competitor screenshots',
  })

  const [competitorResult, trendResearch, userPsychology, inspirationScreenshots] = await Promise.all([
    runCompetitorResearch(phase1.promptAnalysis, phase1.brief).then(result => {
      report(onProgress, { phase: 'Phase 2', agent: 'Competitor Research', status: 'complete', detail: `Found ${result.research.competitors.length} competitors${result.topCompetitorScreenshot ? ' (screenshot captured)' : ''}` })
      return result
    }).catch(err => {
      console.error('[Pipeline] Competitor Research failed:', err?.message)
      report(onProgress, { phase: 'Phase 2', agent: 'Competitor Research', status: 'error', detail: 'Skipped due to error' })
      return { research: { competitors: [], commonPatterns: { layouts: [], colors: [], typography: [], interactions: [] }, opportunities: [], designBenchmark: 'No benchmark available' }, topCompetitorScreenshot: null, referenceScreenshots: [] }
    }),
    runTrendResearch(phase1.promptAnalysis, phase1.brief).then(result => {
      report(onProgress, { phase: 'Phase 2', agent: 'Trend Research', status: 'complete', detail: `Found ${result.currentTrends.length} trends` })
      return result
    }).catch(err => {
      console.error('[Pipeline] Trend Research failed:', err?.message)
      report(onProgress, { phase: 'Phase 2', agent: 'Trend Research', status: 'error', detail: 'Skipped due to error' })
      return { currentTrends: [], awardWinning: [], emergingPatterns: [] }
    }),
    runUserPsychology(phase1.promptAnalysis, phase1.brief).then(result => {
      report(onProgress, { phase: 'Phase 2', agent: 'User Psychology', status: 'complete', detail: result.mentalModel.primaryTask })
      return result
    }).catch(err => {
      console.error('[Pipeline] User Psychology failed:', err?.message)
      report(onProgress, { phase: 'Phase 2', agent: 'User Psychology', status: 'error', detail: 'Skipped due to error' })
      return { mentalModel: { primaryTask: 'Unknown', cognitiveLoad: 'medium' as const, timeContext: 'productive' as const, emotionalState: 'neutral' }, trustSignals: [], anxietyPoints: [], conversionPsychology: { primaryMotivation: 'Unknown', barriers: [], urgencyLevel: 'none' as const } }
    }),
    runInspirationScreenshotResearch(phase1.promptAnalysis).then(result => {
      if (result.length > 0) {
        report(onProgress, { phase: 'Phase 2', agent: 'Inspiration Screenshots', status: 'complete', detail: `${result.length} inspiration screenshots captured` })
      }
      return result
    }).catch(err => {
      console.error('[Pipeline] Inspiration screenshot research failed:', err?.message)
      report(onProgress, { phase: 'Phase 2', agent: 'Inspiration Screenshots', status: 'error', detail: 'Skipped due to error' })
      return []
    }),
  ])

  return {
    competitorResearch: competitorResult.research,
    topCompetitorScreenshot: competitorResult.topCompetitorScreenshot ?? undefined,
    referenceScreenshots: [...competitorResult.referenceScreenshots, ...inspirationScreenshots],
    trendResearch,
    userPsychology,
  }
}

export async function runPhase3(
  ctx: PipelineContext,
  onProgress?: ProgressCallback
): Promise<PipelineContext['phase3']> {
  const { phase1 } = ctx
  if (!phase1 || !ctx.phase2) throw new Error('Phases 1 and 2 must complete before Phase 3')

  const skippedAgents = new Set(phase1.aestheticClassification.skippedAgents)

  report(onProgress, { phase: 'Phase 3', agent: 'Design Agents (batch 1)', status: 'running', detail: 'Typography, Color, Density running in parallel' })
  const [typography, colorSystem, density] = await Promise.all([
    runTypographyAgent(ctx).then(result => {
      report(onProgress, { phase: 'Phase 3', agent: 'Typography', status: 'complete', detail: `${result.displayFont.family} + ${result.bodyFont.family}` })
      return result
    }),
    runColorSystemAgent(ctx).then(result => {
      report(onProgress, { phase: 'Phase 3', agent: 'Color System', status: 'complete', detail: `Mode: ${result.mode}` })
      return result
    }),
    runDensityAgent(ctx).then(result => {
      report(onProgress, { phase: 'Phase 3', agent: 'Density', status: 'complete', detail: result.overallDensity })
      return result
    }),
  ])

  report(onProgress, { phase: 'Phase 3', agent: 'Design Agents (batch 2)', status: 'running', detail: 'Icon, Image, Video, Atmosphere, Animation running in parallel' })
  const [icons, images, video, atmosphere, animation] = await Promise.all([
    runIconAgent(ctx).then(result => {
      report(onProgress, { phase: 'Phase 3', agent: 'Icon', status: 'complete', detail: `${result.library} (${result.style})` })
      return result
    }),
    runImageAgent(ctx).then(result => {
      report(onProgress, { phase: 'Phase 3', agent: 'Image', status: 'complete', detail: `${result.images.length} images` })
      return result
    }),
    (skippedAgents.has('video')
      ? Promise.resolve({ includeVideo: false, videos: [], npmPackages: [], reasoning: 'Skipped by visual tier' } as VideoDecision)
      : runVideoAgent(ctx).then(result => {
          report(onProgress, { phase: 'Phase 3', agent: 'Video', status: 'complete', detail: result.includeVideo ? 'Included' : 'Not needed' })
          return result
        })),
    (skippedAgents.has('atmosphere')
      ? Promise.resolve({
          includeAtmosphere: false,
          noise: { enabled: false, intensity: null, implementation: null },
          gradients: { enabled: false, type: null, colors: null, animated: null, implementation: null },
          texture: { enabled: false, type: null, implementation: null },
          depth: { enabled: false, type: null, implementation: null },
          threeDBackground: { enabled: false, library: null, effect: null },
          npmPackages: [],
          reasoning: 'Skipped by visual tier',
        } as AtmosphereDecision)
      : runAtmosphereAgent(ctx).then(result => {
          report(onProgress, { phase: 'Phase 3', agent: 'Atmosphere', status: 'complete', detail: result.includeAtmosphere ? 'Active' : 'Skipped' })
          return result
        })),
    (skippedAgents.has('animation')
      ? Promise.resolve({
          includeAnimations: false,
          library: 'css-only',
          animations: [],
          scrollAnimations: { parallax: false, progressBar: false, sectionReveals: false, stickyElements: false },
          pageTransitions: { enabled: false, type: null },
          reducedMotion: 'Not applicable — no animations',
          npmPackages: [],
          reasoning: 'Skipped by visual tier',
        } as AnimationDecision)
      : runAnimationAgent(ctx).then(result => {
          report(onProgress, { phase: 'Phase 3', agent: 'Animation', status: 'complete', detail: result.includeAnimations ? result.library : 'None' })
          return result
        })),
  ])

  const partialPhase3 = { typography, colorSystem, density, icons, images, video, atmosphere, animation }
  const ctxWithPartial: PipelineContext = {
    ...ctx,
    phase3: {
      ...partialPhase3,
      structure: null as unknown as StructureDecision,
      microinteractions: null as unknown as MicrointeractionDecision,
      statesTransitions: null as unknown as StatesTransitions,
      accessibility: null as unknown as AccessibilitySpec,
      synthesisValidation: null as unknown as SynthesisValidation,
    },
  }

  report(onProgress, { phase: 'Phase 3', agent: 'Structure + Interactions', status: 'running', detail: 'Structure, Microinteraction, States running in parallel' })
  const [structure, microinteractions, statesTransitions] = await Promise.all([
    runStructureAgent(ctxWithPartial).then(result => {
      report(onProgress, { phase: 'Phase 3', agent: 'Structure', status: 'complete', detail: `${result.componentTree.length} components, ${result.pages.length} pages` })
      return result
    }),
    runMicrointeractionAgent(ctxWithPartial).then(result => {
      report(onProgress, { phase: 'Phase 3', agent: 'Microinteraction', status: 'complete', detail: `${result.interactions.length} interactions` })
      return result
    }),
    runStatesTransitionsAgent(ctxWithPartial).then(result => {
      report(onProgress, { phase: 'Phase 3', agent: 'States & Transitions', status: 'complete', detail: `${result.componentStates.length} components mapped` })
      return result
    }),
  ])

  const fullCtx: PipelineContext = {
    ...ctx,
    phase3: {
      ...partialPhase3,
      structure,
      microinteractions,
      statesTransitions,
      accessibility: null as unknown as AccessibilitySpec,
      synthesisValidation: null as unknown as SynthesisValidation,
    },
  }

  report(onProgress, { phase: 'Phase 3', agent: 'Accessibility', status: 'running' })
  const accessibility: AccessibilitySpec = await runAccessibilityAgent(fullCtx)
  report(onProgress, { phase: 'Phase 3', agent: 'Accessibility', status: 'complete', detail: `${accessibility.contrastIssues.length} contrast issues` })

  fullCtx.phase3!.accessibility = accessibility

  report(onProgress, { phase: 'Phase 3', agent: 'Synthesis Validator', status: 'running' })
  let synthesisValidation: SynthesisValidation = await runSynthesisValidator(fullCtx)
  fullCtx.phase3!.synthesisValidation = synthesisValidation
  report(onProgress, { phase: 'Phase 3', agent: 'Synthesis Validator', status: 'complete', detail: synthesisValidation.isValid ? 'VALID' : `${synthesisValidation.conflicts.length} conflicts` })

  // === FEEDBACK LOOP: Re-run conflicting agents with correction context ===
  if (!synthesisValidation.isValid && synthesisValidation.conflicts.length > 0) {
    const criticalConflicts = synthesisValidation.conflicts.filter(c => c.severity === 'critical' || c.severity === 'high')
    if (criticalConflicts.length > 0) {
      report(onProgress, { phase: 'Phase 3', agent: 'Feedback Loop', status: 'running', detail: `Re-running ${criticalConflicts.length} critical conflict agents` })

      // Group conflicts by agent name (agentA and agentB are strings like "Animation agent")
      const agentConflicts = new Map<string, string[]>()
      for (const conflict of criticalConflicts) {
        const conflictText = `Conflict: ${conflict.conflict}\nRequired resolution: ${conflict.resolution}`
        for (const agentRef of [conflict.agentA, conflict.agentB]) {
          const key = agentRef.toLowerCase()
          agentConflicts.set(key, [...(agentConflicts.get(key) ?? []), conflictText])
        }
      }

      const skipAtmosphere = phase1.aestheticClassification.skippedAgents.includes('atmosphere')
      const skipAnimation = phase1.aestheticClassification.skippedAgents.includes('animation')
      const reruns: Promise<void>[] = []

      for (const [agentName, conflicts] of agentConflicts) {
        const conflictText = conflicts.join('\n\n')
        if (agentName.includes('animation') && !skipAnimation) {
          reruns.push(runAnimationAgent(fullCtx, conflictText).then(r => {
            fullCtx.phase3!.animation = r
            report(onProgress, { phase: 'Phase 3', agent: 'Animation (retry)', status: 'complete' })
          }).catch(() => { /* keep original */ }))
        } else if (agentName.includes('atmosphere') && !skipAtmosphere) {
          reruns.push(runAtmosphereAgent(fullCtx, conflictText).then(r => {
            fullCtx.phase3!.atmosphere = r
            report(onProgress, { phase: 'Phase 3', agent: 'Atmosphere (retry)', status: 'complete' })
          }).catch(() => { /* keep original */ }))
        } else if (agentName.includes('color')) {
          reruns.push(runColorSystemAgent(fullCtx, conflictText).then(r => {
            fullCtx.phase3!.colorSystem = r
            report(onProgress, { phase: 'Phase 3', agent: 'Color System (retry)', status: 'complete' })
          }).catch(() => { /* keep original */ }))
        } else if (agentName.includes('typography')) {
          reruns.push(runTypographyAgent(fullCtx, conflictText).then(r => {
            fullCtx.phase3!.typography = r
            report(onProgress, { phase: 'Phase 3', agent: 'Typography (retry)', status: 'complete' })
          }).catch(() => { /* keep original */ }))
        } else if (agentName.includes('microinteraction')) {
          reruns.push(runMicrointeractionAgent(fullCtx, conflictText).then(r => {
            fullCtx.phase3!.microinteractions = r
            report(onProgress, { phase: 'Phase 3', agent: 'Microinteraction (retry)', status: 'complete' })
          }).catch(() => { /* keep original */ }))
        } else if (agentName.includes('structure')) {
          reruns.push(runStructureAgent(fullCtx, conflictText).then(r => {
            fullCtx.phase3!.structure = r
            report(onProgress, { phase: 'Phase 3', agent: 'Structure (retry)', status: 'complete' })
          }).catch(() => { /* keep original */ }))
        }
      }

      if (reruns.length > 0) {
        await Promise.all(reruns)
        const retryAccessibility = await runAccessibilityAgent(fullCtx)
        fullCtx.phase3!.accessibility = retryAccessibility
        synthesisValidation = await runSynthesisValidator(fullCtx)
        fullCtx.phase3!.synthesisValidation = synthesisValidation
        report(onProgress, { phase: 'Phase 3', agent: 'Synthesis Validator (retry)', status: 'complete', detail: synthesisValidation.isValid ? 'VALID' : `${synthesisValidation.conflicts.length} remaining conflicts` })
      }
    }
  }
  // ======================================================================

  return {
    typography: fullCtx.phase3!.typography,
    colorSystem: fullCtx.phase3!.colorSystem,
    density: fullCtx.phase3!.density,
    icons: fullCtx.phase3!.icons,
    images: fullCtx.phase3!.images,
    video: fullCtx.phase3!.video,
    atmosphere: fullCtx.phase3!.atmosphere,
    animation: fullCtx.phase3!.animation,
    structure: fullCtx.phase3!.structure,
    microinteractions: fullCtx.phase3!.microinteractions,
    statesTransitions: fullCtx.phase3!.statesTransitions,
    accessibility: fullCtx.phase3!.accessibility,
    synthesisValidation: fullCtx.phase3!.synthesisValidation,
  }
}

export function collectDependencies(ctx: PipelineContext): string[] {
  const deps = new Set<string>()
  const phase3 = ctx.phase3
  if (!phase3) return []

  const addPkgs = (packages: Array<{ name: string }> | undefined) => {
    if (!packages) return
    for (const pkg of packages) {
      if (pkg.name) deps.add(pkg.name)
    }
  }

  addPkgs(phase3.icons.npmPackages)
  if (phase3.animation.includeAnimations) addPkgs(phase3.animation.npmPackages)
  if (phase3.atmosphere.includeAtmosphere) addPkgs(phase3.atmosphere.npmPackages)
  addPkgs(phase3.microinteractions.npmPackages)
  if (phase3.video.includeVideo) addPkgs(phase3.video.npmPackages)
  addPkgs(phase3.images.npmPackages)

  return [...deps]
}

export function buildPhase4Spec(ctx: PipelineContext): string {
  const codingSteps = buildCodingPipeline(ctx)
  const collectedDeps = collectDependencies(ctx)

  let spec = `# MULTI-AGENT DESIGN SPECIFICATION
# Generated by ${codingSteps.length} specialized agents across 3 phases
# Quality target: Stripe, Linear, Neon, Vercel, Apple — world-class UI

---

## ORIGINAL BRIEF
${ctx.phase1!.brief.emotionalBrief}

## PRODUCT VISION
${ctx.phase1!.brief.productVision}

## AESTHETIC CLASSIFICATION
- Build Intent: ${ctx.phase1!.promptAnalysis.buildIntent}
- Family: ${ctx.phase1!.aestheticClassification.aestheticFamily}
- Visual Tier: ${ctx.phase1!.aestheticClassification.visualTier}
- Density: ${ctx.phase1!.aestheticClassification.densityClass}
- Motion: ${ctx.phase1!.aestheticClassification.motionPersonality}
- Signature Element: ${ctx.phase1!.aestheticClassification.signatureElement.description} (PROTECTED — do not remove)

## COMPETITOR INTELLIGENCE
${ctx.phase2!.competitorResearch.designBenchmark}

### Competitor Visual Patterns
${ctx.phase2!.competitorResearch.competitors.map(c => `- **${c.name}**: ${c.visualPatterns.colorScheme} | ${c.visualPatterns.typography} | ${c.visualPatterns.distinctiveElements.join(', ')}`).join('\n')}

### Common Patterns Across Competitors
- Layouts: ${ctx.phase2!.competitorResearch.commonPatterns.layouts.join(', ')}
- Colors: ${ctx.phase2!.competitorResearch.commonPatterns.colors.join(', ')}
- Typography: ${ctx.phase2!.competitorResearch.commonPatterns.typography.join(', ')}
- Interactions: ${ctx.phase2!.competitorResearch.commonPatterns.interactions.join(', ')}

### Differentiation Opportunities
${ctx.phase2!.competitorResearch.opportunities.map(o => `- ${o}`).join('\n')}

### Screenshot References (Firecrawl)
${ctx.phase2!.referenceScreenshots?.length
    ? ctx.phase2!.referenceScreenshots.map(s => `- [${s.source}] ${s.url} → ${s.screenshot.slice(0, 120)}...`).join('\n')
    : '- None captured'}

## TREND INTELLIGENCE
### Current Top Trends
${ctx.phase2!.trendResearch.currentTrends.filter(t => t.relevance === 'high').map(t => `- **${t.trend}**: ${t.recommendation}`).join('\n')}

### Award-Winning Patterns to Apply
${ctx.phase2!.trendResearch.awardWinning.map(p => `- ${p}`).join('\n')}

### Emerging Patterns to Consider
${ctx.phase2!.trendResearch.emergingPatterns.map(p => `- ${p}`).join('\n')}

## USER PSYCHOLOGY
- Primary Task: ${ctx.phase2!.userPsychology.mentalModel.primaryTask}
- Cognitive Load: ${ctx.phase2!.userPsychology.mentalModel.cognitiveLoad}
- Emotional State: ${ctx.phase2!.userPsychology.mentalModel.emotionalState}
- Time Context: ${ctx.phase2!.userPsychology.mentalModel.timeContext}

### Trust Signals Required
${ctx.phase2!.userPsychology.trustSignals.map(t => `- ${t.signal} (${t.implementation})`).join('\n')}

### Anxiety Points to Eliminate
${ctx.phase2!.userPsychology.anxietyPoints.map(a => `- ${a.anxiety} → ${a.mitigation}`).join('\n')}

### Conversion Psychology
- Primary Motivation: ${ctx.phase2!.userPsychology.conversionPsychology.primaryMotivation}
- Urgency Level: ${ctx.phase2!.userPsychology.conversionPsychology.urgencyLevel}
- Barriers to Remove: ${ctx.phase2!.userPsychology.conversionPsychology.barriers.join(', ')}

---

## AGENT-SELECTED DEPENDENCIES (pre-install these)
The following npm packages were specifically selected by Phase 3 design agents. These MUST be included in package.json and are available for import in all components.

${collectedDeps.length > 0 ? collectedDeps.map(d => `- \`${d}\``).join('\n') : 'No additional packages beyond core dependencies.'}

---

## DESIGN TOKENS

### Typography
- Display: ${ctx.phase3!.typography.displayFont.family} (${ctx.phase3!.typography.displayFont.source})
- Body: ${ctx.phase3!.typography.bodyFont.family} (${ctx.phase3!.typography.bodyFont.source})
- Mono: ${ctx.phase3!.typography.monoFont.family}
- Scale Ratio: ${ctx.phase3!.typography.scale.ratio}
- Heading Style: ${ctx.phase3!.typography.headingStyle}

### Color System
- Mode: ${ctx.phase3!.colorSystem.mode}
- Tokens: ${JSON.stringify(ctx.phase3!.colorSystem.tokens, null, 2)}

### Density
- Overall: ${ctx.phase3!.density.overallDensity}
- Spacing Scale: ${JSON.stringify(ctx.phase3!.density.spacingScale, null, 2)}
- Grid: ${JSON.stringify(ctx.phase3!.density.gridSystem, null, 2)}

### Icons
- Library: ${ctx.phase3!.icons.library}
- Style: ${ctx.phase3!.icons.style}
- Type: ${ctx.phase3!.icons.iconType}
- npm Package: ${ctx.phase3!.icons.npmPackages.map(p => p.name).join(', ') || 'none'}

### Images
${ctx.phase3!.images.images.map(img => `- ${img.location}: ${img.type} (${img.size}) — "${img.searchQuery}"`).join('\n')}

### Video
${ctx.phase3!.video.includeVideo ? ctx.phase3!.video.videos.map(v => `- ${v.location}: ${v.type} from ${v.source}`).join('\n') : 'No video'}

### Atmosphere
${ctx.phase3!.atmosphere.includeAtmosphere ? `Enabled — noise: ${ctx.phase3!.atmosphere.noise.enabled}, gradients: ${ctx.phase3!.atmosphere.gradients.enabled}` : 'Disabled'}

### Animation
${ctx.phase3!.animation.includeAnimations ? `Library: ${ctx.phase3!.animation.library}\nnpm Packages: ${ctx.phase3!.animation.npmPackages.map(p => p.name).join(', ')}\nAnimations: ${ctx.phase3!.animation.animations.map(a => `${a.target}: ${a.type} (${a.trigger})`).join(', ')}` : 'CSS-only transitions'}

---

## COMPONENT STRUCTURE

### Component Tree
${ctx.phase3!.structure.componentTree.map(c => `- ${c.name} (${c.type}) → ${c.file}`).join('\n')}

### Pages
${ctx.phase3!.structure.pages.map(p => `- ${p.route}: ${p.components.join(' → ')}`).join('\n')}

---

## STATES (every component must implement all 8)
${ctx.phase3!.statesTransitions.componentStates.map(c => `### ${c.component}\n${Object.entries(c.states).map(([state, desc]) => `- ${state}: ${desc}`).join('\n')}`).join('\n\n')}

---

## ACCESSIBILITY
- Focus Ring: ${ctx.phase3!.accessibility.focusRings.style}
- ARIA Labels: ${ctx.phase3!.accessibility.ariaLabels.length} elements labeled
- Keyboard Nav: ${ctx.phase3!.accessibility.keyboardNav.length} components mapped
- Reduced Motion: ${ctx.phase3!.accessibility.motionSafety.length} animations with fallbacks

---

## VALIDATION
${ctx.phase3!.synthesisValidation.isValid ? '✅ All agent outputs validated — no conflicts' : `⚠️ ${ctx.phase3!.synthesisValidation.conflicts.length} conflicts found:\n${ctx.phase3!.synthesisValidation.conflicts.map(c => `- [${c.severity}] ${c.agentA} vs ${c.agentB}: ${c.conflict} → ${c.resolution}`).join('\n')}`}

---

## CODING PIPELINE (${codingSteps.length} steps)

${codingSteps.map(step => formatCodingStepForPrompt(step)).join('\n\n---\n\n')}

---

## TECHNICAL REQUIREMENTS
- Framework: ${ctx.phase1!.brief.technicalRequirements.framework}
- Styling: ${ctx.phase1!.brief.technicalRequirements.styling}
- Backend: ${ctx.phase1!.brief.technicalRequirements.backend}
- Database: ${ctx.phase1!.brief.technicalRequirements.database}

## CONSTRAINTS
- Must Have: ${ctx.phase1!.brief.constraints.mustHave.join(', ')}
- Must Avoid: ${ctx.phase1!.brief.constraints.mustAvoid.join(', ')}

---

## APPROVED DEPENDENCIES
The following packages are pre-approved and can be installed in package.json. Do NOT use any package not listed here.

${formatWhitelistForPrompt()}
`

  return spec
}

export async function runFullPipeline(
  userPrompt: string,
  conversationContext: string,
  onProgress?: ProgressCallback
): Promise<{ ctx: PipelineContext; spec: string; clarificationNeeded?: string }> {
  const ctx: PipelineContext = {
    userPrompt,
    conversationContext,
  }

  try {
    const phase1 = await runPhase1(userPrompt, conversationContext, onProgress)
    ctx.phase1 = phase1
  } catch (error) {
    if (error instanceof PipelineNonViableError) {
      return {
        ctx,
        spec: '',
        clarificationNeeded: error.clarification,
      }
    }
    throw error
  }

  ctx.phase2 = await runPhase2(ctx, onProgress)

  ctx.phase3 = await runPhase3(ctx, onProgress)

  const spec = buildPhase4Spec(ctx)

  report(onProgress, { phase: 'Pipeline', agent: 'Complete', status: 'complete', detail: `Generated ${spec.length} character spec` })

  return { ctx, spec }
}

export async function runFastPipeline(
  userPrompt: string,
  conversationContext: string,
  onProgress?: ProgressCallback
): Promise<{ ctx: PipelineContext; spec: string; clarificationNeeded?: string }> {
  const ctx: PipelineContext = {
    userPrompt,
    conversationContext,
  }

  try {
    const phase1 = await runPhase1(userPrompt, conversationContext, onProgress)
    ctx.phase1 = phase1
  } catch (error) {
    if (error instanceof PipelineNonViableError) {
      return {
        ctx,
        spec: '',
        clarificationNeeded: error.clarification,
      }
    }
    throw error
  }

  ctx.phase2 = await runPhase2(ctx, onProgress)

  const spec = `# FAST EXECUTION SPEC (Gemini 2.5 Flash → Kimi K2.5)

## OPTIMIZED PROMPT BRIEF
${ctx.phase1!.brief.emotionalBrief}

## BUILD INTENT
- Mode: ${ctx.phase1!.promptAnalysis.buildIntent}
- Product Category: ${ctx.phase1!.promptAnalysis.productCategory}
- Scale: ${ctx.phase1!.promptAnalysis.scaleSignal}

## CLONE / REFERENCE TARGETS
${ctx.phase1!.promptAnalysis.cloneTargets.length
  ? ctx.phase1!.promptAnalysis.cloneTargets.map((t) => `- ${t.name}${t.url ? ` (${t.url})` : ''}`).join('\n')
  : '- None explicitly provided'}

## FIRECRAWL SCREENSHOT REFERENCES
${ctx.phase2!.referenceScreenshots?.length
  ? ctx.phase2!.referenceScreenshots.map((s) => `- [${s.source}] ${s.url}: ${s.screenshot}`).join('\n')
  : '- None captured (proceed with researched descriptions)'}

## COMPETITOR RESEARCH SNAPSHOT
- Benchmark: ${ctx.phase2!.competitorResearch.designBenchmark}
${ctx.phase2!.competitorResearch.competitors.slice(0, 3).map((c) => `- ${c.name}: ${c.visualPatterns.layout}, ${c.visualPatterns.typography}, ${c.visualPatterns.colorScheme}`).join('\n')}

## EXECUTION DIRECTIVE FOR KIMI K2.5
1. Build production-ready code directly from this brief.
2. If mode=clone, recreate structure/layout hierarchy from screenshot references as closely as possible.
3. If mode=project, adapt strongest references to the user's prompt (do not copy brands directly).
4. Prefer approved UI/component/icon/animation libraries where useful (HeroUI, shadcn-compatible primitives, Radix, lucide-react, framer-motion, etc.).
5. Always update naming, brand copy, and domain language to match the user's request.

## APPROVED DEPENDENCIES
${formatWhitelistForPrompt()}
`

  report(onProgress, { phase: 'Pipeline', agent: 'Fast mode complete', status: 'complete', detail: `Generated ${spec.length} character spec` })
  return { ctx, spec }
}
