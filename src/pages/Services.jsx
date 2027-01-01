import { Link } from 'react-router-dom'
import { usePreferences } from '../context/Preferences.jsx'
import { site } from '../content/site.js'

export default function Services() {
  const { t } = usePreferences()
  const { services } = site

  return (
    <div className="container section page-top services">
      <header className="services__header">
        <span className="eyebrow">{t('Services')}</span>
        <h2 className="services__title">{t(services.heading)}</h2>
        <p className="services__subjects">{services.subjects.map(t).join(' • ')}</p>
      </header>

      <div className="packages">
        {services.packages.map((pkg) => (
          <article key={pkg.name} className={`package ${pkg.highlight ? 'package--highlight' : ''}`}>
            <h3 className="package__name">{t(pkg.name)}</h3>
            <p className="package__price">{pkg.price}</p>
            <ul className="package__features">
              {pkg.features.map((feature) => <li key={feature}>{t(feature)}</li>)}
            </ul>
            <p className="package__best">{t(pkg.bestFor)}</p>
            <Link className={`btn ${pkg.highlight ? 'btn--solid' : 'btn--ghost'} package__cta`}
              to={`/contact?package=${encodeURIComponent(pkg.name)}`}>
              {t('Book this package')}
            </Link>
          </article>
        ))}
      </div>
      <p className="services__included">{t(services.included)}</p>

      <section className="addons">
        <h3 className="addons__title">{t(services.addOnsHeading)}</h3>
        <ul className="addons__list">
          {services.addOns.map((addOn) => (
            <li key={addOn.name}>
              <span>{t(addOn.name)}</span>
              <span className="addons__price">{t(addOn.price)}</span>
            </li>
          ))}
        </ul>
        <p className="addons__note">{t(services.addOnsNote)}</p>
      </section>

      <section className="services__closing">
        <h3>{t(services.closingHeading)}</h3>
        {services.closingNotes.map((note) => <p key={note} className="muted">{t(note)}</p>)}
        <Link to="/contact" className="btn btn--solid">{t('Get in touch')}</Link>
      </section>
    </div>
  )
}
