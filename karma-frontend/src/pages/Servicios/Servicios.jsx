import { useState, useEffect } from 'react'
import { getAll } from '../../services/servicioService'
import ServicioCard from '../../components/ServicioCard/ServicioCard'
import HeroSection from '../../components/HeroSection/HeroSection'
import '../../styles/servicios.scss'

export default function Servicios() {
  const [servicios, setServicios] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAll()
      .then((res) => setServicios(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="page-content">
      <HeroSection
        titulo="Nuestros Servicios"
        subtitulo="Programas terapéuticos diseñados para el bienestar de tu familia"
      />

      <section className="servicios-page section">
        <div className="container">
          <div className="servicios-page__header">
            <h2 className="section-title">¿En qué podemos <span>ayudarte</span>?</h2>
            <p className="section-subtitle">
              Cada servicio está diseñado con rigor profesional y adaptado a las necesidades únicas de cada familia.
            </p>
          </div>

          {loading ? (
            <div className="loading-container"><div className="spinner" /></div>
          ) : servicios.length === 0 ? (
            <div className="empty-state">
              <p>No hay servicios disponibles en este momento.</p>
            </div>
          ) : (
            <div className="servicios-page__grid">
              {servicios.map((s) => (
                <ServicioCard key={s.id} servicio={s} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
