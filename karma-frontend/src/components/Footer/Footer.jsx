import { Link } from 'react-router-dom'
import { RiLeafLine, RiMailLine, RiPhoneLine, RiMapPinLine, RiInstagramLine, RiFacebookLine } from 'react-icons/ri'
import './Footer.scss'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__brand">
          <div className="footer__logo">
            <RiLeafLine />
            <span>Karma</span>
          </div>
          <p className="footer__tagline">Tu Refugio Emocional</p>
          <p className="footer__desc">
            Centro de salud mental especializado en terapia familiar, de pareja y acompañamiento emocional.
          </p>
          <div className="footer__social">
            <a href="#" aria-label="Instagram"><RiInstagramLine /></a>
            <a href="#" aria-label="Facebook"><RiFacebookLine /></a>
          </div>
        </div>

        <div className="footer__links">
          <h4>Navegación</h4>
          <ul>
            <li><Link to="/">Inicio</Link></li>
            <li><Link to="/nosotros">Nosotros</Link></li>
            <li><Link to="/servicios">Servicios</Link></li>
            <li><Link to="/equipo">Nuestro Equipo</Link></li>
          </ul>
        </div>

        <div className="footer__links">
          <h4>Servicios</h4>
          <ul>
            <li><Link to="/servicios">Terapia Familiar</Link></li>
            <li><Link to="/servicios">Terapia de Pareja</Link></li>
            <li><Link to="/servicios">Acompañamiento en Adopción</Link></li>
            <li><Link to="/servicios">Crianza Consciente</Link></li>
          </ul>
        </div>

        <div className="footer__contact">
          <h4>Contacto</h4>
          <ul>
            <li>
              <RiMapPinLine />
              <span>Av. Providencia 1234, Providencia, Santiago</span>
            </li>
            <li>
              <RiPhoneLine />
              <span>+56 2 2345 6789</span>
            </li>
            <li>
              <RiMailLine />
              <span>karma.refugio.emocional@gmail.com</span>
            </li>
          </ul>
          <div className="footer__hours">
            <p><strong>Lunes – Viernes:</strong> 9:00 – 19:00</p>
            <p><strong>Sábado:</strong> 9:00 – 13:00</p>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <p>© {new Date().getFullYear()} Karma: Tu Refugio Emocional. Todos los derechos reservados.</p>
      </div>
    </footer>
  )
}
