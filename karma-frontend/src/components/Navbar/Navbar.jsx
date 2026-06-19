import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { RiMenuLine, RiCloseLine, RiLeafLine } from 'react-icons/ri'
import './Navbar.scss'

export default function Navbar() {
  const { isAuthenticated, usuario, logout, hasRole } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
    setMenuOpen(false)
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <nav className="navbar">
      <div className="navbar__container">
        <Link to="/" className="navbar__logo" onClick={closeMenu}>
          <RiLeafLine className="navbar__logo-icon" />
          <span>Karma</span>
        </Link>

        <button
          className="navbar__burger"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Menú"
        >
          {menuOpen ? <RiCloseLine /> : <RiMenuLine />}
        </button>

        <div className={`navbar__menu ${menuOpen ? 'navbar__menu--open' : ''}`}>
          <ul className="navbar__links">
            <li><NavLink to="/" end onClick={closeMenu}>Inicio</NavLink></li>
            <li><NavLink to="/nosotros" onClick={closeMenu}>Nosotros</NavLink></li>
            <li><NavLink to="/servicios" onClick={closeMenu}>Servicios</NavLink></li>
            <li><NavLink to="/equipo" onClick={closeMenu}>Equipo</NavLink></li>
          </ul>

          <div className="navbar__auth">
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="navbar__btn navbar__btn--outline" onClick={closeMenu}>
                  Iniciar sesión
                </Link>
                <Link to="/registro" className="navbar__btn navbar__btn--primary" onClick={closeMenu}>
                  Registrarse
                </Link>
              </>
            ) : (
              <>
                {hasRole('PACIENTE') && (
                  <>
                    <NavLink to="/agendar" className="navbar__user-link" onClick={closeMenu}>Agendar</NavLink>
                    <NavLink to="/mis-sesiones" className="navbar__user-link" onClick={closeMenu}>Mis sesiones</NavLink>
                    <NavLink to="/mi-perfil" className="navbar__user-link" onClick={closeMenu}>Mi perfil</NavLink>
                  </>
                )}
                {hasRole('ESPECIALISTA') && (
                  <>
                    <NavLink to="/agenda" className="navbar__user-link" onClick={closeMenu}>Mi agenda</NavLink>
                    <NavLink to="/mis-pacientes" className="navbar__user-link" onClick={closeMenu}>Pacientes</NavLink>
                    <NavLink to="/dashboard" className="navbar__user-link" onClick={closeMenu}>Dashboard</NavLink>
                    <NavLink to="/mi-perfil-especialista" className="navbar__user-link" onClick={closeMenu}>Mi perfil</NavLink>
                  </>
                )}
                {hasRole('ADMIN') && (
                  <NavLink to="/admin" className="navbar__user-link" onClick={closeMenu}>Panel Admin</NavLink>
                )}
                <NavLink
                  to={hasRole('ESPECIALISTA') ? '/mi-perfil-especialista' : '/mi-perfil'}
                  className="navbar__user-link"
                  onClick={closeMenu}
                >
                  👤 {usuario?.nombre}
                </NavLink>
                <button className="navbar__btn navbar__btn--outline navbar__btn--sm" onClick={handleLogout}>
                  Salir
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
