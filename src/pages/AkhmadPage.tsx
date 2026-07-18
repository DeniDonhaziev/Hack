import { useState } from 'react'
import { akhmadChapters } from '../data/akhmadChapters'
import { StoryPlayer } from '../components/StoryPlayer'
import './AkhmadPage.css'

export function AkhmadPage() {
  const [activeId, setActiveId] = useState<string | null>(null)
  const active = akhmadChapters.find((c) => c.id === activeId) ?? null

  return (
    <div className="akhmad-page">
      <header className="akhmad-hero">
        <div className="akhmad-hero__copy">
          <p className="akhmad-hero__eyebrow">Живые фотографии</p>
          <h1>
            Ахмат-Хаджи
            <span>Кадыров</span>
          </h1>
          <p className="akhmad-hero__lead">
            Нажмите на снимок — узнаете, что происходило в этот момент истории.
            Фотография оживает коротким видео, голос ведёт рассказ.
          </p>
          <div className="akhmad-hero__steps" aria-hidden>
            <span>1 · Выберите снимок</span>
            <span>2 · Слушайте голос</span>
            <span>3 · Фото оживает</span>
          </div>
        </div>

        <div className="akhmad-hero__visual">
          <div className="akhmad-hero__photo-wrap">
            <img
              src="/media/akhmad/presidency.png"
              alt="Ахмат-Хаджи Кадыров — первый Президент Чеченской Республики"
            />
          </div>
          <p className="akhmad-hero__caption">Первый Президент Чеченской Республики</p>
        </div>
      </header>

      <div className="photo-wall">
        {akhmadChapters.map((chapter) => (
          <button
            key={chapter.id}
            type="button"
            className="photo-tile"
            onClick={() => setActiveId(chapter.id)}
          >
            <img src={chapter.photo} alt={chapter.title} />
            <span className="photo-tile__veil" />
            <span className="photo-tile__play" aria-hidden>
              ▶
            </span>
            <span className="photo-tile__meta">
              <span className="photo-tile__years">{chapter.years}</span>
              <span className="photo-tile__title">{chapter.title}</span>
            </span>
          </button>
        ))}
      </div>

      {active && <StoryPlayer chapter={active} onClose={() => setActiveId(null)} />}
    </div>
  )
}
