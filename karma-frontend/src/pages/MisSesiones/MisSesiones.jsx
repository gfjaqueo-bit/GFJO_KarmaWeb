import { useState, useMemo } from 'react'
import dayjs from 'dayjs'
import { useSesiones } from '../../hooks/useSesiones'
import SesionCard from '../../components/SesionCard/SesionCard'
import TableFilters from '../../components/UI/TableFilters'
import '../../styles/mis-sesiones.scss'
import '../../styles/admin.scss'

const ESTADOS_PROXIMAS  = ['PENDIENTE', 'CONFIRMADA']
const ESTADOS_HISTORIAL = ['COMPLETADA', 'CANCELADA', 'CADUCADA']

function getMonday(d) {
  const day = d.day()
  const diff = day === 0 ? -6 : 1 - day
  return d.add(diff, 'day').startOf('day')
}

export default function MisSesiones() {
  const [tab, setTab] = useState('proximas')
  const { sesiones, setSesiones, loading } = useSesiones('paciente')

  // ── Próximas — navegación semanal ────────────────────────────────────────────
  const [semanaInicio, setSemanaInicio] = useState(() => getMonday(dayjs()))
  const semanaFin = semanaInicio.add(6, 'day')

  // ── Historial — filtros ───────────────────────────────────────────────────────
  const [filtroEsp,    setFiltroEsp]    = useState('')
  const [filtroEstado, setFiltroEstado] = useState('')
  const [filtroSrv,    setFiltroSrv]    = useState('')
  const [filtroDesde,  setFiltroDesde]  = useState('')
  const [filtroHasta,  setFiltroHasta]  = useState('')

  const proximas  = sesiones.filter((s) => ESTADOS_PROXIMAS.includes(s.estado))
  const historial = sesiones.filter((s) => ESTADOS_HISTORIAL.includes(s.estado))

  const handleCancelada = (id) => {
    setSesiones((prev) =>
      prev.map((s) => s.id === id ? { ...s, estado: 'CANCELADA' } : s)
    )
  }

  // ── Próximas filtradas por semana ─────────────────────────────────────────────
  const proximasSemana = useMemo(() => {
    return proximas.filter((s) => {
      const fecha = dayjs(s.bloqueHorario?.fecha)
      return (fecha.isSame(semanaInicio, 'day') || fecha.isAfter(semanaInicio))
          && (fecha.isSame(semanaFin, 'day')    || fecha.isBefore(semanaFin.add(1, 'day')))
    })
  }, [proximas, semanaInicio, semanaFin])

  // ── Opciones de filtros de historial ─────────────────────────────────────────
  const especialistasOpts = useMemo(() => {
    const set = new Set()
    historial.forEach((s) => {
      const n = `${s.especialista?.usuario?.priNombreUsuario ?? ''} ${s.especialista?.usuario?.priApellidoUsuario ?? ''}`.trim()
      if (n) set.add(n)
    })
    return [...set].sort()
  }, [historial])

  const serviciosOpts = useMemo(() => {
    const set = new Set()
    historial.forEach((s) => {
      const srv = s.especialistaServicio?.servicio?.nombre
      if (srv) set.add(srv)
    })
    return [...set].sort()
  }, [historial])

  // ── Historial filtrado ────────────────────────────────────────────────────────
  const historialFiltrado = useMemo(() => {
    return historial.filter((s) => {
      const nombreEsp = `${s.especialista?.usuario?.priNombreUsuario ?? ''} ${s.especialista?.usuario?.priApellidoUsuario ?? ''}`.trim()
      if (filtroEsp    && nombreEsp !== filtroEsp) return false
      if (filtroEstado && s.estado  !== filtroEstado) return false
      if (filtroSrv    && s.especialistaServicio?.servicio?.nombre !== filtroSrv) return false
      if (filtroDesde  && s.bloqueHorario?.fecha < filtroDesde) return false
      if (filtroHasta  && s.bloqueHorario?.fecha > filtroHasta) return false
      return true
    })
  }, [historial, filtroEsp, filtroEstado, filtroSrv, filtroDesde, filtroHasta])

  const hayFiltrosH = filtroEsp || filtroEstado || filtroSrv || filtroDesde || filtroHasta
  const limpiarFiltrosH = () => {
    setFiltroEsp(''); setFiltroEstado(''); setFiltroSrv('')
    setFiltroDesde(''); setFiltroHasta('')
  }

  return (
    <main className="page-content">
      <div className="mis-sesiones section">
        <div className="container">
          <h1 className="section-title">Mis <span>Sesiones</span></h1>

          <div className="mis-sesiones__tabs">
            <button
              className={`mis-sesiones__tab ${tab === 'proximas' ? 'mis-sesiones__tab--active' : ''}`}
              onClick={() => setTab('proximas')}
            >
              Próximas ({proximas.length})
            </button>
            <button
              className={`mis-sesiones__tab ${tab === 'historial' ? 'mis-sesiones__tab--active' : ''}`}
              onClick={() => setTab('historial')}
            >
              Historial ({historial.length})
            </button>
          </div>

          {loading ? (
            <div className="loading-container"><div className="spinner" /></div>
          ) : (
            <>
              {/* ── PRÓXIMAS ── */}
              {tab === 'proximas' && (
                <>
                  <div className="mis-sesiones__semana-nav">
                    <button
                      className="mis-sesiones__semana-btn"
                      onClick={() => setSemanaInicio((p) => p.subtract(7, 'day'))}
                    >
                      ‹
                    </button>
                    <span className="mis-sesiones__semana-label">
                      Semana {semanaInicio.format('DD/MM/YYYY')} a {semanaFin.format('DD/MM/YYYY')}
                    </span>
                    <button
                      className="mis-sesiones__semana-btn"
                      onClick={() => setSemanaInicio((p) => p.add(7, 'day'))}
                    >
                      ›
                    </button>
                  </div>

                  <div className="mis-sesiones__list">
                    {proximasSemana.length === 0 ? (
                      <div className="empty-state">
                        <p>No tienes sesiones esta semana.</p>
                      </div>
                    ) : (
                      proximasSemana.map((s) => (
                        <SesionCard
                          key={s.id}
                          sesion={s}
                          rol="PACIENTE"
                          onCancelada={handleCancelada}
                        />
                      ))
                    )}
                  </div>
                </>
              )}

              {/* ── HISTORIAL ── */}
              {tab === 'historial' && (
                <>
                  <TableFilters
                    filtros={[
                      {
                        value: filtroEsp,
                        onChange: setFiltroEsp,
                        opciones: [
                          { value: '', label: 'Todos los especialistas' },
                          ...especialistasOpts.map((e) => ({ value: e, label: e }))
                        ]
                      },
                      {
                        value: filtroEstado,
                        onChange: setFiltroEstado,
                        opciones: [
                          { value: '', label: 'Todos los estados' },
                          { value: 'COMPLETADA', label: 'Completadas' },
                          { value: 'CANCELADA',  label: 'Canceladas'  },
                          { value: 'CADUCADA',   label: 'Caducadas'   },
                        ]
                      },
                      {
                        value: filtroSrv,
                        onChange: setFiltroSrv,
                        opciones: [
                          { value: '', label: 'Todos los servicios' },
                          ...serviciosOpts.map((s) => ({ value: s, label: s }))
                        ]
                      },
                      {
                        type: 'date',
                        label: 'Fecha inicio',
                        value: filtroDesde,
                        max: filtroHasta || undefined,
                        onChange: (val) => {
                          setFiltroDesde(val)
                          if (filtroHasta && val > filtroHasta) setFiltroHasta('')
                        },
                      },
                      {
                        type: 'date',
                        label: 'Fecha término',
                        value: filtroHasta,
                        min: filtroDesde || undefined,
                        onChange: setFiltroHasta,
                      },
                    ]}
                    onLimpiar={limpiarFiltrosH}
                    mostrarLimpiar={!!hayFiltrosH}
                  />

                  <div className="mis-sesiones__list">
                    {historialFiltrado.length === 0 ? (
                      <div className="empty-state">
                        <p>{hayFiltrosH ? 'No hay sesiones con los filtros seleccionados.' : 'No hay sesiones en el historial.'}</p>
                      </div>
                    ) : (
                      historialFiltrado.map((s) => (
                        <SesionCard
                          key={s.id}
                          sesion={s}
                          rol="PACIENTE"
                          onCancelada={handleCancelada}
                        />
                      ))
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  )
}
