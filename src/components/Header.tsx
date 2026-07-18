import { useEffect, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import './Header.css'

const links = [
  { to: '/', label: 'Главная', end: true },
  { to: '/akhmad', label: 'Ахмат-Хаджи' },
  { to: '/culture', label: 'Культура' },
  { to: '/guide', label: 'Гид ИИ' },
]

export function Header() {
  const { pathname } = useLocation()
  const onHero = pathname === '/'
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.classList.toggle('nav-open', menuOpen)
    return () => document.body.classList.remove('nav-open')
  }, [menuOpen])

  return (
    <header className={`site-header${onHero ? ' site-header--hero' : ''}${menuOpen ? ' site-header--open' : ''}`}>
      {menuOpen && (
        <button
          type="button"
          className="site-nav__scrim"
          aria-label="Закрыть меню"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <div className="site-header__inner">
        <Link to="/" className="site-brand">
          <span className="site-brand__mark" aria-hidden>
            <img src="/media/atmosphere/tower-valley.png" alt="" />
          </span>
          <span className="site-brand__name">Музей ЧГУ</span>
        </Link>

        <button
          type="button"
          className="site-nav__toggle"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="site-nav__toggle-bar" aria-hidden />
          <span className="site-nav__toggle-bar" aria-hidden />
          <span className="site-nav__toggle-bar" aria-hidden />
        </button>

        <nav
          id="site-nav"
          className={`site-nav${menuOpen ? ' is-open' : ''}`}
          aria-label="Основная навигация"
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `site-nav__link${isActive ? ' is-active' : ''}`
              }
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
