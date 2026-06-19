import { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import { getBloquesByEspecialista } from '../../services/agendaService'
import PropTypes from 'prop-types'
import './BloqueHorarioSelector.scss'

function formatPrecio(v) {
  return v ? `$${Number(v).toLocaleString('es-CL')}` : null
}

export default function BloqueHorarioSelector({ especialistaId, onSelect, selectedBloqueId }) {
  const [bloques, setBloques] = useState([])
  const [fechaSeleccionada, setFechaSeleccionada] = useState(dayjs().format('YYYY-MM-DD'))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!especialistaId) return
    setLoading(true)
    getBloquesByEspecialista(especialistaId)
      .then((res) => setBloques(res.data))
      .catch(() => setBloques([]))
      .finally(() => setLoading(false))
  }, [especialistaId])

  const fechasDisponibles = [...new Set(bloques.map((b) => b.fecha))].sort()

  const bloquesDia = bloques.filter((b) => b.fecha === fechaSeleccionada)

  return (
    <div className="bloque-selector">
      <div className="bloque-selector__fecha">
        <label>Selecciona una fecha disponible</label>
        <div className="bloque-selector__fechas">
          {fechasDisponibles.length === 0 && !loading && (
            <p className="bloque-selector__empty">No hay fechas disponibles para este especialista.</p>
          )}
          {fechasDisponibles.map((f) => (
            <button
              key={f}
              className={`bloque-selector__fecha-btn ${f === fechaSeleccionada ? 'active' : ''}`}
              onClick={() => setFechaSeleccionada(f)}
            >
              <span className="dia">{dayjs(f).format('ddd')}</span>
              <span className="numero">{dayjs(f).format('D')}</span>
              <span className="mes">{dayjs(f).format('MMM')}</span>
            </button>
          ))}
        </div>
      </div>

      {fechaSeleccionada && (
        <div className="bloque-selector__horarios">
          <label>Horarios disponibles para {dayjs(fechaSeleccionada).format('dddd D [de] MMMM')}</label>
          {loading && <p>Cargando...</p>}
          {!loading && bloquesDia.length === 0 && (
            <p className="bloque-selector__empty">No hay horarios disponibles para esta fecha.</p>
          )}
          <div className="bloque-selector__grid">
            {bloquesDia.map((b) => {
              const activo = selectedBloqueId === b.id
              const fonasaInfo = b.aceptaFonasa && b.precioFonasa
                ? `FONASA ${formatPrecio(b.precioFonasa)}`
                : null
              const isapreInfo = b.aceptaIsapre && b.precioIsapre
                ? `ISAPRE ${formatPrecio(b.precioIsapre)}`
                : null
              const tipoLabel = b.tipoAtencion
                ? (b.tipoAtencion === 'INDIVIDUAL' ? 'Individual' : 'Familiar')
                : null
              const modalidadLabel = b.modalidad
                ? (b.modalidad === 'PRESENCIAL' ? 'Presencial' : b.modalidad === 'ONLINE' ? 'Online' : 'Presencial/Online')
                : null

              return (
                <button
                  key={b.id}
                  className={`bloque-selector__slot ${activo ? 'active' : ''}`}
                  onClick={() => onSelect(b)}
                >
                  <span className="bloque-hora">{b.horaInicio} – {b.horaFin}</span>
                  {tipoLabel && <span className="bloque-tipo">{tipoLabel}</span>}
                  {modalidadLabel && <span className="bloque-modalidad">{modalidadLabel}</span>}
                  {(fonasaInfo || isapreInfo) && (
                    <div className="bloque-salud">
                      {fonasaInfo && <span className="bloque-salud__tag bloque-salud__tag--fonasa">{fonasaInfo}</span>}
                      {isapreInfo && <span className="bloque-salud__tag bloque-salud__tag--isapre">{isapreInfo}</span>}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

BloqueHorarioSelector.propTypes = {
  especialistaId: PropTypes.number,
  onSelect: PropTypes.func.isRequired,
  selectedBloqueId: PropTypes.number
}
