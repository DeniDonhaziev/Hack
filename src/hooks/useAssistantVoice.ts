import { useCallback, useRef, useState } from 'react'

export function useAssistantVoice() {
  const [speaking, setSpeaking] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current = null
    }
    setSpeaking(false)
  }, [])

  const speak = useCallback(
    async (text: string) => {
      stop()

      const response = await fetch('/api/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })

      if (!response.ok) {
        throw new Error('Озвучка недоступна')
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const audio = new Audio(url)
      audioRef.current = audio

      setSpeaking(true)
      audio.onended = () => {
        URL.revokeObjectURL(url)
        setSpeaking(false)
      }
      audio.onerror = () => {
        URL.revokeObjectURL(url)
        setSpeaking(false)
      }

      try {
        await audio.play()
      } catch {
        URL.revokeObjectURL(url)
        setSpeaking(false)
        throw new Error('Озвучка недоступна')
      }
    },
    [stop],
  )

  return { speaking, speak, stop }
}
