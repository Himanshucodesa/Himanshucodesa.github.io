import { languages, usePreferences } from '../context/Preferences.jsx'
import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { site } from '../content/site.js'
import Logo from './Logo.jsx'
import { useScrollLock } from '../hooks/useScrollLock.js'
import SunIcon from '@icons/SunIcon.jsx'
import MoonIcon from '@icons/MoonIcon.jsx'
import InstagramIcon from '@icons/InstagramIcon.jsx'
import WhatsAppIcon from '@icons/WhatsAppIcon.jsx'

const languageFlags = { en: '🇬🇧', nl: '🇳🇱', de: '🇩🇪', fr: '🇫🇷' }

export default function Header() {
  const { t, theme, setTheme, language, setLanguage } = usePreferences()
  const [open, setOpen] = useState(false)

  useScrollLock(open)

  return (
    <header className="header">
      <Link to="/" className="brand" aria-label={`${site.brand} ${t('home')}`} onClick={() => setOpen(false)}>
        <Logo />
      </Link>
      <button
        className="menu-toggle"
        aria-expanded={open}
        aria-label={t('Toggle menu')} aria-controls="primary-nav"
        onClick={() => setOpen((o) => !o)}
      >
        <span /><span />
      </button>
      <nav id="primary-nav" className={`nav ${open ? 'nav--open' : ''}`}>
        {site.nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}
            onClick={() => setOpen(false)}
          >
            {t(item.label)}
          </NavLink>
        ))}
        <div className="header-socials">
          <a href={`https://www.instagram.com/${site.instagram}/`} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram">
            <InstagramIcon />
          </a>
          <a href={`https://wa.me/${site.phone}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" title="WhatsApp">
            <WhatsAppIcon />
          </a>
        </div>
        <div className="preferences">
          <label className="preference">
            <span>{t('Language')}</span>
            <select className="language-select" value={language} title={languages[language]} onChange={(e) => setLanguage(e.target.value)}>
              {Object.entries(languages).map(([code, label]) => (
                <option key={code} value={code} lang={code} aria-label={label} title={label}>{languageFlags[code]}</option>
              ))}
            </select>
          </label>
          <div className="preference">
            <span>{t('Theme')}</span>
            <div className="theme-switch" role="group" aria-label={t('Theme')}>
              <button type="button" className="theme-switch__button" aria-label={t('Light')} title={t('Light')} aria-pressed={theme === 'light'} onClick={() => setTheme('light')}>
                <SunIcon />
              </button>
              <button type="button" className="theme-switch__button" aria-label={t('Dark')} title={t('Dark')} aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}>
                <MoonIcon />
              </button>
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}
