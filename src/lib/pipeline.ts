import { HumanizeRequest, HumanizeResponse } from './types'
import { buildPipelinePrompts } from './prompts'
import { callAI } from './ai-client'

export async function runHumanizePipeline(
  request: HumanizeRequest
): Promise<HumanizeResponse> {
  const { text, mode, humanLevel } = request

  // Validate input
  if (!text || typeof text !== 'string') {
    return { result: '', error: 'Input text is required.' }
  }

  const trimmed = text.trim()

  if (trimmed.length < 20) {
    return {
      result: '',
      error: 'Text is too short. Please provide at least 20 characters.',
    }
  }

  if (trimmed.length > 10000) {
    return {
      result: '',
      error: 'Text is too long. Maximum length is 10,000 characters.',
    }
  }

  try {
    const prompts = buildPipelinePrompts(trimmed, mode, humanLevel)

    // Step 1: Linguistic restructuring — eliminate AI sentence patterns
    const step1Result = await callAI([
      { role: 'system', content: prompts.step1.system },
      { role: 'user', content: prompts.step1.user },
    ])

    if (!step1Result) {
      throw new Error('Step 1 (restructuring) returned empty result')
    }

    // Step 2: Voice and tone injection — apply mode persona
    const step2Result = await callAI([
      { role: 'system', content: prompts.step2.system },
      {
        role: 'user',
        content: prompts.step2.user + step1Result,
      },
    ])

    if (!step2Result) {
      throw new Error('Step 2 (voice injection) returned empty result')
    }

    // Step 3: Final polish — smooth, natural, human-readable
    const step3Result = await callAI([
      { role: 'system', content: prompts.step3.system },
      {
        role: 'user',
        content: prompts.step3.user + step2Result,
      },
    ])

    if (!step3Result) {
      throw new Error('Step 3 (final polish) returned empty result')
    }

    return {
      result: step3Result,
      steps: [step1Result, step2Result, step3Result],
    }
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'An unexpected error occurred'

    console.error('[Humanize Pipeline Error]', err)

    return {
      result: '',
      error: message,
    }
  }
}
