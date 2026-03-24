export type HumanizeMode = 'casual' | 'expert' | 'storytelling' | 'social' | 'raw'

export interface ModeConfig {
  id: HumanizeMode
  label: string
  description: string
  icon: string
  systemPersona: string
}

export interface HumanizeRequest {
  text: string
  mode: HumanizeMode
  humanLevel: number // 0-100
}

export interface HumanizeResponse {
  result: string
  steps?: string[]
  error?: string
}

export interface HistoryEntry {
  id: string
  input: string
  output: string
  mode: HumanizeMode
  humanLevel: number
  timestamp: number
}

export type AIProvider = 'anthropic' | 'openai' | 'openrouter' | 'deepseek'

export interface AIMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}
