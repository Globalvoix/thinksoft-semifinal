import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import { synthesisValidationSchema, type SynthesisValidation, type PipelineContext } from '../types'

export async function runSynthesisValidator(ctx: PipelineContext): Promise<SynthesisValidation> {
  const { phase1, phase2, phase3 } = ctx
  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.synthesisValidator),
    schema: synthesisValidationSchema,
    prompt: `You are the Synthesis Validator — the final check before coding starts. You check ALL agent outputs for conflicts and contradictions.

## Your Role
You are a cross-agent validator — you do NOT recommend libraries yourself. You only check that each agent's library choices are internally consistent and don't conflict with other agents' outputs. You reference library names ONLY when flagging conflicts (e.g., "Animation agent chose GSAP but microinteraction agent also uses GSAP for hover — potential duplication").

## What You Check
1. **Color + Accessibility**: Do all text/background combinations from the color agent pass WCAG AA contrast ratios flagged by the accessibility agent?
2. **Animation + Density**: Is the animation agent adding heavy animations to a dense layout where performance matters?
3. **Typography + Structure**: Does the type scale from the typography agent fit the layout grid from the structure agent?
4. **Icon + Aesthetic**: Does the icon style match the aesthetic family?
5. **Atmosphere + Performance**: Are atmosphere effects too heavy for the visual tier?
6. **Microinteraction + Motion**: Do microinteraction timings conflict with the motion personality?
7. **Image + Density**: Are images sized appropriately for the density class?
8. **Video + Tier**: Is video being included when the tier says to skip it?

## All Agent Outputs

### Phase 1
Aesthetic Family: ${phase1?.aestheticClassification.aestheticFamily}
Visual Tier: ${phase1?.aestheticClassification.visualTier}
Density Class: ${phase1?.aestheticClassification.densityClass}
Motion Personality: ${phase1?.aestheticClassification.motionPersonality}
Skipped Agents: ${phase1?.aestheticClassification.skippedAgents.join(', ')}

### Phase 2
Competitor Benchmark: ${phase2?.competitorResearch.designBenchmark}

### Phase 3 Summary
Typography: ${phase3?.typography.displayFont.family} + ${phase3?.typography.bodyFont.family}
Color Mode: ${phase3?.colorSystem.mode}
Density: ${phase3?.density.overallDensity}
Icons: ${phase3?.icons.library} (${phase3?.icons.style})
Images: ${phase3?.images.images.length} images planned
Video: ${phase3?.video.includeVideo ? 'Yes' : 'No'}
Atmosphere: ${phase3?.atmosphere.includeAtmosphere ? 'Yes' : 'No'}
Animation: ${phase3?.animation.includeAnimations ? phase3?.animation.library : 'None'}
Components: ${phase3?.structure.componentTree.length} components
States: ${phase3?.statesTransitions.componentStates.length} components with states

### Accessibility Flags
Contrast Issues: ${phase3?.accessibility.contrastIssues.length}
Motion Safety Items: ${phase3?.accessibility.motionSafety.length}

Check everything. If there are conflicts, specify exactly what needs to change and which agent's output needs adjustment. Only set isValid=true if there are zero critical or high-severity conflicts.`,
  })

  return object
}
