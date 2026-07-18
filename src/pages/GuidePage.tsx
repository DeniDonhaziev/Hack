import { useCallback, useEffect, useRef, useState } from 'react'
import { useAssistantVoice } from '../hooks/useAssistantVoice'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import './GuidePage.css'

type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
}

type AiModel = { id: string; label: string }

type AiStatus = {
  ok: boolean
  hasKey: boolean
  message: string
  defaultModel: string
  models: AiModel[]
}

const SUGGESTIONS = [
  'Кто такой Ахмат-Хаджи Кадыров?',
  'Расскажи о героях которые воевали за Чечню',
  'Кто такой Ханпаша Нурадилов?',
  'История Чеченской Республики по датам',
]

export function GuidePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [models, setModels] = useState<AiModel[]>([])
  const [model, setModel] = useState('')
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const { listening, transcript, supported, start, stop, setTranscript } = useSpeechRecognition()
  const { speaking, speak, stop: stopSpeak } = useAssistantVoice()

  useEffect(() => {
    fetch('/api/ai/status')
      .then((r) => r.json())
      .then((data: AiStatus) => {
        setAiStatus(data)
        setModels(data.models ?? [])
        setModel(data.defaultModel ?? data.models?.[0]?.id ?? '')
      })
      .catch(() => {
        setAiStatus({
          ok: false,
          hasKey: false,
          message: 'Не удалось проверить OpenRouter. Запустите npm run dev.',
          defaultModel: '',
          models: [],
        })
      })
  }, [])

  useEffect(() => {
    if (transcript) setInput(transcript)
  }, [transcript])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const ask = useCallback(
    async (question: string) => {
      const text = question.trim()
      if (!text || loading) return

      stop()
      stopSpeak()
      setError(null)
      setLoading(true)
      setInput('')

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: text,
      }
      setMessages((prev) => [...prev, userMsg])

      try {
        const history = [...messages, userMsg].map((m) => ({
          role: m.role,
          content: m.content,
        }))

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, history, model: model || undefined }),
        })

        const data = (await response.json()) as {
          answer?: string
          error?: string
          source?: string
          model?: string
        }

        if (!response.ok) {
          throw new Error(data.error ?? 'Не удалось получить ответ от ИИ')
        }

        if (data.source !== 'ai') {
          throw new Error(data.error ?? 'ИИ не ответил. Проверьте .env и выберите другую модель.')
        }

        const answer = data.answer ?? ''
        const assistantMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: answer,
        }
        setMessages((prev) => [...prev, assistantMsg])

        if (data.model) setModel(data.model)

        try {
          await speak(answer)
        } catch {
          /* текст всё равно показан */
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ошибка запроса')
      } finally {
        setLoading(false)
        setTranscript('')
      }
    },
    [loading, messages, model, setTranscript, speak, stop, stopSpeak],
  )

  const toggleMic = () => {
    if (listening) stop()
    else start()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    ask(input)
  }

  return (
    <div className="guide-page">
      <header className="guide-hero">
        <div className="guide-hero__copy">
          <p className="guide-hero__eyebrow">Голосовой гид музея</p>
          <h1>Исторический помощник</h1>
          <details className="guide-hero__more">
            <summary>О гиде</summary>
            <p>
              Полноценный ИИ через OpenRouter — Gemini, DeepSeek и другие модели.
              Задайте вопрос голосом или текстом об истории Чеченской Республики,
              героях и биографиях.
            </p>
          </details>
        </div>
        <div className="guide-hero__visual" aria-hidden>
          <img src="/media/atmosphere/towers-dawn.png" alt="" />
        </div>
      </header>

      <section className="guide-panel">
        <div className="guide-toolbar">
          <div className={`guide-status${aiStatus?.ok ? ' guide-status--ok' : ''}`}>
            <span className="guide-status__dot" aria-hidden />
            {aiStatus?.message ?? 'Проверка OpenRouter…'}
          </div>
          {models.length > 0 && (
            <label className="guide-model">
              <span>Модель</span>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                disabled={loading}
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="guide-chat" aria-live="polite">
          {messages.length === 0 && !loading && (
            <div className="guide-empty">
              <p>Примеры вопросов:</p>
              <div className="guide-suggestions">
                {SUGGESTIONS.map((q) => (
                  <button key={q} type="button" onClick={() => ask(q)}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className={`guide-bubble guide-bubble--${msg.role}`}>
              <span className="guide-bubble__label">
                {msg.role === 'user' ? 'Вы' : 'ИИ-гид'}
              </span>
              <p>{msg.content}</p>
              {msg.role === 'assistant' && (
                <button
                  type="button"
                  className="guide-bubble__replay"
                  onClick={() => speak(msg.content)}
                  disabled={speaking}
                >
                  Слушать снова
                </button>
              )}
            </div>
          ))}

          {loading && (
            <div className="guide-bubble guide-bubble--assistant guide-bubble--typing">
              <span className="guide-bubble__label">ИИ-гид</span>
              <p className="guide-typing">
                <span />
                <span />
                <span />
              </p>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {error && <p className="guide-error">{error}</p>}

        <form className="guide-input" onSubmit={handleSubmit}>
          <div className="guide-input__row">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                supported
                  ? 'Спросите об истории Чечни или нажмите микрофон…'
                  : 'Спросите об истории Чечни…'
              }
              disabled={loading}
              autoComplete="off"
            />
            {supported && (
              <button
                type="button"
                className={`guide-mic${listening ? ' is-active' : ''}`}
                onClick={toggleMic}
                disabled={loading}
                aria-label={listening ? 'Остановить запись' : 'Задать вопрос голосом'}
              >
                {listening ? 'Стоп' : 'Голос'}
              </button>
            )}
            <button type="submit" className="btn btn--primary guide-send" disabled={loading || !input.trim()}>
              Спросить
            </button>
          </div>
          <p className="guide-input__hint">
            {listening
              ? 'Слушаю ваш вопрос…'
                : speaking
                  ? 'Голос гор отвечает…'
                  : loading
                    ? 'Готовлю ответ…'
                    : 'Ответы и озвучка через OpenRouter (Gemini, DeepSeek)'}
          </p>
        </form>
      </section>
    </div>
  )
}
