import { useState, useEffect, useMemo } from 'react'
import { useSesiones } from '../../hooks/useSesiones'
import { updateSesion } from '../../services/sesionService'
import Modal from '../../components/Modal/Modal'
import { toast } from 'react-toastify'
import dayjs from 'dayjs'
import '../../styles/mis-pacientes.scss'

const BADGE = {
  PENDIENTE:  'pendiente',
  CONFIRMADA: 'confirmada',
  COMPLETADA: 'completada',
  CANCELADA:  'cancelada',
  CADUCADA:   'caducada',
}

const MODALIDAD_LABEL = { PRESENCIAL: 'Presencial', ONLINE: 'Online', AMBAS: 'Ambas' }

export default function MisPacientes() {
  const { sesiones, setSesiones, loading } = useSesiones('especialista')
  const [filtroEstado, setFiltroEstado] = useState('')
  const [filtroMes, setFiltroMes]       = useState('')
  const [filtroAnio, setFiltroAnio]     = useState(dayjs().year())

  // ── Sesiones CONFIRMADAS vencidas que necesitan confirmación ─────────────────
  const [pendientesConfirmacion, setPendientesConfirmacion] = useState([])
  const [idxConfirmacion, setIdxConfirmacion]               = useState(0)

  useEffect(() => {
    if (loading || sesiones.length === 0) return
    const ahora = dayjs()
    const vencidas = sesiones.filter((s) => {
      if (s.estado !== 'CONFIRMADA') return false
      const fecha   = s.bloqueHorario?.fecha
      const horaFin = s.bloqueHorario?.horaFin
      if (!fecha || !horaFin) return false
      return ahora.isAfter(dayjs(`${fecha}T${horaFin}`))
    })
    setPendientesConfirmacion(vencidas)
    setIdxConfirmacion(0)
  }, [sesiones, loading])

  const sesionParaConfirmar = pendientesConfirmacion[idxConfirmacion] ?? null

  const handleConfirmarEstado = async (nuevoEstado) => {
    if (!sesionParaConfirmar) return
    try {
      await updateSesion(sesionParaConfirmar.id, { estado: nuevoEstado })
      setSesiones((prev) =>
        prev.map((s) => s.id === sesionParaConfirmar.id ? { ...s, estado: nuevoEstado } : s)
      )
      toast.success(`Sesión marcada como ${nuevoEstado.toLowerCase()}`)
    } catch {
      toast.error('Error al actualizar la sesión')
    } finally {
      setIdxConfirmacion((i) => i + 1)
    }
  }

  // ── Cambio de estado desde tabla ─────────────────────────────────────────────
  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      await updateSesion(id, { estado: nuevoEstado })
      setSesiones((prev) => prev.map((s) => s.id === id ? { ...s, estado: nuevoEstado } : s))
      toast.success(`Sesión marcada como ${nuevoEstado.toLowerCase()}`)
    } catch {
      toast.error('Error al cambiar el estado')
    }
  }

  const filtradas = useMemo(() =>
    sesiones.filter((s) => {
      if (filtroEstado && s.estado !== filtroEstado) return false
      const fecha = s.bloqueHorario?.fecha
      if (fecha?.slice(0, 4) !== String(filtroAnio)) return false
      if (filtroMes && fecha?.slice(5, 7) !== filtroMes) return false
      return true
    }),
  [sesiones, filtroEstado, filtroMes, filtroAnio])

  return (
    <>
      <main className="page-content">
        <div className="mis-pacientes section">
          <div className="container">
            <div className="mis-pacientes__header">
              <h1 className="section-title">Mis <span>Pacientes</span></h1>
            </div>

            <div className="mis-pacientes__filters">
              <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
                <option value="">Todos los estados</option>
                {['PENDIENTE', 'CONFIRMADA', 'COMPLETADA', 'CANCELADA', 'CADUCADA'].map((e) => (
                  <option key={e} value={e}>{e.charAt(0) + e.slice(1).toLowerCase()}</option>
                ))}
              </select>

              <select value={filtroMes} onChange={(e) => setFiltroMes(e.target.value)}>
                <option value="">Todos los meses</option>
                {['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'].map((nombre, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{nombre}</option>
                ))}
              </select>

              <div className="dashboard__year-nav">
                <button onClick={() => setFiltroAnio((a) => a - 1)} aria-label="Año anterior">&#8249;</button>
                <span>{filtroAnio}</span>
                <button onClick={() => setFiltroAnio((a) => a + 1)} aria-label="Año siguiente">&#8250;</button>
              </div>
            </div>

            {loading ? (
              <div className="loading-container"><div className="spinner" /></div>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Paciente</th>
                      <th>Servicio</th>
                      <th>Fecha</th>
                      <th>Hora</th>
                      <th>Estado</th>
                      <th>Precio</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtradas.length === 0 ? (
                      <tr><td colSpan={7} style={{ textAlign: 'center', color: '#7A6E68' }}>Sin resultados</td></tr>
                    ) : filtradas.map((s) => (
                      <tr key={s.id}>
                        <td>{s.paciente?.priNombreUsuario} {s.paciente?.priApellidoUsuario}</td>
                        <td>{s.especialistaServicio?.servicio?.nombre}</td>
                        <td>{s.bloqueHorario?.fecha ? dayjs(s.bloqueHorario.fecha).format('DD/MM/YYYY') : '—'}</td>
                        <td>{s.bloqueHorario?.horaInicio}</td>
                        <td><span className={`badge badge--${BADGE[s.estado] ?? 'pendiente'}`}>{s.estado}</span></td>
                        <td>${Number(s.precioFinal).toLocaleString('es-CL')}</td>
                        <td>
                          <div className="actions">
                            {s.estado === 'PENDIENTE' && (
                              <button className="btn-confirmar" onClick={() => cambiarEstado(s.id, 'CONFIRMADA')}>Confirmar</button>
                            )}
                            {s.estado === 'CONFIRMADA' && (
                              <button className="btn-completar" onClick={() => cambiarEstado(s.id, 'COMPLETADA')}>Completar</button>
                            )}
                            {['PENDIENTE', 'CONFIRMADA'].includes(s.estado) && (
                              <button className="btn-cancelar" onClick={() => cambiarEstado(s.id, 'CANCELADA')}>Cancelar</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ── Modal: confirmación de sesiones vencidas ───────────────────────────── */}
      {sesionParaConfirmar && (
        <Modal
          isOpen={!!sesionParaConfirmar}
          onClose={() => setIdxConfirmacion((i) => i + 1)}
          title="¿Cómo terminó esta sesión?"
          size="sm"
        >
          <div style={{ padding: '4px 0' }}>
            <p style={{ color: '#7A6E68', fontSize: '0.88rem', marginBottom: 16 }}>
              La siguiente sesión confirmada ya ha pasado su horario. Por favor indica su resultado.
            </p>

            <div style={{ background: '#EDE8E0', borderRadius: 8, padding: '14px 16px', marginBottom: 20, fontSize: '0.9rem' }}>
              <p style={{ fontWeight: 700, marginBottom: 6 }}>
                {sesionParaConfirmar.paciente?.priNombreUsuario} {sesionParaConfirmar.paciente?.priApellidoUsuario}
              </p>
              <p>📅 {dayjs(sesionParaConfirmar.bloqueHorario?.fecha).format('dddd D [de] MMMM YYYY')}</p>
              <p>⏰ {sesionParaConfirmar.bloqueHorario?.horaInicio} — {sesionParaConfirmar.bloqueHorario?.horaFin}</p>
              <p>
                {MODALIDAD_LABEL[sesionParaConfirmar.bloqueHorario?.modalidad] ?? ''}
                {' · '}{sesionParaConfirmar.especialistaServicio?.servicio?.nombre}
              </p>
              {pendientesConfirmacion.length > 1 && (
                <p style={{ marginTop: 8, fontSize: '0.8rem', color: '#7A6E68' }}>
                  {idxConfirmacion + 1} de {pendientesConfirmacion.length} sesiones por confirmar
                </p>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                className="btn-secondary"
                onClick={() => setIdxConfirmacion((i) => i + 1)}
              >
                Decidir después
              </button>
              <button
                className="btn-danger"
                onClick={() => handleConfirmarEstado('CANCELADA')}
              >
                Cancelada
              </button>
              <button
                className="btn-primary"
                onClick={() => handleConfirmarEstado('COMPLETADA')}
              >
                Completada
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
