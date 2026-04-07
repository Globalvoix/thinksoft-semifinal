import { generateObject } from 'ai'
import { getAgentModel } from '../../gateway'
import { AGENT_MODELS } from '../../constants'
import Exa from 'exa-js'
import { FirecrawlAppV1 as FirecrawlApp } from '@mendable/firecrawl-js'
import {
  trendResearchSchema,
  type TrendResearch,
  type PromptAnalysis,
  type Brief,
} from '../types'

async function searchTrends(category: string): Promise<string> {
  const apiKey = process.env.EXA_API_KEY
  if (!apiKey) {
    return 'Exa search unavailable. Proceeding with model knowledge only.'
  }

  try {
    const exa = new Exa(apiKey)

    const [trendSearch, mobileSearch] = await Promise.all([
      exa.searchAndContents(`${category} UI design trends 2025 web app modern`, {
        numResults: 5,
        useAutoprompt: true,
        text: { maxCharacters: 1500 },
      }),
      exa.searchAndContents(`site:mobbin.com ${category} app design`, {
        numResults: 3,
        useAutoprompt: true,
        text: { maxCharacters: 800 },
      }),
    ])

    let results = '## Design Trend Research\n'
    trendSearch.results.forEach((r, i) => {
      results += `### ${i + 1}. ${r.title}\nURL: ${r.url}\n${r.text ?? ''}\n\n`
    })

    results += '\n## Mobbin UI Pattern Research\n'
    mobileSearch.results.forEach((r, i) => {
      results += `### ${i + 1}. ${r.title}\nURL: ${r.url}\n${r.text ?? ''}\n\n`
    })

    return results
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return `Exa search failed: ${message}. Proceeding with model knowledge.`
  }
}

export async function runTrendResearch(
  analysis: PromptAnalysis,
  brief: Brief
): Promise<TrendResearch> {
  const searchResults = await searchTrends(analysis.productCategory)

  const { object } = await generateObject({
    ...getAgentModel(AGENT_MODELS.trendResearch),
    schema: trendResearchSchema,
    prompt: `You are the Trend Research Agent. Your job is to identify current design trends relevant to this product category from Dribbble, Mobbin, Awwwards, and the broader design community.

## Your Tasks
1. Identify current design trends for ${analysis.productCategory}
2. Rate each trend's relevance to this specific product
3. Find award-winning designs in the category
4. Spot emerging patterns that aren't yet mainstream

## Research Data
${searchResults}

## Product Category: ${analysis.productCategory}
## Target Audience: ${analysis.targetAudience.primary}

## Brief
${brief.emotionalBrief}

Analyze trends and provide actionable recommendations. Each trend should include whether to adopt it, adapt it, or avoid it for this specific product.`,
  })

  return object
}

export async function runInspirationScreenshotResearch(
  analysis: PromptAnalysis
): Promise<Array<{ url: string; screenshot: string; source: 'inspiration' }>> {
  const apiKey = process.env.FIRECRAWL_API_KEY
  if (!apiKey || analysis.buildIntent === 'clone') return []

  const urls = [
    `https://mobbin.com`,
    `https://www.heroui.com`,
  ]

  const firecrawl = new FirecrawlApp({ apiKey })
  const screenshots: Array<{ url: string; screenshot: string; source: 'inspiration' }> = []

  for (const url of urls) {
    try {
      const result = await firecrawl.scrapeUrl(url, {
        formats: ['screenshot'],
      })
      if (result.success && result.screenshot) {
        screenshots.push({ url, screenshot: result.screenshot, source: 'inspiration' })
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.warn(`[TrendResearch] Firecrawl screenshot failed for ${url}: ${message}`)
    }
  }

  return screenshots
}
