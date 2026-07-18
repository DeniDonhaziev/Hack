import type { IncomingMessage, ServerResponse } from 'node:http'
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts'
import { answerFromMuseumKnowledge } from './knowledge.ts'
import {
  AI_MODELS,
  DEFAULT_MODEL,
  callLlm,
  probeLlm,
  userFacingLlmError,
} from './llm.ts'
import { sanitizeAssistantAnswer } from './sanitize.ts'

import { loadRuntimeEnv, keyPreview, type RuntimeEnv } from './env.ts'
import { resolveProxyUrl } from './httpFetch.ts'

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => {
      data += chunk
    })
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

async function handleChat(req: IncomingMessage, res: ServerResponse, env: RuntimeEnv) {
  let payload: {
    message?: string
    history?: { role: string; content: string }[]
    model?: string
  }
  try {
    payload = JSON.parse(await readBody(req))
  } catch {
    sendJson(res, 400, { error: 'Неверный формат запроса' })
    return
  }

  const message = payload.message?.trim()
  if (!message) {
    sendJson(res, 400, { error: 'Пустой вопрос' })
    return
  }

  const history = (payload.history ?? []).slice(-8).filter(
    (m) => (m.role === 'user' || m.role === 'assistant') && m.content?.trim(),
  )

  const ai = await callLlm(env, message, history, payload.model)

  if (ai.ok) {
    sendJson(res, 200, {
      answer: ai.answer,
      source: 'ai',
      provider: ai.provider,
      model: ai.model,
    })
    return
  }

  const useFallback = env.OPENROUTER_FALLBACK?.toLowerCase() === 'museum'
  if (useFallback) {
    const local = answerFromMuseumKnowledge(message)
    sendJson(res, 200, {
      answer: sanitizeAssistantAnswer(local.answer),
      source: 'museum',
    })
    return
  }

  console.error('[llm]', ai.status, ai.reason.slice(0, 300))
  sendJson(res, ai.status === 503 ? 503 : 502, {
    error: userFacingLlmError(ai.status, ai.reason),
    source: 'error',
  })
}

async function handleAiStatus(_req: IncomingMessage, res: ServerResponse, env: RuntimeEnv) {
  const hasAnyKey = Boolean(
    env.OPENROUTER_API_KEY?.trim() || env.GEMINI_API_KEY?.trim() || env.DEEPSEEK_API_KEY?.trim(),
  )

  if (!hasAnyKey) {
    sendJson(res, 200, {
      ok: false,
      hasKey: false,
      message:
        'Добавьте OPENROUTER_API_KEY или GEMINI_API_KEY или DEEPSEEK_API_KEY в .env',
      models: AI_MODELS,
      defaultModel: env.OPENROUTER_MODEL ?? DEFAULT_MODEL,
    })
    return
  }

  const check = await probeLlm(env)
  const proxyUrl = resolveProxyUrl(env)
  sendJson(res, 200, {
    ok: check.ok,
    hasKey: true,
    message: check.message,
    provider: check.provider,
    keyHint: env.OPENROUTER_API_KEY ? keyPreview(env.OPENROUTER_API_KEY) : undefined,
    proxyEnabled: Boolean(proxyUrl),
    proxyHint: proxyUrl ? proxyUrl.replace(/\/\/.*@/, '//***@') : undefined,
    model: env.OPENROUTER_MODEL ?? DEFAULT_MODEL,
    models: AI_MODELS,
    defaultModel: env.OPENROUTER_MODEL ?? DEFAULT_MODEL,
  })
}

async function handleSpeak(req: IncomingMessage, res: ServerResponse, _env: RuntimeEnv) {
  let payload: { text?: string }
  try {
    payload = JSON.parse(await readBody(req))
  } catch {
    sendJson(res, 400, { error: 'Неверный формат запроса' })
    return
  }

  const text = sanitizeAssistantAnswer(payload.text ?? '').slice(0, 2500)
  if (!text) {
    sendJson(res, 400, { error: 'Пустой текст' })
    return
  }

  const tts = new MsEdgeTTS()
  await tts.setMetadata('ru-RU-DmitryNeural', OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3)

  const chunks: Buffer[] = []
  const { audioStream } = tts.toStream(text, { rate: 0.82, pitch: '-10Hz' })

  await new Promise<void>((resolve, reject) => {
    audioStream.on('data', (chunk: Buffer) => chunks.push(chunk))
    audioStream.on('close', () => resolve())
    audioStream.on('error', reject)
  })

  tts.close()

  res.statusCode = 200
  res.setHeader('Content-Type', 'audio/mpeg')
  res.setHeader('Cache-Control', 'no-store')
  res.end(Buffer.concat(chunks))
}

export function createApiMiddleware() {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const env = loadRuntimeEnv()
    if (!req.url?.startsWith('/api/')) {
      next()
      return
    }

    if (req.method === 'OPTIONS') {
      res.statusCode = 204
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
      res.end()
      return
    }

    try {
      if (req.method === 'GET' && req.url === '/api/ai/status') {
        await handleAiStatus(req, res, env)
        return
      }
      if (req.method === 'POST' && req.url === '/api/chat') {
        await handleChat(req, res, env)
        return
      }
      if (req.method === 'POST' && req.url === '/api/speak') {
        await handleSpeak(req, res, env)
        return
      }
      sendJson(res, 404, { error: 'Не найдено' })
    } catch (error) {
      console.error('[api]', error)
      sendJson(res, 500, { error: 'Ошибка сервера' })
    }
  }
}
