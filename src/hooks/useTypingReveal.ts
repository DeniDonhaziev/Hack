import { useCallback, useEffect, useMemo, useState } from 'react'

/** Прогресс набора выбранного слова (с начала). */
export function useTypingReveal(answer: string) {
  const normalizedAnswer = useMemo(
    () => answer.trim().toLocaleLowerCase('ru-RU'),
    [answer],
  )

  const [typed, setTyped] = useState('')

  useEffect(() => {
    setTyped('')
  }, [answer])

  const progress = useMemo(() => {
    if (!normalizedAnswer.length) return 0
    const value = typed.toLocaleLowerCase('ru-RU')
    let matched = 0
    for (let i = 0; i < value.length && i < normalizedAnswer.length; i += 1) {
      if (value[i] === normalizedAnswer[i]) matched += 1
      else break
    }
    return matched / normalizedAnswer.length
  }, [typed, normalizedAnswer])

  const isComplete = normalizedAnswer.length > 0 && progress >= 1

  const onChange = (next: string) => {
    if (next.length > answer.length) return
    setTyped(next)
  }

  const reset = useCallback(() => setTyped(''), [])

  return { typed, onChange, progress, isComplete, reset }
}
