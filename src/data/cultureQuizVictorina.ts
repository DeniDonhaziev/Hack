import type { CultureQuizItem } from './types'

/** Викторина: названия на чеченском, перевод на русском */
export const cultureQuizVictorina: CultureQuizItem[] = [
  {
    id: 'kinzhal',
    title: { ce: 'Шаьлта', ru: 'Кинжал' },
    category: { ce: 'Хьаьжал', ru: 'Оружие и ремесло' },
    question: { ce: 'Суртехь хIум а?', ru: 'Что изображено на фото?' },
    answerId: 'shaalta',
    options: [
      { id: 'shaalta', ce: 'Шаьлта', ru: 'кинжал' },
      { id: 'tur', ce: 'Тур', ru: 'сабля' },
      { id: 'g1orda', ce: 'ГIорда', ru: 'шашка' },
      { id: 'yatagan', ce: 'Ятаган', ru: 'ятаган' },
    ],
    hint: {
      ce: 'ДIахь дIаьллина хIанаш — хьанал лахар.',
      ru: 'Короткий клинок в ножнах — символ чести и мастерства горца.',
    },
    description:
      'Шаьлта (кинжал) — неотъемлемая часть традиционного костюма чеченского мужчины.',
    photo: '/media/culture/kinzhal.jpg',
  },
  {
    id: 'papakha',
    title: { ce: 'Холхазан куй', ru: 'Папаха' },
    category: { ce: 'Куй', ru: 'Одежда' },
    question: { ce: 'Суртехь хIум а?', ru: 'Что изображено на фото?' },
    answerId: 'holkhazan',
    options: [
      { id: 'holkhazan', ce: 'Холхазан куй', ru: 'папаха' },
      { id: 'bashlyk', ce: 'Башлык', ru: 'башлык' },
      { id: 'feska', ce: 'Феска', ru: 'феска' },
      { id: 'kubanka', ce: 'Кубанка', ru: 'кубанка' },
    ],
    hint: {
      ce: 'Локхаман куй — хьанал лахар.',
      ru: 'Высокий меховой убор — знак достоинства и принадлежности к народу.',
    },
    description:
      'Холхазан куй (папаха) — традиционный головной убор народов Кавказа.',
    photo: '/media/culture/papakha.jpg',
  },
  {
    id: 'chokha',
    title: { ce: 'Чоьа', ru: 'Черкеска' },
    category: { ce: 'Чо', ru: 'Одежда' },
    question: { ce: 'Суртехь хIум а?', ru: 'Что изображено на фото?' },
    answerId: 'choa',
    options: [
      { id: 'choa', ce: 'Чоьа', ru: 'черкеска' },
      { id: 'giottal', ce: 'ГIовтал', ru: 'бешмет' },
      { id: 'burka', ce: 'Бурка', ru: 'бурка' },
      { id: 'chekmen', ce: 'Чекмень', ru: 'чекмень' },
    ],
    hint: {
      ce: 'Когамехь — гIазаранаш.',
      ru: 'На груди — ряды газырей для зарядных гильз.',
    },
    description:
      'Чоьа (черкеска) — верхняя одежда горца с характерными газырями на груди.',
    photo: '/media/culture/chokha.jpg',
  },
  {
    id: 'zikr',
    title: { ce: 'Зикр', ru: 'Зикр' },
    category: { ce: 'Дин', ru: 'Духовная культура' },
    question: { ce: 'Суртехь хIум а?', ru: 'Что изображено на фото?' },
    answerId: 'zirk',
    options: [
      { id: 'zirk', ce: 'Зикр', ru: 'зикр' },
      { id: 'namaz', ce: 'Ламаз', ru: 'намаз' },
      { id: 'hajj', ce: 'Хадж', ru: 'хадж' },
      { id: 'raza', ce: 'Раза', ru: 'ураза' },
    ],
    hint: {
      ce: 'Деза дIахь девзар — Алла Iаме.',
      ru: 'Коллективное духовное собрание с ритмичным поминанием.',
    },
    description:
      'Зикр — практика поминания Аллаха, глубоко укоренённая в духовной жизни Чечни.',
    photo: '/media/culture/zikr.jpg',
  },
]

export function getAnswerLabel(item: CultureQuizItem) {
  const answer = item.options.find((option) => option.id === item.answerId)
  return answer ? `${answer.ce} (${answer.ru})` : ''
}
