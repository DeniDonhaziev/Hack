const META_SENTENCE =
  /\b(пользователь спрашивает|нужно вспомнить|проверяю|по правилам|сначала проверяю|важно не выдум|если не уверен|теперь нужно|стоит сказать|значит,? можно|но по правил|по правилу|возможно,? стоит|нужно быть осторожн|нужно уточнить|лучше сказать|могу ответить|отвечаю из базы|openrouter)/i

const META_START =
  /^(хорошо|нужно|сначала|пользователь|проверяю|вспоминаю|важно|возможно|значит|но|если|теперь|стоит|мне|я должен|по правил)/i

const THINK_BLOCK = new RegExp('<' + 'think>[\\s\\S]*?<' + '/think>', 'gi')

/** Убирает «мысли вслух» и служебный текст модели */
export function sanitizeAssistantAnswer(raw: string): string {
  let text = raw.trim()
  if (!text) return text

  text = text.replace(THINK_BLOCK, '').trim()
  text = text.replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, '').trim()

  const sentences = text
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)

  const cleanSentences = sentences.filter(
    (s) => !META_SENTENCE.test(s) && !META_START.test(s) && s.length > 20,
  )

  if (cleanSentences.length > 0) {
    text = cleanSentences.join(' ')
  } else {
    const paragraphs = text
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean)

    const cleanParts = paragraphs.filter((p) => !META_START.test(p) && p.length > 25)

    if (cleanParts.length > 0) {
      text = cleanParts.join(' ')
    }

    const dot = text.indexOf('. ')
    if (META_START.test(text) && dot > 0 && dot < 300) {
      const rest = text.slice(dot + 2).trim()
      if (rest.length > 40) text = rest
    }
  }

  return text.replace(/\s+/g, ' ').trim()
}
