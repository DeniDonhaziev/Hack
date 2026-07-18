import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { ProxyAgent, fetch as undiciFetch } from 'undici'

const envPath = join(process.cwd(), '.env')
if (!existsSync(envPath)) {
  console.log('NO_ENV_FILE')
  process.exit(1)
}

const env = {}
for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
  const t = line.trim()
  if (!t || t.startsWith('#')) continue
  const i = t.indexOf('=')
  if (i <= 0) continue
  let v = t.slice(i + 1).trim()
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    v = v.slice(1, -1)
  }
  env[t.slice(0, i).trim()] = v
}

const key = env.OPENROUTER_API_KEY?.trim()
if (!key) {
  console.log('NO_KEY')
  process.exit(1)
}

const model = env.OPENROUTER_MODEL?.trim() || 'google/gemini-2.5-flash'
const site = env.OPENROUTER_SITE_URL?.trim() || 'http://127.0.0.1:5173'
const proxyUrl =
  env.OPENROUTER_PROXY?.trim() || env.HTTPS_PROXY?.trim() || env.HTTP_PROXY?.trim() || ''

async function apiFetch(url, init) {
  if (!proxyUrl) return fetch(url, init)
  const dispatcher = new ProxyAgent(proxyUrl)
  try {
    return await undiciFetch(url, { ...init, dispatcher })
  } finally {
    await dispatcher.close()
  }
}

console.log('key_hint', `${key.slice(0, 10)}…${key.slice(-4)}`)
console.log('model', model)
console.log('proxy', proxyUrl || '(нет — нужен VPN или OPENROUTER_PROXY)')

for (const label of ['with_referer', 'bare']) {
  const headers =
    label === 'with_referer'
      ? {
          Authorization: `Bearer ${key}`,
          'HTTP-Referer': site,
          'X-Title': 'Museum CHGU Guide',
        }
      : { Authorization: `Bearer ${key}` }

  const r = await apiFetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: 'Скажи одно слово: привет' }],
      max_tokens: 15,
    }),
  })

  const body = await r.text()
  console.log(label, 'status', r.status)
  console.log(body.slice(0, 300))
}

const modelsRes = await apiFetch('https://openrouter.ai/api/v1/models', {
  headers: { Authorization: `Bearer ${key}` },
})
console.log('models status', modelsRes.status)
console.log((await modelsRes.text()).slice(0, 200))

for (const testModel of [
  'google/gemini-2.0-flash-001:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'deepseek/deepseek-chat',
]) {
  const r = await apiFetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
      'HTTP-Referer': site,
      'X-Title': 'Museum CHGU Guide',
      'X-OpenRouter-Experimental-Metadata': 'enabled',
    },
    body: JSON.stringify({
      model: testModel,
      messages: [{ role: 'user', content: 'hi' }],
      max_tokens: 10,
    }),
  })
  console.log('model', testModel, 'status', r.status)
  console.log((await r.text()).slice(0, 350))
}

const authRes = await apiFetch('https://openrouter.ai/api/v1/auth/key', {
  headers: { Authorization: `Bearer ${key}` },
})
console.log('auth/key status', authRes.status)
console.log((await authRes.text()).slice(0, 400))
