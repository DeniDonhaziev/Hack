import { ASSISTANT_SYSTEM_PROMPT } from './prompt.ts'
import { AI_MODELS, DEFAULT_MODEL, parseModelList } from './models.ts'
import { sanitizeAssistantAnswer } from './sanitize.ts'
import { httpFetch, resolveProxyUrl, type ProxyEnv } from './httpFetch.ts'

export type LlmEnv = ProxyEnv & {
  OPENROUTER_API_KEY?: string
  OPENROUTER_MODEL?: string
  OPENROUTER_MODELS?: string
  OPENROUTER_SITE_URL?: string
  GEMINI_API_KEY?: string
  DEEPSEEK_API_KEY?: string
}

type ChatMessage = { role: string; content: string }

type LlmResult =
  | { ok: true; answer: string; provider: string; model: string }
  | { ok: false; reason: string; status: number }

function extractContent(data: {
  choices?: { message?: { content?: string | null; reasoning?: string | null } }[]
}): string {
  const msg = data.choices?.[0]?.message
  const content = typeof msg?.content === 'string' ? msg.content.trim() : ''
  if (content) return sanitizeAssistantAnswer(content)
  const reasoning = typeof msg?.reasoning === 'string' ? msg.reasoning.trim() : ''
  if (reasoning) return sanitizeAssistantAnswer(reasoning)
  return ''
}

async function postChat(
  env: LlmEnv,
  url: string,
  headers: Record<string, string>,
  model: string,
  messages: ChatMessage[],
  maxTokens = 1200,
): Promise<{ ok: true; answer: string } | { ok: false; status: number; reason: string }> {
  const proxyUrl = resolveProxyUrl(env)
  const upstream = await httpFetch(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: maxTokens,
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(45000),
    },
    proxyUrl,
  )

  if (!upstream.ok) {
    return { ok: false, status: upstream.status, reason: await upstream.text() }
  }

  const data = (await upstream.json()) as Parameters<typeof extractContent>[0]
  const answer = extractContent(data)
  if (!answer) return { ok: false, status: 502, reason: 'empty_response' }
  return { ok: true, answer }
}

async function callOpenRouter(
  env: LlmEnv,
  message: string,
  history: ChatMessage[],
  preferredModel?: string,
): Promise<LlmResult> {
  const key = env.OPENROUTER_API_KEY?.trim()
  if (!key) return { ok: false, reason: 'no_openrouter_key', status: 503 }

  const models = parseModelList(env.OPENROUTER_MODELS, preferredModel ?? env.OPENROUTER_MODEL)
  const siteUrl = env.OPENROUTER_SITE_URL?.trim() || 'http://127.0.0.1:5173'

  let lastReason = 'unknown'
  let lastStatus = 502

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      if (attempt > 0) await new Promise((r) => setTimeout(r, 1000))

      const headerSets: Record<string, string>[] = [
        { Authorization: `Bearer ${key}`, 'HTTP-Referer': siteUrl, 'X-Title': 'Museum CHGU Guide' },
        { Authorization: `Bearer ${key}`, 'HTTP-Referer': 'https://openrouter.ai', 'X-Title': 'Museum CHGU Guide' },
        { Authorization: `Bearer ${key}` },
      ]

      for (const headers of headerSets) {
        try {
          const result = await postChat(
            env,
            'https://openrouter.ai/api/v1/chat/completions',
            headers,
            model,
            [{ role: 'system', content: ASSISTANT_SYSTEM_PROMPT }, ...history, { role: 'user', content: message }],
          )

          if (result.ok) {
            return { ok: true, answer: result.answer, provider: 'openrouter', model }
          }

          lastStatus = result.status
          lastReason = result.reason

          if (result.status === 401 || result.status === 402) {
            return { ok: false, reason: lastReason, status: lastStatus }
          }

          if (!lastReason.toLowerCase().includes('security policy')) {
            break
          }
        } catch (err) {
          lastReason = err instanceof Error ? err.message : 'network_error'
          lastStatus = 502
        }
      }
    }
  }

  return { ok: false, reason: lastReason, status: lastStatus }
}

async function callGemini(
  env: LlmEnv,
  message: string,
  history: ChatMessage[],
): Promise<LlmResult> {
  const key = env.GEMINI_API_KEY?.trim()
  if (!key) return { ok: false, reason: 'no_gemini_key', status: 503 }

  const model = 'gemini-2.0-flash'
  const messages: ChatMessage[] = [
    { role: 'system', content: ASSISTANT_SYSTEM_PROMPT },
    ...history,
    { role: 'user', content: message },
  ]

  try {
    const result = await postChat(
      env,
      `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`,
      { Authorization: `Bearer ${key}` },
      model,
      messages,
    )

    if (result.ok) {
      return { ok: true, answer: result.answer, provider: 'gemini', model }
    }
    return { ok: false, reason: result.reason, status: result.status }
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? err.message : 'network_error',
      status: 502,
    }
  }
}

