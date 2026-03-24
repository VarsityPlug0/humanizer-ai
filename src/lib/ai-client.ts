import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import { AIMessage, AIProvider } from './types'

function getProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER as AIProvider | undefined
  if (!provider) return 'anthropic'
  if (provider === 'anthropic' || provider === 'openai' || provider === 'openrouter' || provider === 'deepseek') {
    return provider
  }
  return 'anthropic'
}

export async function callAI(
  messages: AIMessage[],
  provider?: AIProvider
): Promise<string> {
  const activeProvider = provider ?? getProvider()

  if (activeProvider === 'anthropic') {
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      throw new Error(
        'ANTHROPIC_API_KEY is not set. Please add it to your .env.local file.'
      )
    }

    const client = new Anthropic({ apiKey })
    const systemMessage = messages.find((m) => m.role === 'system')
    const userMessages = messages.filter((m) => m.role !== 'system')

    const response = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4096,
      system: systemMessage?.content ?? 'You are a helpful writing assistant.',
      messages: userMessages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    })

    const textBlock = response.content.find((block) => block.type === 'text')
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('No text content in Anthropic response')
    }
    return textBlock.text.trim()
  }

  if (activeProvider === 'openai') {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      throw new Error(
        'OPENAI_API_KEY is not set. Please add it to your .env.local file.'
      )
    }

    const client = new OpenAI({ apiKey })
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 4096,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      throw new Error('No content in OpenAI response')
    }
    return content.trim()
  }

  if (activeProvider === 'openrouter') {
    const apiKey = process.env.OPENROUTER_API_KEY
    if (!apiKey) {
      throw new Error(
        'OPENROUTER_API_KEY is not set. Please add it to your .env.local file.'
      )
    }

    const model = process.env.OPENROUTER_MODEL ?? 'anthropic/claude-3.5-sonnet'

    const client = new OpenAI({
      apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://humanizer-ai.app',
        'X-Title': 'Humanizer AI',
      },
    })

    const response = await client.chat.completions.create({
      model,
      max_tokens: 4096,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      throw new Error('No content in OpenRouter response')
    }
    return content.trim()
  }

  if (activeProvider === 'deepseek') {
    const apiKey = process.env.DEEPSEEK_API_KEY
    if (!apiKey) {
      throw new Error(
        'DEEPSEEK_API_KEY is not set. Please add it to your .env.local file.'
      )
    }

    const model = process.env.DEEPSEEK_MODEL ?? 'deepseek-chat'

    const client = new OpenAI({
      apiKey,
      baseURL: 'https://api.deepseek.com',
    })

    const response = await client.chat.completions.create({
      model,
      max_tokens: 4096,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      throw new Error('No content in DeepSeek response')
    }
    return content.trim()
  }

  throw new Error(`Unknown AI provider: ${activeProvider}`)
}

export function getProviderInfo(): { provider: AIProvider; model: string } {
  const provider = getProvider()

  const models: Record<AIProvider, string> = {
    anthropic: 'claude-3-5-sonnet-20241022',
    openai: 'gpt-4o-mini',
    openrouter: process.env.OPENROUTER_MODEL ?? 'anthropic/claude-3.5-sonnet',
    deepseek: process.env.DEEPSEEK_MODEL ?? 'deepseek-chat',
  }

  return {
    provider,
    model: models[provider],
  }
}
