import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import Exa from 'exa-js'
import { FirecrawlAppV1 as FirecrawlApp } from '@mendable/firecrawl-js'
import {
  competitorResearchSchema,
  type CompetitorResearch,
  type PromptAnalysis,
  type Brief,
} from '../types'

async function searchCompetitors(category: string, productDescription: string): Promise<string> {
  const apiKey = process.env.EXA_API_KEY
  if (!apiKey) {
    return 'Exa search unavailable: EXA_API_KEY not set. Proceeding with model knowledge only.'
  }

  try {
    const exa = new Exa(apiKey)

    const [productSearch, dribbbleSearch, awwwardsSearch] = await Promise.all([
      exa.searchAndContents(`best ${category} products web app design 2024 2025`, {
        numResults: 5,
        useAutoprompt: true,
        text: { maxCharacters: 1500 },
      }),
      exa.searchAndContents(`site:dribbble.com ${category} dashboard UI design 2024`, {
        numResults: 3,
        useAutoprompt: true,
        text: { maxCharacters: 800 },
      }),
      exa.searchAndContents(`site:awwwards.com ${category} web design`, {
        numResults: 3,
        useAutoprompt: true,
        text: { maxCharacters: 800 },
      }),
    ])

    let results = '## Product Search Results\n'
    productSearch.results.forEach((r, i) => {
      results += `### ${i + 1}. ${r.title}\nURL: ${r.url}\n${r.text ?? ''}\n\n`
    })

    results += '\n## Dribbble Design References\n'
    dribbbleSearch.results.forEach((r, i) => {
      results += `### ${i + 1}. ${r.title}\nURL: ${r.url}\n${r.text ?? ''}\n\n`
    })

    results += '\n## Awwwards References\n'
    awwwardsSearch.results.forEach((r, i) => {
      results += `### ${i + 1}. ${r.title}\nURL: ${r.url}\n${r.text ?? ''}\n\n`
    })

    return results
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return `Exa search failed: ${message}. Proceeding with model knowledge.`
  }
}

async function screenshotCompetitor(url: string): Promise<string | null> {
  const apiKey = process.env.FIRECRAWL_API_KEY
  if (!apiKey) {
    console.warn('[CompetitorResearch] FIRECRAWL_API_KEY not set — skipping competitor screenshot')
    return null
  }

  try {
    const firecrawl = new FirecrawlApp({ apiKey })
    const result = await firecrawl.scrapeUrl(url, {
      formats: ['screenshot'],
    })

    if (result.success && result.screenshot) {
      return result.screenshot
    }
    return null
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.warn(`[CompetitorResearch] Firecrawl screenshot failed for ${url}: ${message}`)
    return null
  }
}

export interface CompetitorResearchResult {
  research: CompetitorResearch
  topCompetitorScreenshot: string | null
  referenceScreenshots: Array<{
    url: string
    screenshot: string
    source: 'clone-target' | 'competitor' | 'inspiration'
  }>
}

export async function runCompetitorResearch(
  analysis: PromptAnalysis,
  brief: Brief
): Promise<CompetitorResearchResult> {
  const searchResults = await searchCompetitors(
    analysis.productCategory,
    brief.productVision
  )

  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.competitorResearch),
    schema: competitorResearchSchema,
    prompt: `You are the Competitor Research Agent. Your job is to identify the top competitors in this product category, analyze their visual patterns, layout, density, and design language.

## Your Tasks
1. Find the top 3-5 products in this category
2. Analyze their visual patterns — layout, color, typography, density
3. Identify what makes each competitor visually distinctive
4. Find common patterns across competitors
5. Identify design opportunities — gaps where our product can differentiate

## Research Data from Exa AI
${searchResults}

## Product Category: ${analysis.productCategory}
## Scale: ${analysis.scaleSignal}

## Brief
${brief.emotionalBrief}

## Design Principles
${brief.designPrinciples.join('\n- ')}

Analyze the research data and provide structured competitor intelligence. If Exa results are limited, supplement with your knowledge of the top products in the ${analysis.productCategory} category.

IMPORTANT: For each competitor, include their real homepage URL (e.g., https://stripe.com, https://linear.app) so we can screenshot and clone their design.`,
  })

  const referenceScreenshots: CompetitorResearchResult['referenceScreenshots'] = []

  if (analysis.buildIntent === 'clone' && analysis.cloneTargets.length > 0) {
    for (const target of analysis.cloneTargets.slice(0, 4)) {
      if (!target.url) continue
      const screenshot = await screenshotCompetitor(target.url)
      if (screenshot) {
        referenceScreenshots.push({
          url: target.url,
          screenshot,
          source: 'clone-target',
        })
      }
    }
  }

  for (const competitor of object.competitors.slice(0, 3)) {
    const screenshot = await screenshotCompetitor(competitor.url)
    if (screenshot) {
      referenceScreenshots.push({
        url: competitor.url,
        screenshot,
        source: 'competitor',
      })
    }
  }

  const topCompetitor = object.competitors[0]
  const topCompetitorScreenshot =
    referenceScreenshots.find((s) => s.url === topCompetitor?.url)?.screenshot ?? null

  return { research: object, topCompetitorScreenshot, referenceScreenshots }
}
