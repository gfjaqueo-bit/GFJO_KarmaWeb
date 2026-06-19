import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getAll as getEspecialistas } from '../../services/especialistaService'
import { getAll as getServicios } from '../../services/servicioService'
import EspecialistaCard from '../../components/EspecialistaCard/EspecialistaCard'
import ServicioCard from '../../components/ServicioCard/ServicioCard'
import { RiArrowDownLine } from 'react-icons/ri'
import '../../styles/home.scss'

const TESTIMONIOS = [
  {
    id: 1,
    texto: 'Karma cambió completamente la dinámica de nuestra familia. Aprendimos a comunicarnos con respeto y amor.',
    autor: 'María González'
  },
  {
    id: 2,
    texto: 'El proceso de adopción fue menos angustiante gracias al acompañamiento profesional y empático del equipo.',
    autor: 'Familia Rodríguez'
  },
  {
    id: 3,
    texto: 'Mi relación de pareja encontró un nuevo equilibrio. Las herramientas que aprendimos son invaluables.',
    autor: 'Carlos y Ana Muñoz'
  }
]

const SERVICIOS_DESTACADOS = [
  { id: 1, nombre: 'Terapia Familiar', descripcion: 'Fortalece los vínculos y la comunicación en tu familia.', icono: 'familia', duracionMinutos: 60 },
  { id: 2, nombre: 'Terapia de Pareja', descripcion: 'Renueva la conexión y resuelve conflictos de manera sana.', icono: 'pareja', duracionMinutos: 60 },
  { id: 3, nombre: 'Acompañamiento en Adopción', descripcion: 'Guía experta en cada etapa del proceso de adopción.', icono: 'adopcion', duracionMinutos: 60 },
  { id: 4, nombre: 'Crianza Consciente', descripcion: 'Herramientas prácticas para una parentalidad con amor.', icono: 'crianza', duracionMinutos: 60 }
]

export default function Home() {
  const [especialistas, setEspecialistas] = useState([])
  const [servicios, setServicios] = useState(SERVICIOS_DESTACADOS)

  useEffect(() => {
    getEspecialistas()
      .then((res) => setEspecialistas(res.data.slice(0, 3)))
      .catch(() => {})

    getServicios()
      .then((res) => setServicios(res.data.slice(0, 4)))
      .catch(() => {})
  }, [])

  return (
    <main className="page-content">
      {/* Hero */}
      <section className="hero">
        <div className="hero__overlay" />
        <div className="hero__content">
          <span className="hero__badge">Centro de Salud Mental</span>
          <h1 className="hero__title">
            Karma:<br /><span>Tu Refugio Emocional</span>
          </h1>
          <p className="hero__subtitle">
            Un espacio de escucha, comprensión y crecimiento personal. Acompañamos a familias, parejas
            e individuos en su camino hacia el bienestar emocional.
          </p>
          <div className="hero__actions">
            <Link to="/agendar" className="hero__cta-primary">
              Agendar una sesión
            </Link>
            <Link to="/equipo" className="hero__cta-secondary">
              Conoce al equipo
            </Link>
          </div>
        </div>
        <div className="hero__scroll">
          <span>Descubrir más</span>
          <RiArrowDownLine />
        </div>
      </section>

      {/* Servicios destacados */}
      <section className="home-servicios section-alt">
        <div className="container">
          <div className="home-servicios__header">
            <h2 className="section-title">Nuestros <span>Servicios</span></h2>
            <p className="section-subtitle">
              Ofrecemos un espacio terapéutico seguro adaptado a las necesidades únicas de cada familia.
            </p>
          </div>
          <div className="home-servicios__grid">
            {servicios.map((s) => (
              <ServicioCard key={s.id} servicio={s} />
            ))}
          </div>
          <div className="text-center" style={{ marginTop: 40 }}>
            <Link to="/servicios" className="btn-secondary">Ver todos los servicios</Link>
          </div>
        </div>
      </section>

      {/* Sobre Karma */}
      <section className="home-sobre section">
        <div className="container">
          <div className="home-sobre__content">
            <h2 className="section-title">¿Quiénes <span>Somos</span>?</h2>
            <p>
              Karma es un centro de salud mental fundado con la convicción de que cada persona merece
              un espacio seguro donde sanar, crecer y reconectarse con su bienestar. Nuestro equipo de
              especialistas trabaja con dedicación, empatía y rigor profesional.
            </p>
            <p>
              Creemos en el poder transformador de las relaciones terapéuticas basadas en la confianza,
              el respeto y la escucha activa. Cada sesión es un paso hacia una vida más plena.
            </p>
            <Link to="/nosotros" className="btn-primary">Conoce nuestra historia</Link>
          </div>
          <div className="home-sobre__image">
            <div className="img-placeholder">
              Karma — Salud Mental
            </div>
          </div>
        </div>
      </section>

      {/* Equipo */}
      <section className="home-equipo section-alt">
        <div className="container">
          <div className="home-equipo__header">
            <h2 className="section-title">Nuestro <span>Equipo</span></h2>
            <p className="section-subtitle">
              Profesionales altamente calificados con vocación de servicio y años de experiencia.
            </p>
          </div>
          <div className="home-equipo__grid">
            {especialistas.length > 0
              ? especialistas.map((e) => <EspecialistaCard key={e.id} especialista={e} />)
              : [1, 2, 3].map((n) => (
                  <div key={n} className="especialista-card" style={{ minHeight: 320, background: '#EDE8E0' }} />
                ))
            }
          </div>
          <div className="home-equipo__footer">
            <Link to="/equipo" className="btn-secondary">Ver equipo completo</Link>
          </div>
        </div>
      </section>

      {/* Testimonios */}
      <section className="home-testimonios section">
        <div className="container">
          <div className="home-testimonios__header">
            <h2 className="section-title">Lo que dicen <span>nuestros pacientes</span></h2>
          </div>
          <div className="home-testimonios__grid">
            {TESTIMONIOS.map((t) => (
              <div key={t.id} className="testimonio-card">
                <div className="testimonio-card__quote">"</div>
                <p className="testimonio-card__text">{t.texto}</p>
                <p className="testimonio-card__author">— {t.autor}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="home-cta">
        <div className="container">
          <h2>Da el primer paso hacia tu bienestar</h2>
          <p>Un equipo de profesionales está listo para acompañarte en este camino.</p>
          <Link to="/agendar" className="btn-primary">Agendar mi primera sesión</Link>
        </div>
      </section>
    </main>
  )
}
