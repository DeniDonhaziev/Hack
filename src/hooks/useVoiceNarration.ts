import { useCallback, useEffect, useRef, useState } from 'react'

type NarrationOptions = {
  text: string
  audioSrc?: string
  rate?: number
  pitch?: number
}

const NEURAL_VOICE_HINTS = [
  'Neural',
  'Online',
  'Natural',
  'Microsoft Dmitry',
  'Microsoft Pavel',
  'Microsoft Irina',
  'Google русский',
  'Yuri',
  'Milena',
  'ru-RU',
]

function splitIntoSentences(text: string) {
  return text
    .split(/(?<=[.!?…])\s+/)
    .map((part) => part.trim())
    .filter(Boolean)
}

function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms))
}

/**
 * Озвучка рассказов:
 * 1) если есть audioSrc — играет записанный нейро-голос (Edge TTS / студия);
 * 2) иначе — лучший русский голос браузера, по предложениям с паузами.
 */
export function useVoiceNarration() {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voiceName, setVoiceName] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const sessionRef = useRef(0)

  const pickBestRussianVoice = useCallback(() => {
    const voices = window.speechSynthesis.getVoices()

    const russian = voices.filter(
      (v) => v.lang.toLowerCase().startsWith('ru') || /russian|русский/i.test(v.name),
    )

    for (const needle of NEURAL_VOICE_HINTS) {
      const found = russian.find((v) => v.name.includes(needle) || v.lang.includes(needle))
      if (found) return found
    }

    return russian[0] ?? voices.find((v) => v.default) ?? null
  }, [])

  useEffect(() => {
    const update = () => {
      const voice = pickBestRussianVoice()
      setVoiceName(voice?.name ?? null)
    }
    update()
    window.speechSynthesis.addEventListener('voiceschanged', update)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', update)
  }, [pickBestRussianVoice])

  const stop = useCallback(() => {
    sessionRef.current += 1
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current = null
    }
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }, [])

  const speakWithBrowser = useCallback(
    async (text: string, rate: number, pitch: number, session: number) => {
      const voice = pickBestRussianVoice()
      const sentences = splitIntoSentences(text)

      for (const sentence of sentences) {
        if (sessionRef.current !== session) return

        await new Promise<void>((resolve) => {
          const utterance = new SpeechSynthesisUtterance(sentence)
          if (voice) utterance.voice = voice
          utterance.lang = 'ru-RU'
          utterance.rate = rate
          utterance.pitch = pitch
          utterance.volume = 1
          utterance.onend = () => resolve()
          utterance.onerror = () => resolve()
          window.speechSynthesis.speak(utterance)
        })

        if (sessionRef.current !== session) return
        await wait(280)
      }
    },
    [pickBestRussianVoice],
  )

  const speak = useCallback(
    async ({ text, audioSrc, rate = 0.88, pitch = 0.92 }: NarrationOptions) => {
      stop()
      const session = sessionRef.current

      if (audioSrc) {
        const audio = new Audio(audioSrc)
        audioRef.current = audio
        audio.preload = 'auto'

        const canPlay = await new Promise<boolean>((resolve) => {
          const onOk = () => {
            cleanup()
            resolve(true)
          }
          const onFail = () => {
            cleanup()
            resolve(false)
          }
          const cleanup = () => {
            audio.removeEventListener('canplaythrough', onOk)
            audio.removeEventListener('error', onFail)
          }
          audio.addEventListener('canplaythrough', onOk, { once: true })
          audio.addEventListener('error', onFail, { once: true })
          audio.load()
          window.setTimeout(() => {
            cleanup()
            resolve(audio.readyState >= 3)
          }, 2500)
        })

        if (canPlay && sessionRef.current === session) {
          setIsSpeaking(true)
          audio.onended = () => {
            if (sessionRef.current === session) setIsSpeaking(false)
          }
          audio.onerror = () => {
            if (sessionRef.current === session) setIsSpeaking(false)
          }
          try {
            await audio.play()
            return
          } catch {
            /* fallback to browser TTS */
          }
        }
      }

      if (sessionRef.current !== session) return

      setIsSpeaking(true)

      try {
        const response = await fetch('/api/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        })
        if (response.ok && sessionRef.current === session) {
          const blob = await response.blob()
          const url = URL.createObjectURL(blob)
          const apiAudio = new Audio(url)
          audioRef.current = apiAudio
          apiAudio.onended = () => {
            URL.revokeObjectURL(url)
            if (sessionRef.current === session) setIsSpeaking(false)
          }
          apiAudio.onerror = () => {
            URL.revokeObjectURL(url)
            if (sessionRef.current === session) setIsSpeaking(false)
          }
          await apiAudio.play()
          return
        }
      } catch {
        /* browser TTS fallback */
      }

      if (sessionRef.current !== session) return

      await speakWithBrowser(text, rate, pitch, session)
      if (sessionRef.current === session) setIsSpeaking(false)
    },
    [speakWithBrowser, stop],
  )

  useEffect(() => () => stop(), [stop])

  return { speak, stop, isSpeaking, voiceName }
}
