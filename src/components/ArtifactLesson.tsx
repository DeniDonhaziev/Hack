import { useEffect, useState } from 'react'
import type { CultureQuizItem } from '../data/types'
import { getAnswerLabel } from '../data/cultureQuizVictorina'
import './ArtifactLesson.css'

type ArtifactLessonProps = {
  lesson: CultureQuizItem
  index: number
  total: number
  onPrev: () => void
  onNext: () => void
}

function BilingualLine({ ce, ru, className = '' }: { ce: string; ru: string; className?: string }) {
  return (
    <span className={`culture-bilingual ${className}`.trim()}>
      <span className="culture-bilingual__ce">{ce}</span>
      <span className="culture-bilingual__ru">{ru}</span>
    </span>
  )
}

export function ArtifactLesson({
  lesson,
  index,
  total,
  onPrev,
  onNext,
}: ArtifactLessonProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const isCorrect = selectedId != null && selectedId === lesson.answerId
  const answerLabel = getAnswerLabel(lesson)

  useEffect(() => {
    setSelectedId(null)
  }, [lesson.id])

  const handleSelect = (optionId: string) => {
    if (selectedId != null && isCorrect) return
    setSelectedId(optionId)
  }

  return (
    <section className="culture-lab">
      <div className="culture-lab__nav">
        <button type="button" className="culture-lab__arrow" onClick={onPrev} disabled={index === 0}>
          ←
        </button>
        <span>
          {index + 1} / {total}
        </span>
        <button
          type="button"
          className="culture-lab__arrow"
          onClick={onNext}
          disabled={index >= total - 1}
        >
          →
        </button>
      </div>

      <div className="culture-lab__grid">
        <div className="culture-lab__media culture-lab__photo">
          <img
            src={lesson.photo}
            alt="Артефакт чеченской культуры"
            className={`culture-lab__photo-img culture-lab__photo-img--${lesson.id}`}
          />
        </div>

        <div className="culture-lab__side">
          <p className="culture-lab__category">
            <BilingualLine ce={lesson.category.ce} ru={lesson.category.ru} />
          </p>

          <p className="culture-lab__question">
            <BilingualLine ce={lesson.question.ce} ru={lesson.question.ru} />
          </p>

          <div className="culture-lab__options" role="group" aria-label="Варианты ответа">
            {lesson.options.map((option) => {
              const chosen = selectedId === option.id
              const isAnswer = option.id === lesson.answerId
              const wrong = chosen && !isCorrect
              const right = (chosen && isCorrect) || (selectedId != null && !isCorrect && isAnswer)
              return (
                <button
                  key={option.id}
                  type="button"
                  className={`culture-option${chosen ? ' is-chosen' : ''}${
                    wrong ? ' is-wrong' : ''
                  }${right ? ' is-right' : ''}`}
                  onClick={() => handleSelect(option.id)}
                  disabled={selectedId != null && isCorrect}
                >
                  <BilingualLine ce={option.ce} ru={option.ru} className="culture-option__label" />
                  {wrong && <span className="culture-option__mark">✗</span>}
                  {right && <span className="culture-option__mark">✓</span>}
                </button>
              )
            })}
          </div>

          {selectedId && (
            <div
              className={`culture-lab__feedback${isCorrect ? ' is-correct' : ' is-wrong'}`}
              role="status"
              aria-live="polite"
            >
              {isCorrect ? (
                <>
                  <strong>Дика! / Правильно!</strong> {answerLabel}.
                </>
              ) : (
                <>
                  <strong>Ца дика. / Неверно.</strong> Правильный ответ — {answerLabel}. Попробуйте
                  ещё раз.
                </>
              )}
            </div>
          )}

          {isCorrect && <p className="culture-lab__done">{lesson.description}</p>}
        </div>
      </div>
    </section>
  )
}
