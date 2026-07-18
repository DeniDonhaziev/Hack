import { ProxyAgent, fetch as undiciFetch } from 'undici'

export type ProxyEnv = {
  OPENROUTER_PROXY?: string
  HTTPS_PROXY?: string
  HTTP_PROXY?: string
}

export function resolveProxyUrl(env: ProxyEnv): string | undefined {
  return (
    env.OPENROUTER_PROXY?.trim() ||
    env.HTTPS_PROXY?.trim() ||
    env.HTTP_PROXY?.trim() ||
    undefined
  )
}

/** Запрос через локальный прокси VPN (Clash 7890, Hiddify и т.д.) */
export async function httpFetch(
  url: string,
  init: RequestInit,
  proxyUrl?: string,
): Promise<Response> {
  if (!proxyUrl) {
    return fetch(url, init)
  }

  const dispatcher = new ProxyAgent(proxyUrl)
  try {
    return (await undiciFetch(
      url,
      {
        method: init.method,
        headers: init.headers,
        body: init.body as string | undefined,
        signal: init.signal,
        dispatcher,
      } as Parameters<typeof undiciFetch>[1],
    )) as unknown as Response
  } finally {
    await dispatcher.close()
  }
}
