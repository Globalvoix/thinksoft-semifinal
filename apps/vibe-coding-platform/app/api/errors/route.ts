import { NextResponse } from 'next/server'
import { checkBotId } from 'botid/server'
import { generateText, Output } from 'ai'
import { getModelOptions } from '@/ai/gateway'
import { EXECUTION_MODEL } from '@/ai/constants'
import { linesSchema, resultSchema } from '@/components/error-monitor/schemas'
import prompt from './prompt.md'

export async function POST(req: Request) {
  const checkResult = await checkBotId()
  if (checkResult.isBot) {
    return NextResponse.json({ error: `Bot detected` }, { status: 403 })
  }

  const body = await req.json()
  const parsedBody = linesSchema.safeParse(body)
  if (!parsedBody.success) {
    return NextResponse.json({ error: `Invalid request` }, { status: 400 })
  }

  try {
    const result = await generateText({
      ...getModelOptions(EXECUTION_MODEL),
      system: prompt,
      messages: [{ role: 'user', content: JSON.stringify(parsedBody.data) }],
      output: Output.object({ schema: resultSchema }),
    })

    return NextResponse.json(result.output, {
      status: 200,
    })
  } catch (error) {
    console.error('[Error Monitor] Failed to summarize errors:', error)
    return NextResponse.json(
      { summary: 'Failed to analyze errors', paths: [] },
      { status: 200 }
    )
  }
}
