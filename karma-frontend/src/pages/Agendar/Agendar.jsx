import { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getAll } from '../../services/especialistaService'
import { agendar } from '../../services/sesionService'
import { getBloquesByEspecialista, getEspecialistasDisponibles, getServerTime } from '../../services/agendaService'
import Modal from '../../components/Modal/Modal'
import TableFilters from '../../components/UI/TableFilters'
import { toast } from 'react-toastify'
import dayjs from 'dayjs'
import '../../styles/agendar.scss'
import '../../styles/admin.scss'

const DIAS_SEM = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

function formatPrecio(valor) {
  if (!valor) return null
  return `$${Number(valor).toLocaleString('es-CL')}`
}

function getMonday(d) {
  const day = d.day()
  const diff = day === 0 ? -6 : 1 - day
  return d.add(diff, 'day').startOf('day')
}

// Festivos chilenos fijos (MM-DD)
const FESTIVOS_CL = ['01-01','05-01','05-21','06-20','06-29','07-16','08-15','09-18','09-19','10-12','10-31','11-01','12-08','12-25']

function esDiaEspecial(d) {
  const dow = d.day() // 0=Dom, 6=Sáb
  return dow === 0 || dow === 6 || FESTIVOS_CL.includes(d.format('MM-DD'))
}

function ultimoHorarioHabil(d) {
  return esDiaEspecial(d) ? '16:00' : '21:00'
}