async function callDeepSeek(
  env: LlmEnv,
  message: string,
  history: ChatMessage[],
): Promise<LlmResult> {
  const key = env.DEEPSEEK_API_KEY?.trim()
  if (!key) return { ok: false, reason: 'no_deepseek_key', status: 503 }

  const model = 'deepseek-chat'
  const messages: ChatMessage[] = [
    { role: 'system', content: ASSISTANT_SYSTEM_PROMPT },
    ...history,
    { role: 'user', content: message },
  ]

  try {
    const result = await postChat(
      env,
      'https://api.deepseek.com/chat/completions',
      { Authorization: `Bearer ${key}` },
      model,
      messages,
    )

    if (result.ok) {
      return { ok: true, answer: result.answer, provider: 'deepseek', model }
    }
    return { ok: false, reason: result.reason, status: result.status }
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? err.message : 'network_error',
      status: 502,
    }
  }
}

/** OpenRouter → Gemini → DeepSeek */
export async function callLlm(
  env: LlmEnv,
  message: string,
  history: ChatMessage[],
  preferredModel?: string,
): Promise<LlmResult> {
  const openrouter = await callOpenRouter(env, message, history, preferredModel)
  if (openrouter.ok) return openrouter

  const gemini = await callGemini(env, message, history)
  if (gemini.ok) return gemini

  const deepseek = await callDeepSeek(env, message, history)
  if (deepseek.ok) return deepseek

  return openrouter
}

export async function probeLlm(env: LlmEnv): Promise<{
  ok: boolean
  message: string
  provider?: string
}> {
  const hasOpenRouter = Boolean(env.OPENROUTER_API_KEY?.trim())
  const hasGemini = Boolean(env.GEMINI_API_KEY?.trim())
  const hasDeepSeek = Boolean(env.DEEPSEEK_API_KEY?.trim())

  if (!hasOpenRouter && !hasGemini && !hasDeepSeek) {
    return {
      ok: false,
      message: 'Добавьте OPENROUTER_API_KEY в файл .env в папке проекта',
    }
  }

  if (hasOpenRouter) {
    const proxy = resolveProxyUrl(env)
    return {
      ok: true,
      message: proxy
        ? 'OpenRouter настроен (запросы через прокси VPN) — задайте вопрос в чате'
        : 'Ключ OpenRouter в .env найден — задайте вопрос в чате',
      provider: 'openrouter',
    }
  }

  if (hasGemini) {
    return { ok: true, message: 'Google Gemini настроен — можно задавать вопросы', provider: 'gemini' }
  }

  return { ok: true, message: 'DeepSeek настроен — можно задавать вопросы', provider: 'deepseek' }
}

export function userFacingLlmError(status: number, detail: string): string {
  const lower = detail.toLowerCase()

  if (lower.includes('security policy')) {
    return 'OpenRouter вернул 403. Проверьте ключ в .env, выберите другую модель или добавьте OPENROUTER_PROXY (VPN).'
  }

  if (status === 401 || (lower.includes('invalid') && lower.includes('key'))) {
    return 'Неверный API-ключ. Проверьте OPENROUTER_API_KEY в .env'
  }
  if (status === 402 || lower.includes('credit') || lower.includes('payment')) {
    return 'Недостаточно средств на OpenRouter. Пополните баланс на openrouter.ai/credits'
  }
  if (status === 403 || lower.includes('key limit')) {
    return 'OpenRouter отклонил запрос (403). Проверьте ключ на openrouter.ai/keys или выберите другую модель.'
  }
  if (
    lower.includes('fetch failed') ||
    lower.includes('network') ||
    lower.includes('econnrefused') ||
    lower.includes('etimedout') ||
    lower.includes('enotfound')
  ) {
    return 'Нет связи с OpenRouter. Включите VPN или укажите OPENROUTER_PROXY в .env.'
  }
  if (status === 429 || lower.includes('rate limit')) {
    return 'Слишком много запросов. Подождите несколько секунд'
  }
  return 'ИИ временно недоступен. Проверьте .env и попробуйте другую модель.'
}

export { AI_MODELS, DEFAULT_MODEL }
