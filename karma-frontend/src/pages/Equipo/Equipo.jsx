import { useState, useEffect } from 'react'
import { getAll } from '../../services/especialistaService'
import EspecialistaCard from '../../components/EspecialistaCard/EspecialistaCard'
import HeroSection from '../../components/HeroSection/HeroSection'
import '../../styles/equipo.scss'

export default function Equipo() {
  const [especialistas, setEspecialistas] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtro, setFiltro] = useState('')

  useEffect(() => {
    getAll()
      .then((res) => setEspecialistas(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtrados = filtro
    ? especialistas.filter((e) =>
        e.servicios?.some((es) =>
          es.servicio?.nombre?.toLowerCase().includes(filtro.toLowerCase())
        )
      )
    : especialistas

  const serviciosUnicos = [...new Set(
    especialistas.flatMap((e) => e.servicios?.map((es) => es.servicio?.nombre).filter(Boolean) || [])
  )]

  return (
    <main className="page-content">
      <HeroSection
        titulo="Nuestro Equipo"
        subtitulo="Profesionales con vocación, experiencia y compromiso con tu bienestar"
      />

      <section className="equipo-page section">
        <div className="container">
          {serviciosUnicos.length > 0 && (
            <div className="equipo-page__filters">
              <label>Filtrar por especialidad:</label>
              <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
                <option value="">Todos</option>
                {serviciosUnicos.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          )}

          {loading ? (
            <div className="loading-container"><div className="spinner" /></div>
          ) : filtrados.length === 0 ? (
            <div className="empty-state">
              <p>No se encontraron especialistas.</p>
            </div>
          ) : (
            <div className="equipo-page__grid">
              {filtrados.map((e) => (
                <EspecialistaCard key={e.id} especialista={e} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
