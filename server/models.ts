export type AiModelOption = {
  id: string
  label: string
}

/** Модели OpenRouter — выбор в интерфейсе гида */
export const AI_MODELS: AiModelOption[] = [
  { id: 'google/gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
  { id: 'google/gemini-2.0-flash-001', label: 'Gemini 2.0 Flash' },
  { id: 'deepseek/deepseek-chat', label: 'DeepSeek Chat' },
  { id: 'deepseek/deepseek-r1', label: 'DeepSeek R1' },
  { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini' },
  { id: 'meta-llama/llama-3.3-70b-instruct', label: 'Llama 3.3 70B' },
]

export const DEFAULT_MODEL = 'google/gemini-2.5-flash'

export function parseModelList(raw?: string, preferred?: string): string[] {
  const fromEnv = raw
    ?.split(',')
    .map((m) => m.trim())
    .filter(Boolean)

  const base = fromEnv?.length ? fromEnv : AI_MODELS.map((m) => m.id)

  const withFree = [...base, 'google/gemini-2.0-flash-001:free', 'meta-llama/llama-3.3-70b-instruct:free']

  if (preferred && !withFree.includes(preferred)) {
    return [preferred, ...withFree]
  }
  if (preferred) {
    return [preferred, ...withFree.filter((m) => m !== preferred)]
  }
  return [...new Set(withFree)]
}
