import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './MediaReveal.css'

type MediaRevealProps = {
  photo: string
  video: string
  alt: string
  /** 0 = только фото / начало; 1 = полностью открытое видео */
  progress: number
  /** Если true — плавный morph фото→видео при старте */
  activated: boolean
  className?: string
  /** Заглушка, если медиа ещё не загружено */
  fallbackLabel?: string
}

export function MediaReveal({
  photo,
  video,
  alt,
  progress,
  activated,
  className = '',
  fallbackLabel = 'Медиа будет добавлено',
}: MediaRevealProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [photoOk, setPhotoOk] = useState(true)
  const [videoOk, setVideoOk] = useState(true)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    const el = videoRef.current
    if (!el || !activated || !videoOk) return

    const apply = () => {
      if (!el.duration || Number.isNaN(el.duration)) return
      setDuration(el.duration)
      const t = Math.min(0.98, Math.max(0, progress)) * el.duration
      if (Math.abs(el.currentTime - t) > 0.04) {
        el.currentTime = t
      }
    }

    if (el.readyState >= 1) apply()
    else el.addEventListener('loadedmetadata', apply, { once: true })
  }, [progress, activated, videoOk])

  return (
    <div
      className={`media-reveal ${activated ? 'is-active' : ''} ${className}`}
      style={{ '--reveal': String(progress) } as CSSProperties}
    >
      <div className="media-reveal__frame">
        {photoOk ? (
          <img
            className="media-reveal__photo"
            src={photo}
            alt={alt}
            onError={() => setPhotoOk(false)}
          />
        ) : (
          <div className="media-reveal__fallback" role="img" aria-label={alt}>
            <img src="/media/atmosphere/tower-valley.png" alt="" />
            <div className="media-reveal__fallback-label">
              <span>{fallbackLabel}</span>
              <small>Положите файл: {photo}</small>
            </div>
          </div>
        )}

        {activated && (
          <video
            ref={videoRef}
            className="media-reveal__video"
            src={video}
            muted
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onError={() => setVideoOk(false)}
          />
        )}

        {activated && !videoOk && (
          <div className="media-reveal__sim" aria-hidden>
            <div className="media-reveal__blade" />
          </div>
        )}

        <div className="media-reveal__vignette" />
        <div className="media-reveal__ornament" />
      </div>

      {activated && duration > 0 && videoOk && (
        <div className="media-reveal__meter" aria-hidden>
          <span style={{ width: `${progress * 100}%` }} />
        </div>
      )}
    </div>
  )
}
