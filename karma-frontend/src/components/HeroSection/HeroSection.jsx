import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import './HeroSection.scss'

export default function HeroSection({ titulo, subtitulo, ctaTexto, ctaLink, ctaTexto2, ctaLink2 }) {
  return (
    <section className="hero-section">
      <div className="hero-section__overlay" />
      <div className="hero-section__content container">
        <h1 className="hero-section__title">{titulo}</h1>
        {subtitulo && <p className="hero-section__subtitle">{subtitulo}</p>}
        <div className="hero-section__actions">
          {ctaTexto && ctaLink && (
            <Link to={ctaLink} className="btn-primary">
              {ctaTexto}
            </Link>
          )}
          {ctaTexto2 && ctaLink2 && (
            <Link to={ctaLink2} className="hero-section__btn-outline">
              {ctaTexto2}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}

HeroSection.propTypes = {
  titulo: PropTypes.string.isRequired,
  subtitulo: PropTypes.string,
  ctaTexto: PropTypes.string,
  ctaLink: PropTypes.string,
  ctaTexto2: PropTypes.string,
  ctaLink2: PropTypes.string
}
