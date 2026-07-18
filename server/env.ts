import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export type RuntimeEnv = {
  OPENROUTER_API_KEY?: string
  OPENROUTER_MODEL?: string
  OPENROUTER_MODELS?: string
  OPENROUTER_SITE_URL?: string
  OPENROUTER_FALLBACK?: string
  OPENROUTER_PROXY?: string
  HTTPS_PROXY?: string
  HTTP_PROXY?: string
  GEMINI_API_KEY?: string
  DEEPSEEK_API_KEY?: string
}

function cleanValue(value: string): string {
  let v = value.trim()
  if (
    (v.startsWith('"') && v.endsWith('"')) ||
    (v.startsWith("'") && v.endsWith("'"))
  ) {
    v = v.slice(1, -1).trim()
  }
  return v
}

/** Читает .env заново — не нужен перезапуск после смены ключа */
export function loadRuntimeEnv(cwd = process.cwd()): RuntimeEnv {
  const fromFile: Record<string, string> = {}
  const path = join(cwd, '.env')

  if (existsSync(path)) {
    const raw = readFileSync(path, 'utf8').replace(/^\uFEFF/, '')
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eq = trimmed.indexOf('=')
      if (eq <= 0) continue
      fromFile[trimmed.slice(0, eq).trim()] = cleanValue(trimmed.slice(eq + 1))
    }
  }

  const pick = (key: keyof RuntimeEnv) => fromFile[key] || process.env[key]

  return {
    OPENROUTER_API_KEY: pick('OPENROUTER_API_KEY'),
    OPENROUTER_MODEL: pick('OPENROUTER_MODEL'),
    OPENROUTER_MODELS: pick('OPENROUTER_MODELS'),
    OPENROUTER_SITE_URL: pick('OPENROUTER_SITE_URL'),
    OPENROUTER_FALLBACK: pick('OPENROUTER_FALLBACK'),
    OPENROUTER_PROXY: pick('OPENROUTER_PROXY'),
    HTTPS_PROXY: pick('HTTPS_PROXY'),
    HTTP_PROXY: pick('HTTP_PROXY'),
    GEMINI_API_KEY: pick('GEMINI_API_KEY'),
    DEEPSEEK_API_KEY: pick('DEEPSEEK_API_KEY'),
  }
}

export function keyPreview(key?: string): string {
  if (!key) return 'не задан'
  if (key.length < 12) return '***'
  return `${key.slice(0, 10)}…${key.slice(-4)}`
}
