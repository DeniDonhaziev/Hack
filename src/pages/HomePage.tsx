import { Link } from 'react-router-dom'
import './HomePage.css'

const showcaseCards = [
  {
    image: '/media/akhmad/presidency.png',
    title: 'Ахмат-Хаджи',
    text: 'Нажмите на фотографию — она станет коротким видео, а голос расскажет историю.',
    to: '/akhmad',
    offset: 0,
  },
  {
    image: '/media/atmosphere/tower-valley.png',
    title: 'Культура',
    text: 'Картина артефакта и вопрос. Выберите ответ — сразу увидите, правильно или нет.',
    to: '/culture',
    offset: 1,
  },
  {
    image: '/media/atmosphere/rider.png',
    title: 'Вайнахский край',
    text: 'Башни стоят в горах веками — как и память народа.',
    to: '/culture',
    offset: 2,
  },
]

export function HomePage() {
  return (
    <div className="home">
      <section className="home-hero">
        <img
          className="home-hero__photo"
          src="/media/atmosphere/towers-dawn.png"
          alt="Вайнахские башни в лучах рассвета в горах Кавказа"
        />
        <div className="home-hero__shade" />

        <div className="home-hero__center">
          <p className="home-hero__eyebrow">Живая история вайнахского народа</p>
          <h1 className="home-hero__title">Музей</h1>
          <p className="home-hero__lead">
            Горы, башни и память поколений — пространство, где фотографии оживают,
            а культура открывается через знание.
          </p>
          <p className="home-hero__subname">им. Ахмата Абдулхамидовича Кадырова</p>
        </div>

        <div className="home-hero__bar">
          <Link to="/akhmad" className="home-hero__bar-item">
            <span className="home-hero__bar-label">Зал</span>
            <span>Ахмат-Хаджи</span>
          </Link>
          <Link to="/culture" className="home-hero__bar-item">
            <span className="home-hero__bar-label">Зал</span>
            <span>Чеченская культура</span>
          </Link>
          <div className="home-hero__bar-item home-hero__bar-item--static">
            <span className="home-hero__bar-label">Музей</span>
            <span>Музей ЧГУ</span>
          </div>
          <Link to="/akhmad" className="home-hero__explore">
            История Ахмата-Хаджи
          </Link>
        </div>
      </section>

      <section className="home-values">
        <div className="home-values__top">
          <div className="home-values__badges">
            <span>Живая история вайнахского народа</span>
            <span>Музей ЧГУ</span>
          </div>
          <h2 className="home-values__heading">
            Два зала одной памяти
            <span className="home-values__dotline" aria-hidden />
          </h2>
        </div>

        <div className="home-values__grid">
          <div className="home-values__copy">
            <p className="home-values__label">01 · О музее</p>
            <h3>Два зала одной памяти</h3>
            <p>
              Здесь встречаются судьба Ахмата-Хаджи Кадырова и тысячелетняя культура
              Чеченской Республики — не как музейные витрины, а как живой рассказ.
            </p>
            <Link to="/akhmad" className="btn btn--dark">
              История Ахмата-Хаджи
            </Link>
          </div>

          <div className="home-values__cards">
            {showcaseCards.map((card) => (
              <Link
                key={card.title}
                to={card.to}
                className={`home-showcase home-showcase--${card.offset}`}
              >
                <div className="home-showcase__media">
                  <img src={card.image} alt={card.title} />
                </div>
                <div className="home-showcase__body">
                  <h4>{card.title}</h4>
                  <p>{card.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="home-pick">
        <div className="home-pick__head">
          <h2>Выберите зал</h2>
          <p>
            Здесь встречаются судьба Ахмата-Хаджи Кадырова и тысячелетняя культура
            Чеченской Республики — не как музейные витрины, а как живой рассказ.
          </p>
        </div>

        <div className="home-pick__filters">
          <span className="home-pick__filter is-active">Ахмат-Хаджи</span>
          <span className="home-pick__filter">Чеченская культура</span>
          <span className="home-pick__filter">Живая история</span>
          <Link to="/culture" className="home-pick__discover">
            Чеченская культура
          </Link>
        </div>

        <div className="home-pick__grid">
          <Link to="/akhmad" className="home-dest">
            <div className="home-dest__head">
              <div>
                <h3>Ахмат-Хаджи</h3>
                <p>Живые фотографии</p>
              </div>
              <span className="home-dest__badge">3 главы</span>
            </div>
            <div className="home-dest__media">
              <img src="/media/akhmad/presidency.png" alt="Ахмат-Хаджи Кадыров" />
              <div className="home-dest__chips">
                <span>Голос</span>
                <span>Видео</span>
                <span>История</span>
              </div>
            </div>
            <div className="home-dest__meta">
              <span>Нажмите на фотографию</span>
              <span>Голос расскажет историю</span>
              <span>Фото оживает</span>
            </div>
            <p className="home-dest__desc">
              Нажмите на фотографию — она станет коротким видео, а голос расскажет
              историю.
            </p>
          </Link>

          <Link to="/culture" className="home-dest">
            <div className="home-dest__head">
              <div>
                <h3>Культура</h3>
                <p>Живое знание</p>
              </div>
              <span className="home-dest__badge home-dest__badge--warm">4 вопроса</span>
            </div>
            <div className="home-dest__media">
              <img src="/media/atmosphere/tower-valley.png" alt="Вайнахская башня в горной долине" />
              <div className="home-dest__chips">
                <span>Артефакт</span>
                <span>Вопрос</span>
                <span>Викторина</span>
              </div>
            </div>
            <div className="home-dest__meta">
              <span>Картина артефакта</span>
              <span>Вопрос справа</span>
              <span>Правильно или нет</span>
            </div>
            <p className="home-dest__desc">
              Картина артефакта и вопрос. Выберите ответ — сразу увидите, правильно или нет.
            </p>
          </Link>
        </div>
      </section>

      <section className="home-quote" aria-label="Вайнахский край">
        <img src="/media/atmosphere/rider.png" alt="" />
        <div className="home-quote__shade" aria-hidden />
        <blockquote>
          <p>Башни стоят в горах веками — как и память народа.</p>
        </blockquote>
      </section>
    </div>
  )
}
