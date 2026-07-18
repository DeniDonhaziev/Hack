import { useEffect, useRef, useState } from 'react'
import type { StoryChapter } from '../data/types'
import { useVoiceNarration } from '../hooks/useVoiceNarration'
import './StoryPlayer.css'

/** Единственный голос — «Голос гор» */
const GORNY_RATE = 0.78
const GORNY_PITCH = 0.82

type StoryPlayerProps = {
  chapter: StoryChapter
  onClose: () => void
}

export function StoryPlayer({ chapter, onClose }: StoryPlayerProps) {
  const { speak, stop, isSpeaking } = useVoiceNarration()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [alive, setAlive] = useState(false)
  const [photoOk, setPhotoOk] = useState(true)
  const [videoOk, setVideoOk] = useState(true)

  useEffect(() => {
    return () => stop()
  }, [stop, chapter.id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stop()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, stop])

  const awaken = async () => {
    setAlive(true)
    await speak({
      text: chapter.narration,
      audioSrc: chapter.audio,
      rate: GORNY_RATE,
      pitch: GORNY_PITCH,
    })
    const video = videoRef.current
    if (video && videoOk) {
      try {
        await video.play()
      } catch {
        /* gesture already present */
      }
    }
  }

  const close = () => {
    stop()
    onClose()
  }

  return (
    <div className="story-overlay" role="dialog" aria-modal aria-label={chapter.title}>
      <button type="button" className="story-overlay__scrim" aria-label="Закрыть" onClick={close} />

      <div className="story-overlay__panel">
        <button type="button" className="story-overlay__close" onClick={close}>
          Закрыть
        </button>

        <div className={`story-stage${alive ? ' is-alive' : ''}`}>
          {photoOk ? (
            <img
              src={chapter.photo}
              alt={chapter.title}
              className="story-stage__photo"
              onError={() => setPhotoOk(false)}
            />
          ) : (
            <div className="story-stage__placeholder">
              <span>{chapter.title}</span>
              <small>Добавьте фото: {chapter.photo}</small>
            </div>
          )}

          {alive && (
            <video
              ref={videoRef}
              className={`story-stage__video${!videoOk ? ' is-hidden' : ''}`}
              src={chapter.video}
              playsInline
              preload="auto"
              onError={() => setVideoOk(false)}
            />
          )}

          {alive && !videoOk && (
            <div className="story-stage__video-fallback">
              Фото ожило голосом. Видео появится после загрузки файла.
            </div>
          )}
        </div>

        <div className="story-overlay__info">
          <p className="story-overlay__years">{chapter.years}</p>
          <h2>{chapter.title}</h2>
          <p className="story-overlay__summary">{chapter.summary}</p>

          {!alive ? (
            <button type="button" className="btn btn--primary" onClick={awaken}>
              Узнать историю
            </button>
          ) : (
            <div className="story-overlay__voice-row">
              <p className="story-overlay__voice">
                {isSpeaking ? 'Голос гор рассказывает…' : 'Рассказ завершён'}
              </p>
              {!isSpeaking && (
                <button type="button" className="btn btn--ghost story-overlay__replay" onClick={awaken}>
                  Слушать снова
                </button>
              )}
            </div>
          )}

          {alive && <blockquote>{chapter.narration}</blockquote>}
        </div>
      </div>
    </div>
  )
}
