import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  getMisBloques,
  createBloque,
  updateBloque,
  deleteBloque,
} from '../../services/agendaService'
import { getMiPerfil } from '../../services/especialistaService'
import { getMisPacientes } from '../../services/sesionService'
import Modal from '../../components/Modal/Modal'
import NuevoBloqueWizard from './NuevoBloqueWizard'
import { toast } from 'react-toastify'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore'
import { getHorarioCentro, esDiaNoLaboral } from '../../validators/horarioValidators'
import '../../styles/mi-agenda.scss'

dayjs.extend(isSameOrBefore)
dayjs.locale('es')

// ── Constantes ────────────────────────────────────────────────────────────────

const ESTADO_COLOR = { LIBRE: 'libre', BLOQUEADO: 'bloqueado', OCUPADO: 'ocupado', NO_AGENDADO: 'bloqueado' }
const DIAS_SEMANA  = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const HORAS_GRID   = Array.from({ length: 29 }, (_, i) => {
  const min = 7 * 60 + i * 30
  const h   = Math.floor(min / 60)
  const m   = min % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}) // 07:00 → 21:00 en pasos de 30 min

// ── Utilidades locales ─────────────────────────────────────────────────────────

function horaAMin(hora) {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + m
}

function calcTop(horaInicio) {
  return ((horaAMin(horaInicio) - 7 * 60) / 30) * 48
}

function calcHeight(horaInicio, horaFin) {
  return Math.max(((horaAMin(horaFin) - horaAMin(horaInicio)) / 30) * 48, 24)
}

function formatHora(h) {
  return h.slice(0, 5)
}

function labelEstado(b) {
  const parts = []
  if (b.modalidad) parts.push(b.modalidad === 'PRESENCIAL' ? 'Presencial' : b.modalidad === 'ONLINE' ? 'Online' : 'Ambas')
  if (b.aceptaFonasa) parts.push('FONASA')
  if (b.aceptaIsapre) parts.push('ISAPRE')
  return parts.join(' · ')
}

// ── Vista: Mes ─────────────────────────────────────────────────────────────────

