import { NextRequest, NextResponse } from 'next/server'
import { runHumanizePipeline } from '@/lib/pipeline'
import { HumanizeRequest, HumanizeMode } from '@/lib/types'

const VALID_MODES: HumanizeMode[] = ['casual', 'expert', 'storytelling', 'social', 'raw']

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    let body: unknown
    try {
      body = await req.json()
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON in request body.' },
        { status: 400 }
      )
    }

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Request body must be a JSON object.' },
        { status: 400 }
      )
    }

    const { text, mode, humanLevel } = body as Record<string, unknown>

    // Validate text
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return NextResponse.json(
        { error: 'Field "text" is required and must be a non-empty string.' },
        { status: 400 }
      )
    }

    if (text.trim().length < 20) {
      return NextResponse.json(
        { error: 'Text is too short. Please provide at least 20 characters.' },
        { status: 400 }
      )
    }

    if (text.trim().length > 10000) {
      return NextResponse.json(
        { error: 'Text is too long. Maximum is 10,000 characters.' },
        { status: 400 }
      )
    }

    // Validate mode
    if (!mode || typeof mode !== 'string') {
      return NextResponse.json(
        { error: 'Field "mode" is required.' },
        { status: 400 }
      )
    }

    if (!VALID_MODES.includes(mode as HumanizeMode)) {
      return NextResponse.json(
        { error: `Invalid mode. Must be one of: ${VALID_MODES.join(', ')}.` },
        { status: 400 }
      )
    }

    // Parse and validate humanLevel (default: 70)
    let parsedHumanLevel = 70
    if (humanLevel !== undefined) {
      const num = Number(humanLevel)
      if (isNaN(num) || num < 0 || num > 100) {
        return NextResponse.json(
          { error: 'Field "humanLevel" must be a number between 0 and 100.' },
          { status: 400 }
        )
      }
      parsedHumanLevel = Math.round(num)
    }

    const request: HumanizeRequest = {
      text: text.trim(),
      mode: mode as HumanizeMode,
      humanLevel: parsedHumanLevel,
    }

    const result = await runHumanizePipeline(request)

    if (result.error) {
      return NextResponse.json(
        { error: result.error, result: '' },
        { status: 500 }
      )
    }

    return NextResponse.json(result, { status: 200 })
  } catch (err: unknown) {
    console.error('[API /humanize Error]', err)
    const message =
      err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message, result: '' }, { status: 500 })
  }
}
