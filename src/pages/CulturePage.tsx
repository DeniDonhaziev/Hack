import { useState } from 'react'
import { cultureQuizVictorina } from '../data/cultureQuizVictorina'
import { ArtifactLesson } from '../components/ArtifactLesson'
import './CulturePage.css'

export function CulturePage() {
  const [index, setIndex] = useState(0)
  const lesson = cultureQuizVictorina[index]

  return (
    <div className="culture-page">
      <header className="culture-page__banner">
        <img
          src="/media/atmosphere/towers-dawn.png"
          alt="Вайнахские башни на рассвете"
        />
        <div className="culture-page__banner-copy">
          <p className="culture-page__eyebrow">Викторина</p>
          <h1>Чеченская культура</h1>
          <p>
            Названия и варианты — на чеченском, перевод на русском рядом. Выберите ответ и сразу
            увидите, правильно или нет.
          </p>
        </div>
      </header>

      <ArtifactLesson
        lesson={lesson}
        index={index}
        total={cultureQuizVictorina.length}
        onPrev={() => setIndex((i) => Math.max(0, i - 1))}
        onNext={() => setIndex((i) => Math.min(cultureQuizVictorina.length - 1, i + 1))}
      />
    </div>
  )
}