function EspecialistaCard({ e, seleccionado, onClick }) {
  const nombre = `${e.usuario?.priNombreUsuario ?? ''} ${e.usuario?.priApellidoUsuario ?? ''}`.trim()
  const foto   = e.fotoUrl && !e.fotoUrl.includes('placeholder')
    ? e.fotoUrl
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre)}&background=6B8F71&color=fff&size=80`

  const tieneFonasa    = !!(e.valorTerapiaIndividualFonasa || e.valorTerapiaFamiliarFonasa)
  const tieneIsapre   = !!(e.valorTerapiaIndividualIsapre || e.valorTerapiaFamiliarIsapre)
  const tieneParticular = !!(e.valorTerapiaIndividualParticular || e.valorTerapiaFamiliarParticular)
  const especialidades = [...new Set((e.servicios ?? []).map(s => s.servicio?.nombre).filter(Boolean))]

  return (
    <div
      className={`agendar-page__especialista-card ${seleccionado ? 'agendar-page__especialista-card--selected' : ''}`}
      onClick={onClick}
    >
      {seleccionado && <div className="agendar-page__esp-check">✓</div>}
      <img src={foto} alt={nombre} />
      <div className="agendar-page__especialista-card-info">
        <h4>{nombre}</h4>
        <p className="titulo">{e.titulo}</p>

        {especialidades.length > 0 && (
          <div className="esp-tags">
            {especialidades.slice(0, 2).map(esp => (
              <span key={esp} className="esp-tag">{esp}</span>
            ))}
            {especialidades.length > 2 && (
              <span className="esp-tag esp-tag--mas">+{especialidades.length - 2}</span>
            )}
          </div>
        )}

        <div className="esp-tarifas">
          {tieneFonasa && (
            <div className="tarifa-row">
              <span className="tarifa-badge tarifa-badge--fonasa">FONASA</span>
              <span className="tarifa-precio">
                Ind: {formatPrecio(e.valorTerapiaIndividualFonasa) ?? '—'}
                {e.valorTerapiaFamiliarFonasa && ` · Fam: ${formatPrecio(e.valorTerapiaFamiliarFonasa)}`}
              </span>
            </div>
          )}
          {tieneIsapre && (
            <div className="tarifa-row">
              <span className="tarifa-badge tarifa-badge--isapre">ISAPRE</span>
              <span className="tarifa-precio">
                Ind: {formatPrecio(e.valorTerapiaIndividualIsapre) ?? '—'}
                {e.valorTerapiaFamiliarIsapre && ` · Fam: ${formatPrecio(e.valorTerapiaFamiliarIsapre)}`}
              </span>
            </div>
          )}
          {tieneParticular && (
            <div className="tarifa-row">
              <span className="tarifa-badge tarifa-badge--particular">PARTICULAR</span>
              <span className="tarifa-precio">
                Ind: {formatPrecio(e.valorTerapiaIndividualParticular) ?? '—'}
                {e.valorTerapiaFamiliarParticular && ` · Fam: ${formatPrecio(e.valorTerapiaFamiliarParticular)}`}
              </span>
            </div>
          )}
          {!tieneFonasa && !tieneIsapre && !tieneParticular && (
            <span className="tarifa-particular">Sin tarifas configuradas</span>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Agendar() {
  const [searchParams] = useSearchParams()
  const preselId = searchParams.get('especialistaId')

  const [paso, setPaso] = useState(1)
  const [especialistas, setEspecialistas] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingBloques, setLoadingBloques] = useState(false)
  const [bloques, setBloques] = useState([])

  // ── Filtros paso 1 (compactos, single-select) ────────────────────────────────
  const [filtroBusqueda, setFiltroBusqueda]         = useState('')
  const [filtroSalud, setFiltroSalud]               = useState('')   // '' | 'FONASA' | 'ISAPRE'
  const [filtroEspecialidad, setFiltroEspecialidad] = useState('')   // '' | nombre servicio
  const [filtroFecha, setFiltroFecha]               = useState('')
  const [filtroHorario, setFiltroHorario]           = useState('')   // '' | 'MANANA' | 'MEDIODIA' | 'TARDE'
  const [idsDisponibles, setIdsDisponibles]         = useState(null)

  // ── Selecciones paso 2 ───────────────────────────────────────────────────────
  const [especialistaSeleccionado, setEspecialistaSeleccionado] = useState(null)
  const [servicioSeleccionado, setServicioSeleccionado]         = useState(null)
  const [tipoSesion, setTipoSesion]                             = useState('')
  const [tipoCobertura, setTipoCobertura]                       = useState('')
  const [fechaSeleccionada, setFechaSeleccionada]               = useState('')
  const [bloqueSeleccionado, setBloqueSeleccionado]             = useState(null)
  const [weekStart, setWeekStart]                               = useState(() => getMonday(dayjs()))
  const [notas, setNotas]                                       = useState('')

  const [agendando, setAgendando]       = useState(false)
  const [modalExito, setModalExito]     = useState(false)
  const [sesionCreada, setSesionCreada] = useState(null)

  // ── Hora del servidor ────────────────────────────────────────────────────────
  const [horaServidor, setHoraServidor] = useState(null)

  // Hora del servidor (al montar)
  useEffect(() => {
    getServerTime()
      .then(res => setHoraServidor(dayjs(res.data.serverTime)))
      .catch(() => setHoraServidor(dayjs()))
  }, [])

  // Cargar especialistas
  useEffect(() => {
    getAll()
      .then((res) => {
        setEspecialistas(res.data)
        if (preselId) {
          const found = res.data.find((e) => String(e.id) === preselId)
          if (found) { seleccionarEspecialista(found); setPaso(2) }
        }
      })
      .finally(() => setLoading(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselId])

  // Cargar bloques al entrar al paso 2
  useEffect(() => {
    if (paso !== 2 || !especialistaSeleccionado) return
    setLoadingBloques(true)
    getBloquesByEspecialista(especialistaSeleccionado.id)
      .then(res => setBloques(res.data))
      .catch(() => setBloques([]))
      .finally(() => setLoadingBloques(false))
  }, [paso, especialistaSeleccionado])

  // Filtro disponibilidad fecha/horario (paso 1)
  useEffect(() => {
    if (!filtroFecha && !filtroHorario) { setIdsDisponibles(null); return }
    getEspecialistasDisponibles(filtroFecha || null, filtroHorario || null)
      .then(res => setIdsDisponibles(res.data))
      .catch(() => setIdsDisponibles([]))
  }, [filtroFecha, filtroHorario])

  // ── Computed paso 1 ─────────────────────────────────────────────────────────
  const todasEspecialidades = useMemo(() => {
    const set = new Set()
    especialistas.forEach(e => (e.servicios ?? []).forEach(s => {
      if (s.servicio?.nombre) set.add(s.servicio.nombre)
    }))
    return [...set].sort()
  }, [especialistas])

  const especialistasFiltrados = useMemo(() => {
    return especialistas.filter(e => {
      const nombre = `${e.usuario?.priNombreUsuario ?? ''} ${e.usuario?.priApellidoUsuario ?? ''}`.trim().toLowerCase()
      if (filtroBusqueda && !nombre.includes(filtroBusqueda.toLowerCase())) return false
      if (filtroSalud === 'FONASA' && !e.valorTerapiaIndividualFonasa && !e.valorTerapiaFamiliarFonasa) return false
      if (filtroSalud === 'ISAPRE' && !e.valorTerapiaIndividualIsapre && !e.valorTerapiaFamiliarIsapre) return false
      if (filtroSalud === 'PARTICULAR' && !e.valorTerapiaIndividualParticular && !e.valorTerapiaFamiliarParticular) return false
      if (filtroEspecialidad) {
        const nombres = (e.servicios ?? []).map(s => s.servicio?.nombre)
        if (!nombres.includes(filtroEspecialidad)) return false
      }
      if (idsDisponibles !== null && !idsDisponibles.includes(e.id)) return false
      return true
    })
  }, [especialistas, filtroBusqueda, filtroSalud, filtroEspecialidad, idsDisponibles])

  const hayFiltrosActivos = filtroBusqueda || filtroSalud || filtroEspecialidad || filtroFecha || filtroHorario
  const limpiarFiltros = () => {
    setFiltroBusqueda(''); setFiltroSalud(''); setFiltroEspecialidad('')
    setFiltroFecha(''); setFiltroHorario(''); setIdsDisponibles(null)
  }

  // ── Regla +3 horas desde hora servidor ──────────────────────────────────────
  // hora mínima de inicio para bloques de hoy = horaServidor + 3 h
  const horaMinima = useMemo(() => {
    if (!horaServidor) return null
    return horaServidor.add(3, 'hour')
  }, [horaServidor])

  // fecha de hoy según el servidor
  const fechaHoyServidor = useMemo(() =>
    (horaServidor ?? dayjs()).format('YYYY-MM-DD'),
  [horaServidor])

  // ¿el último horario hábil de hoy ya quedó atrás de la hora mínima?
  const hoyNoDisponible = useMemo(() => {
    if (!horaServidor || !horaMinima) return false
    const ultimoStr = ultimoHorarioHabil(horaServidor)
    const [h, m] = ultimoStr.split(':').map(Number)
    const ultimoHoy = horaServidor.startOf('day').add(h, 'hour').add(m, 'minute')
    return !horaMinima.isBefore(ultimoHoy) // horaMinima >= ultimoHoy
  }, [horaServidor, horaMinima])

  // ── Computed paso 2 ─────────────────────────────────────────────────────────
  const bloquesFiltrados = useMemo(() => {
    if (!tipoSesion || !tipoCobertura) return []
    return bloques.filter(b => {
      const tipoOk = !b.tipoAtencion || b.tipoAtencion === tipoSesion
      let coberturaOk = true
      if (tipoCobertura === 'FONASA') coberturaOk = !!b.aceptaFonasa
      else if (tipoCobertura === 'ISAPRE') coberturaOk = !!b.aceptaIsapre
      else if (tipoCobertura === 'PARTICULAR') coberturaOk = !!b.aceptaParticular
      return tipoOk && coberturaOk
    })
  }, [bloques, tipoSesion, tipoCobertura])

  const fechasConBloques = useMemo(() => {
    const set = new Set()
    const horaMin = horaMinima ? horaMinima.format('HH:mm') : null
    bloquesFiltrados.forEach(b => {
      if (b.fecha === fechaHoyServidor && horaMin) {
        if (b.horaInicio >= horaMin) set.add(b.fecha)
      } else {
        set.add(b.fecha)
      }
    })
    return set
  }, [bloquesFiltrados, fechaHoyServidor, horaMinima])

  const bloquesDia = useMemo(() => {
    let lista = bloquesFiltrados.filter(b => b.fecha === fechaSeleccionada)
    if (fechaSeleccionada === fechaHoyServidor && horaMinima) {
      const horaMin = horaMinima.format('HH:mm')
      lista = lista.filter(b => b.horaInicio >= horaMin)
    }
    return lista
  }, [bloquesFiltrados, fechaSeleccionada, fechaHoyServidor, horaMinima])

  // Días de la semana actual (Lunes a Domingo)
  const weekDays = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => weekStart.add(i, 'day')),
    [weekStart]
  )

  const refDate = horaServidor ?? dayjs()
  const canGoPrev = weekStart.isAfter(refDate.startOf('day'))

  const precioConfirmacion = useMemo(() => {
    if (!especialistaSeleccionado || !tipoCobertura || !tipoSesion) return null
    const e = especialistaSeleccionado
    if (tipoCobertura === 'FONASA')
      return tipoSesion === 'FAMILIAR' ? e.valorTerapiaFamiliarFonasa : e.valorTerapiaIndividualFonasa
    if (tipoCobertura === 'ISAPRE')
      return tipoSesion === 'FAMILIAR' ? e.valorTerapiaFamiliarIsapre : e.valorTerapiaIndividualIsapre
    if (tipoCobertura === 'PARTICULAR')
      return tipoSesion === 'FAMILIAR' ? e.valorTerapiaFamiliarParticular : e.valorTerapiaIndividualParticular
    return null
  }, [especialistaSeleccionado, tipoCobertura, tipoSesion])

  const tieneFonasa    = !!(especialistaSeleccionado?.valorTerapiaIndividualFonasa || especialistaSeleccionado?.valorTerapiaFamiliarFonasa)
  const tieneIsapre   = !!(especialistaSeleccionado?.valorTerapiaIndividualIsapre || especialistaSeleccionado?.valorTerapiaFamiliarIsapre)
  const tieneParticular = !!(especialistaSeleccionado?.valorTerapiaIndividualParticular || especialistaSeleccionado?.valorTerapiaFamiliarParticular)

  // ── Acciones ─────────────────────────────────────────────────────────────────
  const seleccionarEspecialista = (e) => {
    if (especialistaSeleccionado?.id !== e.id) {
      setServicioSeleccionado(null)
      setTipoSesion('')
      setTipoCobertura('')
      setFechaSeleccionada('')
      setBloqueSeleccionado(null)
      setBloques([])
      setWeekStart(getMonday(dayjs()))
    }
    setEspecialistaSeleccionado(e)
  }

  const onCambiarFiltroConReset = (setter) => (val) => {
    setter(val)
    setFechaSeleccionada('')
    setBloqueSeleccionado(null)
  }

  const handleAgendar = async () => {
    if (!bloqueSeleccionado || !servicioSeleccionado) return
    setAgendando(true)
    try {
      const res = await agendar({
        bloqueHorarioId: bloqueSeleccionado.id,
        especialistaServicioId: servicioSeleccionado.id,
        tipoSesion,
        tipoCobertura,
        notas
      })
      setSesionCreada(res.data)
      setModalExito(true)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al agendar la sesión')
    } finally {
      setAgendando(false)
    }
  }

  const PASOS = ['Especialista', 'Servicio y Horario', 'Confirmar']
  const nombreEspecialista = especialistaSeleccionado
    ? `${especialistaSeleccionado.usuario?.priNombreUsuario ?? ''} ${especialistaSeleccionado.usuario?.priApellidoUsuario ?? ''}`.trim()
    : ''
  const fotoEsp = especialistaSeleccionado
    ? (especialistaSeleccionado.fotoUrl && !especialistaSeleccionado.fotoUrl.includes('placeholder')
        ? especialistaSeleccionado.fotoUrl
        : `https://ui-avatars.com/api/?name=${encodeURIComponent(nombreEspecialista)}&background=6B8F71&color=fff&size=80`)
    : ''

  const paso2Completo = servicioSeleccionado && tipoSesion && tipoCobertura && bloqueSeleccionado

  return (
    <main className="page-content">
      <div className="agendar-page section">
        <div className="container">
          <h1 className="section-title">Agendar <span>Sesión</span></h1>

          {/* Stepper */}
          <div className="agendar-page__stepper">
            {PASOS.map((label, i) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                <div className={`agendar-page__step ${paso === i + 1 ? 'agendar-page__step--active' : ''} ${paso > i + 1 ? 'agendar-page__step--completed' : ''}`}>
                  <div className="agendar-page__step-number">{paso > i + 1 ? '✓' : i + 1}</div>
                  <span className="agendar-page__step-label">{label}</span>
                </div>
                {i < PASOS.length - 1 && (
                  <div className={`agendar-page__connector ${paso > i + 1 ? 'agendar-page__connector--done' : ''}`} />
                )}
              </div>
            ))}
          </div>

          <div className="agendar-page__content">

            {/* ── PASO 1: Elegir especialista ── */}
            {paso === 1 && (
              <>
                <h2 className="agendar-page__step-title">Selecciona un especialista</h2>

                <TableFilters
                  busqueda={filtroBusqueda}
                  onBusqueda={setFiltroBusqueda}
                  placeholder="Buscar por nombre..."
                  filtros={[
                    {
                      value: filtroSalud,
                      onChange: setFiltroSalud,
                      opciones: [
                        { value: '', label: 'Tipo de salud' },
                        { value: 'FONASA', label: 'FONASA' },
                        { value: 'ISAPRE', label: 'ISAPRE' },
                        { value: 'PARTICULAR', label: 'Particular' },
                      ]
                    },
                    {
                      value: filtroEspecialidad,
                      onChange: setFiltroEspecialidad,
                      opciones: [
                        { value: '', label: 'Especialidad' },
                        ...todasEspecialidades.map(esp => ({ value: esp, label: esp }))
                      ]
                    },
                    {
                      value: filtroHorario,
                      onChange: setFiltroHorario,
                      opciones: [
                        { value: '', label: 'Horario' },
                        { value: 'MANANA', label: 'Mañana' },
                        { value: 'MEDIODIA', label: 'Mediodía' },
                        { value: 'TARDE', label: 'Tarde' },
                      ]
                    },
                    {
                      type: 'date',
                      value: filtroFecha,
                      onChange: setFiltroFecha,
                      min: dayjs().format('YYYY-MM-DD'),
                    }
                  ]}
                  onLimpiar={limpiarFiltros}
                  mostrarLimpiar={hayFiltrosActivos}
                />

                {loading ? <div className="loading-container"><div className="spinner" /></div> : (
                  <>
                    {especialistasFiltrados.length === 0 ? (
                      <p style={{ textAlign: 'center', color: '#7A6E68', padding: '2rem 0' }}>
                        No se encontraron especialistas con los filtros seleccionados.
                      </p>
                    ) : (
                      <div className="agendar-page__especialistas">
                        {especialistasFiltrados.map((e) => (
                          <EspecialistaCard
                            key={e.id} e={e}
                            seleccionado={especialistaSeleccionado?.id === e.id}
                            onClick={() => seleccionarEspecialista(e)}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}

                <div className="agendar-page__nav">
                  <span />
                  <button className="btn-primary" disabled={!especialistaSeleccionado} onClick={() => setPaso(2)}>
                    Continuar →
                  </button>
                </div>
              </>
            )}

            {/* ── PASO 2: Servicio, tipo de sesión/cobertura y calendario ── */}
            {paso === 2 && (
              <>
                <h2 className="agendar-page__step-title">Servicio y horario</h2>

                {/* Banner especialista */}
                <div className="agendar-page__esp-banner">
                  <img src={fotoEsp} alt={nombreEspecialista} />
                  <div className="agendar-page__esp-banner-info">
                    <p className="nombre">{nombreEspecialista}</p>
                    <p className="titulo">{especialistaSeleccionado?.titulo}</p>
                  </div>
                  <button className="btn-secondary btn--sm" onClick={() => setPaso(1)}>Cambiar</button>
                </div>

                {/* Selectores: servicio, tipo sesión, cobertura */}
                <div className="agendar-page__selects-paso2">
                  <div className="form-group">
                    <label>Servicio *</label>
                    <select
                      value={servicioSeleccionado?.id ?? ''}
                      onChange={e => {
                        const s = (especialistaSeleccionado?.servicios ?? []).find(es => es.id === Number(e.target.value))
                        setServicioSeleccionado(s ?? null)
                      }}
                    >
                      <option value="">— Selecciona un servicio —</option>
                      {(especialistaSeleccionado?.servicios ?? []).map(es => (
                        <option key={es.id} value={es.id}>{es.servicio?.nombre}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Tipo de sesión *</label>
                    <select value={tipoSesion} onChange={e => onCambiarFiltroConReset(setTipoSesion)(e.target.value)}>
                      <option value="">— Selecciona —</option>
                      <option value="INDIVIDUAL">Individual</option>
                      <option value="FAMILIAR">Familiar</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Cobertura *</label>
                    <select value={tipoCobertura} onChange={e => onCambiarFiltroConReset(setTipoCobertura)(e.target.value)}>
                      <option value="">— Selecciona —</option>
                      {tieneFonasa    && <option value="FONASA">FONASA</option>}
                      {tieneIsapre   && <option value="ISAPRE">ISAPRE</option>}
                      {tieneParticular && <option value="PARTICULAR">Particular</option>}
                    </select>
                  </div>
                </div>

                {/* Mini calendario semanal */}
                {tipoSesion && tipoCobertura && (
                  <div className="mini-cal">
                    <div className="mini-cal__header">
                      <button
                        className="mini-cal__nav"
                        disabled={!canGoPrev}
                        onClick={() => setWeekStart(prev => prev.subtract(7, 'day'))}
                      >‹</button>
                      <span className="mini-cal__mes">
                        {weekStart.format('MMMM')} {weekStart.format('YYYY')}
                      </span>
                      <button
                        className="mini-cal__nav"
                        onClick={() => setWeekStart(prev => prev.add(7, 'day'))}
                      >›</button>
                    </div>

                    {loadingBloques ? (
                      <p style={{ textAlign: 'center', padding: '1rem', color: '#7A6E68', fontSize: '0.88rem' }}>
                        Cargando disponibilidad...
                      </p>
                    ) : (
                      <div className="mini-cal__days">
                        {weekDays.map((day, idx) => {
                          const dateStr = day.format('YYYY-MM-DD')
                          const tieneBloque = fechasConBloques.has(dateStr)
                          const esPasado = day.isBefore(refDate.startOf('day'), 'day')
                          const esHoy = dateStr === fechaHoyServidor
                          // Deshabilitar hoy si el último horario hábil ya superó la hora mínima
                          const deshabilitadoHoy = esHoy && hoyNoDisponible
                          const esSeleccionado = fechaSeleccionada === dateStr
                          const bloqueado = !tieneBloque || esPasado || deshabilitadoHoy
                          return (
                            <button
                              key={dateStr}
                              disabled={bloqueado}
                              onClick={() => { setFechaSeleccionada(dateStr); setBloqueSeleccionado(null) }}
                              className={[
                                'mini-cal__day',
                                esSeleccionado ? 'mini-cal__day--selected' : '',
                                bloqueado ? 'mini-cal__day--disabled' : '',
                                esHoy ? 'mini-cal__day--hoy' : ''
                              ].join(' ')}
                            >
                              <span className="mini-cal__dow">{DIAS_SEM[idx]}</span>
                              <span className="mini-cal__num">{day.format('D')}</span>
                              {tieneBloque && !bloqueado && (
                                <span className="mini-cal__dot" />
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {/* Bloques del día seleccionado */}
                    {fechaSeleccionada && (
                      <div className="mini-cal__slots">
                        <p className="mini-cal__slots-titulo">
                          Horarios disponibles — {dayjs(fechaSeleccionada).format('dddd D [de] MMMM')}
                        </p>
                        {bloquesDia.length === 0 ? (
                          <p style={{ color: '#C0392B', fontSize: '0.85rem' }}>
                            No hay horarios disponibles para esta fecha con los filtros seleccionados.
                          </p>
                        ) : (
                          <div className="mini-cal__slots-grid">
                            {bloquesDia.map(b => {
                              const modalidad = b.modalidad === 'PRESENCIAL' ? 'Presencial'
                                : b.modalidad === 'ONLINE' ? 'Online'
                                : b.modalidad ? 'Amb.' : null
                              return (
                                <button
                                  key={b.id}
                                  onClick={() => setBloqueSeleccionado(b)}
                                  className={`mini-cal__slot ${bloqueSeleccionado?.id === b.id ? 'mini-cal__slot--selected' : ''}`}
                                >
                                  <span className="mini-cal__slot-hora">{b.horaInicio} – {b.horaFin}</span>
                                  {modalidad && <span className="mini-cal__slot-mod">{modalidad}</span>}
                                </button>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="agendar-page__nav">
                  <button className="btn-secondary" onClick={() => setPaso(1)}>← Volver</button>
                  <button className="btn-primary" disabled={!paso2Completo} onClick={() => setPaso(3)}>
                    Continuar →
                  </button>
                </div>
              </>
            )}

            {/* ── PASO 3: Confirmación ── */}
            {paso === 3 && (
              <>
                <h2 className="agendar-page__step-title">Confirmar sesión</h2>
                <div className="agendar-page__resumen">
                  <h3>Resumen de tu sesión</h3>
                  <div className="agendar-page__resumen-row">
                    <span className="label">Especialista</span>
                    <span className="value">{nombreEspecialista}</span>
                  </div>
                  <div className="agendar-page__resumen-row">
                    <span className="label">Servicio</span>
                    <span className="value">{servicioSeleccionado?.servicio?.nombre}</span>
                  </div>
                  <div className="agendar-page__resumen-row">
                    <span className="label">Tipo de sesión</span>
                    <span className="value">{tipoSesion === 'INDIVIDUAL' ? 'Individual' : 'Familiar'}</span>
                  </div>
                  <div className="agendar-page__resumen-row">
                    <span className="label">Cobertura</span>
                    <span className="value">{tipoCobertura}</span>
                  </div>
                  <div className="agendar-page__resumen-row">
                    <span className="label">Fecha</span>
                    <span className="value">
                      {bloqueSeleccionado?.fecha ? dayjs(bloqueSeleccionado.fecha).format('dddd D [de] MMMM YYYY') : '—'}
                    </span>
                  </div>
                  <div className="agendar-page__resumen-row">
                    <span className="label">Horario</span>
                    <span className="value">{bloqueSeleccionado?.horaInicio} — {bloqueSeleccionado?.horaFin}</span>
                  </div>
                  {precioConfirmacion != null ? (
                    <div className="agendar-page__resumen-row">
                      <span className="label">Valor de la sesión</span>
                      <span className="value" style={{ color: '#2C3E2D' }}>{formatPrecio(precioConfirmacion)}</span>
                    </div>
                  ) : tipoCobertura === 'PARTICULAR' && (
                    <div className="agendar-page__resumen-row">
                      <span className="label">Valor de la sesión</span>
                      <span className="value" style={{ color: '#7A6E68', fontStyle: 'italic' }}>A coordinar con el especialista</span>
                    </div>
                  )}
                </div>

                <div className="form-group" style={{ marginTop: 24 }}>
                  <label>Notas adicionales (opcional)</label>
                  <textarea
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Cuéntanos algo que quieras que el especialista sepa antes de tu sesión..."
                    rows={3}
                  />
                </div>

                <div className="agendar-page__nav">
                  <button className="btn-secondary" onClick={() => setPaso(2)}>← Volver</button>
                  <button className="btn-primary" onClick={handleAgendar} disabled={agendando}>
                    {agendando ? 'Agendando...' : '✓ Confirmar sesión'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal de éxito */}
      <Modal
        isOpen={modalExito}
        onClose={() => { setModalExito(false); window.location.href = '/mis-sesiones' }}
        title="¡Sesión agendada!"
      >
        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>✅</div>
          <p style={{ marginBottom: 16, color: '#3D3530' }}>
            Tu sesión ha sido agendada exitosamente. Recibirás un correo de confirmación en breve.
          </p>
          {sesionCreada && (
            <div style={{ background: '#EDE8E0', borderRadius: 8, padding: 16, textAlign: 'left' }}>
              <p><strong>Especialista:</strong> {nombreEspecialista}</p>
              <p><strong>Servicio:</strong> {servicioSeleccionado?.servicio?.nombre}</p>
              <p><strong>Fecha:</strong> {bloqueSeleccionado?.fecha}</p>
              <p><strong>Hora:</strong> {bloqueSeleccionado?.horaInicio} — {bloqueSeleccionado?.horaFin}</p>
            </div>
          )}
          <button
            className="btn-primary"
            style={{ marginTop: 24, width: '100%', justifyContent: 'center' }}
            onClick={() => { setModalExito(false); window.location.href = '/mis-sesiones' }}
          >
            Ver mis sesiones
          </button>
        </div>
      </Modal>
    </main>
  )
}
