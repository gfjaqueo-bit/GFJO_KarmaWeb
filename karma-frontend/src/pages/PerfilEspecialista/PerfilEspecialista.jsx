import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getById } from '../../services/especialistaService'
import {
  RiLinkedinLine, RiInstagramLine, RiTwitterLine,
  RiFacebookLine, RiGlobalLine, RiCalendarLine
} from 'react-icons/ri'
import '../../styles/perfil-especialista.scss'

const PLATAFORMA_ICONS = {
  LINKEDIN:  RiLinkedinLine,
  INSTAGRAM: RiInstagramLine,
  TWITTER:   RiTwitterLine,
  FACEBOOK:  RiFacebookLine,
  WEBSITE:   RiGlobalLine
}

export default function PerfilEspecialista() {
  const { id } = useParams()
  const [especialista, setEspecialista] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getById(id)
      .then((res) => setEspecialista(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <main className="page-content">
      <div className="loading-container"><div className="spinner" /></div>
    </main>
  )

  if (!especialista) return (
    <main className="page-content">
      <div className="empty-state"><p>Especialista no encontrado.</p></div>
    </main>
  )

  const nombre = especialista.usuario
    ? `${especialista.usuario.priNombreUsuario ?? ''} ${especialista.usuario.priApellidoUsuario ?? ''}`.trim() || 'Especialista'
    : 'Especialista'

  const foto = especialista.fotoUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre)}&background=6B8F71&color=fff&size=200`

  return (
    <main className="page-content">
      <section className="perfil-especialista section">
        <div className="container">
          <div className="perfil-especialista__layout">
            {/* Sidebar */}
            <aside className="perfil-especialista__sidebar">
              <img src={foto} alt={nombre} className="perfil-especialista__foto" />
              <h2 className="perfil-especialista__nombre">{nombre}</h2>
              <p className="perfil-especialista__titulo">{especialista.titulo}</p>
              {especialista.aniosExperiencia && (
                <p className="perfil-especialista__experiencia">
                  {especialista.aniosExperiencia} años de experiencia
                </p>
              )}

              {/* Redes sociales */}
              {especialista.redesSociales?.length > 0 && (
                <div className="perfil-especialista__redes">
                  {especialista.redesSociales.map((r) => {
                    const plataformaNombre = r.plataforma?.nombre ?? r.plataforma ?? ''
                    const Icon = PLATAFORMA_ICONS[plataformaNombre] || RiGlobalLine
                    return (
                      <a key={r.id} href={r.url} target="_blank" rel="noopener noreferrer" aria-label={plataformaNombre}>
                        <Icon />
                      </a>
                    )
                  })}
                </div>
              )}

              {/* Servicios */}
              {especialista.servicios?.length > 0 && (
                <div className="perfil-especialista__servicios">
                  <h4>Servicios</h4>
                  <ul className="perfil-especialista__servicios-lista">
                    {especialista.servicios.map((es) => (
                      <li key={es.id}>{es.servicio?.nombre}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="perfil-especialista__cta">
                <Link to={`/agendar?especialistaId=${especialista.id}`} className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  <RiCalendarLine /> Agendar sesión
                </Link>
              </div>
            </aside>

            {/* Contenido principal */}
            <div className="perfil-especialista__main">
              <h2 className="section-title">Sobre <span>mí</span></h2>
              {especialista.descripcionLarga
                ? especialista.descripcionLarga.split('\n').map((p, i) => <p key={i}>{p}</p>)
                : <p>{especialista.descripcionCorta || 'Especialista comprometido con el bienestar de sus pacientes.'}</p>
              }
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