function VistaMes({ mesActual, bloques, diaSeleccionado, setDiaSeleccionado, onCeldaClick }) {
  const primerDia  = mesActual.day() === 0 ? 6 : mesActual.day() - 1
  const diasEnMes  = mesActual.daysInMonth()
  const celdas     = []
  for (let i = 0; i < primerDia; i++) celdas.push(null)
  for (let d = 1; d <= diasEnMes; d++) celdas.push(mesActual.date(d))

  return (
    <>
      <div className="mi-agenda__semana-header">
        {DIAS_SEMANA.map((d) => <span key={d}>{d}</span>)}
      </div>
      <div className="mi-agenda__grid">
        {celdas.map((dia, i) => {
          if (!dia) return <div key={`e-${i}`} className="mi-agenda__celda mi-agenda__celda--vacia" />
          const fechaStr   = dia.format('YYYY-MM-DD')
          const bloquesHoy = bloques.filter((b) => b.fecha === fechaStr)
          const esHoy      = dia.isSame(dayjs(), 'day')
          const selec      = diaSeleccionado && dia.isSame(diaSeleccionado, 'day')
          const noLaboral  = esDiaNoLaboral(fechaStr)
          return (
            <div
              key={fechaStr}
              className={[
                'mi-agenda__celda',
                esHoy     ? 'mi-agenda__celda--hoy'      : '',
                selec     ? 'mi-agenda__celda--seleccionada' : '',
                noLaboral ? 'mi-agenda__celda--no-lab'   : '',
              ].join(' ')}
              onClick={() => { setDiaSeleccionado(dia); onCeldaClick(dia) }}
            >
              <span className="mi-agenda__dia-num">{dia.date()}</span>
              <div className="mi-agenda__chips">
                {bloquesHoy.slice(0, 3).map((b) => (
                  <span key={b.id} className={`mi-agenda__chip mi-agenda__chip--${ESTADO_COLOR[b.estado]}`} />
                ))}
                {bloquesHoy.length > 3 && (
                  <span className="mi-agenda__chip-mas">+{bloquesHoy.length - 3}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

// ── Vista: Semana ──────────────────────────────────────────────────────────────

function VistaSemana({ semanaInicio, bloques, diaSeleccionado, setDiaSeleccionado }) {
  const dias = Array.from({ length: 7 }, (_, i) => semanaInicio.add(i, 'day'))

  return (
    <div className="semana-grid">
      {/* Cabeceras */}
      <div className="semana-grid__header">
        <div className="semana-grid__time-col" />
        {dias.map((dia) => {
          const esHoy   = dia.isSame(dayjs(), 'day')
          const selec   = diaSeleccionado && dia.isSame(diaSeleccionado, 'day')
          const noLab   = esDiaNoLaboral(dia.format('YYYY-MM-DD'))
          return (
            <div
              key={dia.format('YYYY-MM-DD')}
              className={['semana-grid__dia-header', esHoy ? 'hoy' : '', selec ? 'seleccionado' : '', noLab ? 'no-lab' : ''].join(' ')}
              onClick={() => setDiaSeleccionado(dia)}
            >
              <span className="semana-dia-nombre">{dia.format('ddd')}</span>
              <span className="semana-dia-num">{dia.date()}</span>
            </div>
          )
        })}
      </div>

      {/* Cuerpo con grilla de tiempo */}
      <div className="semana-grid__body">
        {/* Columna de horas */}
        <div className="semana-grid__time-col">
          {HORAS_GRID.filter((_, i) => i % 2 === 0).map((h) => (
            <div key={h} className="semana-grid__hora-label">{h}</div>
          ))}
        </div>

        {/* Columnas de días */}
        {dias.map((dia) => {
          const fechaStr   = dia.format('YYYY-MM-DD')
          const bloquesHoy = bloques.filter((b) => b.fecha === fechaStr)
          const noLab      = esDiaNoLaboral(fechaStr)
          return (
            <div key={fechaStr} className={`semana-grid__col ${noLab ? 'semana-grid__col--no-lab' : ''}`}>
              {/* Líneas de hora */}
              {HORAS_GRID.map((h, i) => (
                <div key={h} className={`semana-grid__linea ${i % 2 === 0 ? 'semana-grid__linea--hora' : ''}`} />
              ))}
              {/* Bloques */}
              {bloquesHoy.map((b) => {
                if (!b.horaInicio || !b.horaFin) return null
                const top    = calcTop(b.horaInicio)
                const height = calcHeight(b.horaInicio, b.horaFin)
                return (
                  <div
                    key={b.id}
                    className={`semana-bloque semana-bloque--${ESTADO_COLOR[b.estado]}`}
                    style={{ top, height }}
                    title={`${b.horaInicio}–${b.horaFin} · ${b.estado}`}
                  >
                    <span className="semana-bloque__hora">{formatHora(b.horaInicio)}</span>
                    {height > 36 && <span className="semana-bloque__extra">{b.estado}</span>}
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Vista: Día ─────────────────────────────────────────────────────────────────

function VistaDia({ dia, bloques, sesionesPorBloqueId = {} }) {
  const fechaStr   = dia.format('YYYY-MM-DD')
  const bloquesHoy = bloques
    .filter((b) => b.fecha === fechaStr)
    .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))
  const horario    = getHorarioCentro(fechaStr)
  const noLab      = esDiaNoLaboral(fechaStr)

  return (
    <div className="dia-grid">
      <div className="dia-grid__info">
        <strong>{dia.format('dddd D [de] MMMM YYYY')}</strong>
        <span className={`dia-grid__horario ${noLab ? 'dia-grid__horario--nolaboral' : ''}`}>
          Horario del centro: {horario.inicio} – {horario.fin}
          {noLab ? ' (fin de semana / festivo)' : ''}
        </span>
      </div>

      <div className="dia-grid__body">
        <div className="dia-grid__time-col">
          {HORAS_GRID.filter((_, i) => i % 2 === 0).map((h) => (
            <div key={h} className="dia-grid__hora-label">{h}</div>
          ))}
        </div>
        <div className="dia-grid__col">
          {HORAS_GRID.map((h, i) => (
            <div key={h} className={`dia-grid__linea ${i % 2 === 0 ? 'dia-grid__linea--hora' : ''}`} />
          ))}
          {bloquesHoy.map((b) => {
            if (!b.horaInicio || !b.horaFin) return null
            const top    = calcTop(b.horaInicio)
            const height = calcHeight(b.horaInicio, b.horaFin)
            const sesion = b.estado === 'OCUPADO' ? sesionesPorBloqueId[b.id] : null
            const pacienteNombre = sesion
              ? `${sesion.paciente?.priNombreUsuario || ''} ${sesion.paciente?.priApellidoUsuario || ''}`.trim()
              : null
            const servicioNombre = sesion?.especialistaServicio?.servicio?.nombre || null
            return (
              <div
                key={b.id}
                className={`dia-bloque dia-bloque--${ESTADO_COLOR[b.estado]}`}
                style={{ top, height }}
              >
                <span className="dia-bloque__hora">{formatHora(b.horaInicio)} – {formatHora(b.horaFin)}</span>
                <span className="dia-bloque__estado">{b.estado}</span>
                {pacienteNombre && <span className="dia-bloque__paciente">{pacienteNombre}</span>}
                {servicioNombre && <span className="dia-bloque__meta">{servicioNombre}</span>}
                {!pacienteNombre && labelEstado(b) && <span className="dia-bloque__meta">{labelEstado(b)}</span>}
              </div>
            )
          })}
          {bloquesHoy.length === 0 && (
            <div className="dia-grid__vacio">Sin bloques programados</div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Panel lateral del día ──────────────────────────────────────────────────────

function PanelDia({ dia, bloques, sesionesPorBloqueId = {}, onAbrirWizard, onEditar, onEliminar }) {
  if (!dia) return (
    <div className="mi-agenda__panel">
      <p className="mi-agenda__panel-vacio">Selecciona un día para ver sus bloques</p>
    </div>
  )

  const fechaStr       = dia.format('YYYY-MM-DD')
  const bloquesDelDia  = bloques
    .filter((b) => b.fecha === fechaStr)
    .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))

  return (
    <div className="mi-agenda__panel">
      <div className="mi-agenda__panel-header">
        <h3>{dia.format('dddd D [de] MMMM')}</h3>
        <button className="btn-secondary btn--sm" onClick={() => onAbrirWizard(dia)}>
          + Bloque
        </button>
      </div>

      {bloquesDelDia.length === 0 ? (
        <p className="mi-agenda__panel-vacio">Sin bloques para este día</p>
      ) : bloquesDelDia.map((b) => {
        const sesion = b.estado === 'OCUPADO' ? sesionesPorBloqueId[b.id] : null
        const pacienteNombre = sesion
          ? `${sesion.paciente?.priNombreUsuario || ''} ${sesion.paciente?.priApellidoUsuario || ''}`.trim()
          : null
        const servicioNombre = sesion?.especialistaServicio?.servicio?.nombre || null
        return (
          <div key={b.id} className={`mi-agenda__bloque mi-agenda__bloque--${ESTADO_COLOR[b.estado]}`}>
            <div className="mi-agenda__bloque-info">
              <span className="hora">{formatHora(b.horaInicio)} — {formatHora(b.horaFin)}</span>
              <span className={`badge badge--${ESTADO_COLOR[b.estado]}`}>{b.estado}</span>
            </div>
            {pacienteNombre && (
              <span className="mi-agenda__bloque-paciente">{pacienteNombre}</span>
            )}
            {servicioNombre && (
              <span className="mi-agenda__bloque-meta">{servicioNombre}</span>
            )}
            {!pacienteNombre && labelEstado(b) && (
              <span className="mi-agenda__bloque-meta">{labelEstado(b)}</span>
            )}
            {(b.estado === 'LIBRE' || b.estado === 'BLOQUEADO') && (
              <div className="mi-agenda__bloque-actions">
                <button onClick={() => onEditar(b)}>Editar</button>
                <button className="eliminar" onClick={() => onEliminar(b.id)}>Eliminar</button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Componente principal ───────────────────────────────────────────────────────

export default function MiAgenda() {
  const [vista, setVista]                   = useState('mes')
  const [fechaNav, setFechaNav]             = useState(dayjs().startOf('month'))
  const [bloques, setBloques]               = useState([])
  const [loading, setLoading]               = useState(true)
  const [diaSeleccionado, setDiaSeleccionado] = useState(null)
  const [guardando, setGuardando]           = useState(false)
  const [miPerfil, setMiPerfil]             = useState(null)

  // Wizard
  const [sesiones, setSesiones]             = useState([])
  const [wizardOpen, setWizardOpen]               = useState(false)
  const [wizardFechaInicial, setWizardFechaInicial] = useState('')

  // Modal editar
  const [bloqueEditando, setBloqueEditando] = useState(null)

  const cargar = useCallback(() => {
    setLoading(true)
    getMisBloques()
      .then((r) => setBloques(r.data))
      .catch(() => toast.error('Error al cargar la agenda'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { cargar() }, [cargar])

  useEffect(() => {
    getMiPerfil()
      .then((r) => setMiPerfil(r.data))
      .catch(() => {})
  }, [])

  useEffect(() => {
    getMisPacientes()
      .then((r) => setSesiones(r.data))
      .catch(() => {})
  }, [])

  const sesionesPorBloqueId = useMemo(() => {
    const map = {}
    sesiones.forEach((s) => {
      if (s.bloqueHorario?.id) map[s.bloqueHorario.id] = s
    })
    return map
  }, [sesiones])

  const tieneFonasa = !!(miPerfil?.valorTerapiaIndividualFonasa || miPerfil?.valorTerapiaFamiliarFonasa)
  const tieneIsapre = !!(miPerfil?.valorTerapiaIndividualIsapre || miPerfil?.valorTerapiaFamiliarIsapre)

  // ── Navegación ───────────────────────────────────────────────────────────────

  const labelNav = useMemo(() => {
    if (vista === 'mes')    return fechaNav.format('MMMM YYYY')
    if (vista === 'semana') {
      const fin = fechaNav.add(6, 'day')
      return `${fechaNav.format('D MMM')} – ${fin.format('D MMM YYYY')}`
    }
    return fechaNav.format('dddd D [de] MMMM YYYY')
  }, [vista, fechaNav])

  const navAnterior = () => {
    if (vista === 'mes')    setFechaNav((d) => d.subtract(1, 'month'))
    if (vista === 'semana') setFechaNav((d) => d.subtract(1, 'week'))
    if (vista === 'dia')    setFechaNav((d) => d.subtract(1, 'day'))
  }
  const navSiguiente = () => {
    if (vista === 'mes')    setFechaNav((d) => d.add(1, 'month'))
    if (vista === 'semana') setFechaNav((d) => d.add(1, 'week'))
    if (vista === 'dia')    setFechaNav((d) => d.add(1, 'day'))
  }
  const navAnioAnterior = () => setFechaNav((d) => d.subtract(1, 'year'))
  const navAnioSiguiente = () => setFechaNav((d) => d.add(1, 'year'))
  const irHoy = () => {
    const hoy = dayjs()
    if (vista === 'mes')    setFechaNav(hoy.startOf('month'))
    if (vista === 'semana') setFechaNav(hoy.startOf('week').add(1, 'day'))
    if (vista === 'dia')    setFechaNav(hoy)
    setDiaSeleccionado(hoy)
  }

  const cambiarVista = (v) => {
    setVista(v)
    const hoy = diaSeleccionado || dayjs()
    if (v === 'mes')    setFechaNav(hoy.startOf('month'))
    if (v === 'semana') setFechaNav(hoy.startOf('week').add(1, 'day'))
    if (v === 'dia')    setFechaNav(hoy)
  }

  const semanaInicio = useMemo(() => {
    if (vista === 'semana') return fechaNav
    const hoy = diaSeleccionado || dayjs()
    const dow = hoy.day()
    return hoy.subtract(dow === 0 ? 6 : dow - 1, 'day')
  }, [vista, fechaNav, diaSeleccionado])

  // ── Abrir wizard con fecha pre-seleccionada ──────────────────────────────────

  const abrirWizardDesdeCalendario = (dia) => {
    setDiaSeleccionado(dia)
    setWizardFechaInicial(dia.format('YYYY-MM-DD'))
    setWizardOpen(true)
  }

  const abrirWizardNuevo = () => {
    setWizardFechaInicial('')
    setWizardOpen(true)
  }

  // ── Crear bloques desde wizard ───────────────────────────────────────────────

  const handleCrearWizard = async (bloquesList) => {
    setGuardando(true)
    try {
      await Promise.all(
        bloquesList.map((b) =>
          createBloque({
            fecha:        b.fecha,
            horaInicio:   b.horaInicio,
            horaFin:      b.horaFin,
            estado:       b.estado,
            modalidad:    b.modalidad,
            tipoAtencion: b.tipoAtencion,
            aceptaFonasa: b.aceptaFonasa,
            precioFonasa: b.precioFonasa,
            aceptaIsapre: b.aceptaIsapre,
            precioIsapre: b.precioIsapre,
          })
        )
      )
      const total = bloquesList.length
      toast.success(total === 1 ? 'Bloque creado' : `${total} bloques creados`)
      setWizardOpen(false)
      cargar()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al crear el bloque')
    } finally {
      setGuardando(false)
    }
  }

  // ── Editar bloque ────────────────────────────────────────────────────────────

  const handleEditarBloque = async () => {
    if (!bloqueEditando) return
    setGuardando(true)
    try {
      await updateBloque(bloqueEditando.id, {
        fecha:        bloqueEditando.fecha,
        horaInicio:   bloqueEditando.horaInicio,
        horaFin:      bloqueEditando.horaFin,
        estado:       bloqueEditando.estado,
        modalidad:    bloqueEditando.modalidad,
        tipoAtencion: bloqueEditando.tipoAtencion,
        aceptaFonasa: bloqueEditando.aceptaFonasa,
        precioFonasa: bloqueEditando.precioFonasa,
        aceptaIsapre: bloqueEditando.aceptaIsapre,
        precioIsapre: bloqueEditando.precioIsapre,
      })
      toast.success('Bloque actualizado')
      setBloqueEditando(null)
      cargar()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al actualizar')
    } finally {
      setGuardando(false)
    }
  }

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar este bloque?')) return
    try {
      await deleteBloque(id)
      toast.success('Bloque eliminado')
      cargar()
    } catch (err) {
      toast.error(err.response?.data?.error || 'No se puede eliminar')
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────────

  return (
    <main className="page-content">
      <div className="mi-agenda section">
        <div className="container">

          {/* ── Encabezado ─────────────────────────────────────────────────── */}
          <div className="mi-agenda__header">
            <h1 className="section-title">Mi <span>Agenda</span></h1>
            <div className="mi-agenda__acciones">
              <div className="vista-tabs">
                {['mes', 'semana', 'dia'].map((v) => (
                  <button
                    key={v}
                    className={`vista-tab ${vista === v ? 'vista-tab--activo' : ''}`}
                    onClick={() => cambiarVista(v)}
                  >
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </button>
                ))}
              </div>
              <button className="btn-primary" onClick={abrirWizardNuevo}>
                + Nuevo bloque (día)
              </button>
            </div>
          </div>

          {/* ── Navegación ─────────────────────────────────────────────────── */}
          {vista === 'mes' ? (
            <div className="mi-agenda__nav mi-agenda__nav--mes">
              <button className="btn-hoy" onClick={irHoy}>Hoy</button>
              <div className="dashboard__year-nav">
                <button onClick={navAnterior} aria-label="Mes anterior">&#8249;</button>
                <span className="mi-agenda__nav-mes-label">{fechaNav.format('MMMM')}</span>
                <button onClick={navSiguiente} aria-label="Mes siguiente">&#8250;</button>
              </div>
              <div className="dashboard__year-nav">
                <button onClick={navAnioAnterior} aria-label="Año anterior">&#8249;</button>
                <span>{fechaNav.year()}</span>
                <button onClick={navAnioSiguiente} aria-label="Año siguiente">&#8250;</button>
              </div>
            </div>
          ) : (
            <div className="mi-agenda__nav">
              <button onClick={navAnterior}>&#8249;</button>
              <button className="btn-hoy" onClick={irHoy}>Hoy</button>
              <span className="mi-agenda__mes">{labelNav}</span>
              <button onClick={navSiguiente}>&#8250;</button>
            </div>
          )}

          {/* ── Cuerpo ─────────────────────────────────────────────────────── */}
          {loading ? (
            <div className="loading-overlay"><div className="spinner" /></div>
          ) : (
            <>
              {/* Vista Mes */}
              {vista === 'mes' && (
                <div className="mi-agenda__body">
                  <div className="mi-agenda__calendario">
                    <VistaMes
                      mesActual={fechaNav}
                      bloques={bloques}
                      diaSeleccionado={diaSeleccionado}
                      setDiaSeleccionado={setDiaSeleccionado}
                      onCeldaClick={(dia) => setDiaSeleccionado(dia)}
                    />
                    <div className="mi-agenda__leyenda">
                      <span><i className="mi-agenda__chip mi-agenda__chip--libre" /> Libre</span>
                      <span><i className="mi-agenda__chip mi-agenda__chip--bloqueado" /> Bloqueado</span>
                      <span><i className="mi-agenda__chip mi-agenda__chip--ocupado" /> Ocupado</span>
                    </div>
                  </div>

                  <PanelDia
                    dia={diaSeleccionado}
                    bloques={bloques}
                    sesionesPorBloqueId={sesionesPorBloqueId}
                    onAbrirWizard={abrirWizardDesdeCalendario}
                    onEditar={setBloqueEditando}
                    onEliminar={handleEliminar}
                  />
                </div>
              )}

              {/* Vista Semana */}
              {vista === 'semana' && (
                <div className="mi-agenda__body mi-agenda__body--semana">
                  <div className="mi-agenda__calendario mi-agenda__calendario--semana">
                    <VistaSemana
                      semanaInicio={semanaInicio}
                      bloques={bloques}
                      diaSeleccionado={diaSeleccionado}
                      setDiaSeleccionado={setDiaSeleccionado}
                    />
                  </div>
                  <PanelDia
                    dia={diaSeleccionado}
                    bloques={bloques}
                    sesionesPorBloqueId={sesionesPorBloqueId}
                    onAbrirWizard={abrirWizardDesdeCalendario}
                    onEditar={setBloqueEditando}
                    onEliminar={handleEliminar}
                  />
                </div>
              )}

              {/* Vista Día */}
              {vista === 'dia' && (
                <div className="mi-agenda__body mi-agenda__body--dia">
                  <VistaDia dia={fechaNav} bloques={bloques} sesionesPorBloqueId={sesionesPorBloqueId} />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Wizard: Nuevo bloque (día) ───────────────────────────────────────── */}
      <NuevoBloqueWizard
        isOpen={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onCrear={handleCrearWizard}
        guardando={guardando}
        fechaInicial={wizardFechaInicial}
        especialistaTarifa={miPerfil}
      />

      {/* ── Modal: Editar bloque ─────────────────────────────────────────────── */}
      <Modal isOpen={!!bloqueEditando} onClose={() => setBloqueEditando(null)} title="Editar bloque" size="md">
        {bloqueEditando && (
          <div className="modal-form">
            <div className="form-group">
              <label>Fecha</label>
              <input
                type="date"
                value={bloqueEditando.fecha}
                onChange={(e) => setBloqueEditando((p) => ({ ...p, fecha: e.target.value }))}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Hora inicio</label>
                <input type="time" value={bloqueEditando.horaInicio}
                  onChange={(e) => setBloqueEditando((p) => ({ ...p, horaInicio: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Hora fin</label>
                <input type="time" value={bloqueEditando.horaFin}
                  onChange={(e) => setBloqueEditando((p) => ({ ...p, horaFin: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label>Estado</label>
              <select value={bloqueEditando.estado}
                onChange={(e) => setBloqueEditando((p) => ({ ...p, estado: e.target.value }))}>
                <option value="LIBRE">LIBRE</option>
                <option value="BLOQUEADO">BLOQUEADO</option>
              </select>
            </div>
            {bloqueEditando.estado !== 'BLOQUEADO' && (
              <>
                <div className="form-group">
                  <label>Tipo de atención</label>
                  <select value={bloqueEditando.tipoAtencion || 'INDIVIDUAL'}
                    onChange={(e) => setBloqueEditando((p) => ({ ...p, tipoAtencion: e.target.value }))}>
                    <option value="INDIVIDUAL">Individual</option>
                    <option value="FAMILIAR">Familiar</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Modalidad</label>
                  <select value={bloqueEditando.modalidad || 'PRESENCIAL'}
                    onChange={(e) => setBloqueEditando((p) => ({ ...p, modalidad: e.target.value }))}>
                    <option value="PRESENCIAL">Presencial</option>
                    <option value="ONLINE">Online</option>
                    <option value="AMBAS">Ambas</option>
                  </select>
                </div>
                {tieneFonasa ? (
                  <div className="form-group">
                    <label className="checkbox-label">
                      <input type="checkbox" checked={!!bloqueEditando.aceptaFonasa}
                        onChange={(e) => setBloqueEditando((p) => ({ ...p, aceptaFonasa: e.target.checked }))} />
                      Acepta FONASA
                    </label>
                    {bloqueEditando.aceptaFonasa && (
                      <input type="number" placeholder="Precio FONASA" value={bloqueEditando.precioFonasa || ''}
                        onChange={(e) => setBloqueEditando((p) => ({ ...p, precioFonasa: e.target.value }))}
                        style={{ marginTop: '4px' }} />
                    )}
                  </div>
                ) : (
                  <p style={{ fontSize: '12px', color: '#7A6E68', margin: '4px 0 8px' }}>
                    FONASA no habilitado — contacta al administrador para configurarlo.
                  </p>
                )}
                {tieneIsapre ? (
                  <div className="form-group">
                    <label className="checkbox-label">
                      <input type="checkbox" checked={!!bloqueEditando.aceptaIsapre}
                        onChange={(e) => setBloqueEditando((p) => ({ ...p, aceptaIsapre: e.target.checked }))} />
                      Acepta ISAPRE
                    </label>
                    {bloqueEditando.aceptaIsapre && (
                      <input type="number" placeholder="Precio ISAPRE" value={bloqueEditando.precioIsapre || ''}
                        onChange={(e) => setBloqueEditando((p) => ({ ...p, precioIsapre: e.target.value }))}
                        style={{ marginTop: '4px' }} />
                    )}
                  </div>
                ) : (
                  <p style={{ fontSize: '12px', color: '#7A6E68', margin: '4px 0 8px' }}>
                    ISAPRE no habilitado — contacta al administrador para configurarlo.
                  </p>
                )}
              </>
            )}
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setBloqueEditando(null)}>Cancelar</button>
              <button className="btn-primary" onClick={handleEditarBloque} disabled={guardando}>
                {guardando ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </main>
  )
}
