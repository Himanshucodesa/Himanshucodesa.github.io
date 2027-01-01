import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { usePreferences } from '../context/Preferences.jsx'
import { site } from '../content/site.js'
import { categories } from '../content/photos.js'
import WhatsAppIcon from '../assets/icons/WhatsAppIcon.jsx'
import InstagramIcon from '../assets/icons/InstagramIcon.jsx'
import MailIcon from '../assets/icons/MailIcon.jsx'
import PinIcon from '../assets/icons/PinIcon.jsx'

const sessionTypes = [...categories, 'Something else']

const whatsappUrl = (text) =>
  `https://wa.me/${site.phone}${text ? `?text=${encodeURIComponent(text)}` : ''}`
const instagramUrl = `https://www.instagram.com/${site.instagram}/`

export default function Contact() {
  const { t } = usePreferences()
  const [params] = useSearchParams()
  const presetType = sessionTypes.includes(params.get('type')) ? params.get('type') : ''
  const presetPackage = site.services.packages.find((pkg) => pkg.name === params.get('package'))
  const [form, setForm] = useState({
    name: '', email: '', phone: '', type: presetType, date: '',
    message: presetPackage ? `${t("I'm interested in the package")}: ${t(presetPackage.name)} (${presetPackage.price}).\n\n` : '',
  })
  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const greeting = t('Hi! I would like to ask about a photoshoot.')

  const composeMessage = () => {
    const lines = [greeting, '']
    lines.push(`${t('Name')}: ${form.name}`)
    lines.push(`${t('Email')}: ${form.email}`)
    if (form.phone) lines.push(`${t('Phone')}: ${form.phone}`)
    lines.push(`${t('Session type')}: ${t(form.type)}`)
    if (form.date) lines.push(`${t('Preferred date')}: ${form.date}`)
    lines.push('', form.message)
    return lines.join('\n')
  }

  const sendEmail = (e) => {
    e.preventDefault()
    const subject = `${t('Photography enquiry')} — ${form.name}`
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(composeMessage())}`
  }

  const sendWhatsApp = (e) => {
    if (!e.currentTarget.form.reportValidity()) return
    window.open(whatsappUrl(composeMessage()), '_blank', 'noopener')
  }

  const info = [
    { key: 'email', icon: MailIcon, text: site.email, href: `mailto:${site.email}` },
    { key: 'whatsapp', icon: WhatsAppIcon, text: site.phoneDisplay, href: whatsappUrl(greeting), external: true },
    { key: 'instagram', icon: InstagramIcon, text: `@${site.instagram}`, href: instagramUrl, external: true },
    { key: 'location', icon: PinIcon, text: site.locations.map(t).join(' · ') },
  ]

  return (
    <section className="container section page-top contact">
      <header className="contact__header">
        <h1 className="contact__title">{t(site.contact.heading)}</h1>
        <p className="contact__lead">{t(site.contact.introduction)}</p>
      </header>

      <div className="contact__grid">
        <form className="enquiry" onSubmit={sendEmail}>
          <div className="enquiry__row">
            <label className="field">
              <span>{t('Name')} *</span>
              <input type="text" value={form.name} onChange={update('name')} autoComplete="name" placeholder={t('Your name')} required />
            </label>
            <label className="field">
              <span>{t('Email')} *</span>
              <input type="email" value={form.email} onChange={update('email')} autoComplete="email" placeholder="your@email.com" required />
            </label>
          </div>
          <div className="enquiry__row">
            <label className="field">
              <span>{t('Phone')}</span>
              <input type="tel" value={form.phone} onChange={update('phone')} autoComplete="tel" placeholder="+31 6 …" />
            </label>
            <label className="field">
              <span>{t('Session type')} *</span>
              <select value={form.type} onChange={update('type')} required>
                <option value="" disabled>{t('Select a type')}</option>
                {sessionTypes.map((type) => <option key={type} value={type}>{t(type)}</option>)}
              </select>
            </label>
          </div>
          <label className="field field--half">
            <span>{t('Preferred date')}</span>
            <input type="date" value={form.date} onChange={update('date')} />
          </label>
          <label className="field">
            <span>{t('Project details')} *</span>
            <textarea rows="6" value={form.message} onChange={update('message')} required
              placeholder={t('Tell me about your idea, the location, and anything I should know…')} />
          </label>
          <div className="enquiry__actions">
            <button type="submit" className="btn btn--solid">
              <MailIcon className="btn__icon" /> {t('Send request')}
            </button>
            <button type="button" className="btn btn--ghost" onClick={sendWhatsApp}>
              <WhatsAppIcon className="btn__icon" /> {t('Send on WhatsApp')}
            </button>
          </div>
        </form>

        <aside className="contact-info">
          <h2>{t('Contact info')}</h2>
          <ul>
            {info.map(({ key, icon: Icon, text, href, external }) => (
              <li key={key}>
                <Icon className="contact-info__icon" />
                {href
                  ? <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>{text}</a>
                  : <span>{text}</span>}
              </li>
            ))}
          </ul>
          <a className="btn btn--whatsapp contact-info__cta" href={whatsappUrl(greeting)} target="_blank" rel="noreferrer">
            <WhatsAppIcon className="btn__icon" /> {t('Message on WhatsApp')}
          </a>
        </aside>
      </div>
    </section>
  )
}
