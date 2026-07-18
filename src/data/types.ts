export type BilingualText = {
  ce: string
  ru: string
}

export type CultureQuizOption = {
  id: string
  ce: string
  ru: string
}

export type CultureQuizItem = {
  id: string
  title: BilingualText
  category: BilingualText
  question: BilingualText
  answerId: string
  options: CultureQuizOption[]
  hint: BilingualText
  description: string
  photo: string
}

export type StoryChapter = {
  id: string
  title: string
  years: string
  summary: string
  narration: string
  /** Статичное фото (положите файл в public) */
  photo: string
  /** Видео, в которое превращается фото */
  video: string
  /** Опциональная запись голоса (mp3/wav). Если нет — используется синтез речи */
  audio?: string
}

export type ArtifactLesson = {
  id: string
  title: string
  category: string
  question: string
  /** Правильный ответ — его нужно выбрать и затем написать */
  answer: string
  options: string[]
  hint: string
  description: string
  photo: string
  video: string
  /** Доля видео в начале (кинжал слегка приоткрыт) */
  revealStart: number
  /** Доля видео в конце (кинжал полностью открыт) */
  revealEnd: number
}
