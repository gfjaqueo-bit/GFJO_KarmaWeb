import { useState, useEffect, useMemo } from 'react'
import { getAllSesiones, updateSesion, cancelarSesion, cambiarEspecialista } from '../../services/sesionService'
import { getAllAdmin as getAllEspecialistas } from '../../services/especialistaService'
import { getBloquesByEspecialista } from '../../services/agendaService'
import Modal from '../../components/Modal/Modal'
import PageHeader from '../../components/UI/PageHeader'
import TableFilters from '../../components/UI/TableFilters'
import TableActionButtons from '../../components/UI/TableActionButtons'
import { toast } from 'react-toastify'
import dayjs from 'dayjs'
import '../../styles/admin.scss'

const BADGE = { PENDIENTE: 'pendiente', CONFIRMADA: 'confirmada', COMPLETADA: 'completada', CANCELADA: 'cancelada' }
const ESTADOS = ['PENDIENTE', 'CONFIRMADA', 'COMPLETADA', 'CANCELADA']
const EMPTY_EDIT = { estado: '', notas: '', precioFinal: '' }
const EMPTY_CAMBIAR = { especialistaId: '', bloqueHorarioId: '', especialistaServicioId: '' }

export default function AdminSesiones() {
  const [sesiones, setSesiones]           = useState([])
  const [especialistas, setEspecialistas] = useState([])
  const [loading, setLoading]             = useState(true)

  // Filters
  const [busqueda, setBusqueda]   = useState('')
  const [filtroEstado, setFiltro] = useState('todos')
  const [precioMin, setPrecioMin] = useState('')
  const [precioMax, setPrecioMax] = useState('')

  // Modals
  const [modalEditar, setModalEditar]       = useState(null)
  const [formEditar, setFormEditar]         = useState(EMPTY_EDIT)
  const [modalConfirmar, setModalConfirmar] = useState(null)
  const [modalCancelar, setModalCancelar]   = useState(null)
  const [modalCambiar, setModalCambiar]     = useState(null)
  const [cambiarForm, setCambiarForm]       = useState(EMPTY_CAMBIAR)
  const [bloquesLibres, setBloquesLibres]   = useState([])
  const [serviciosEsp, setServiciosEsp]     = useState([])
  const [guardando, setGuardando]           = useState(false)

  const cargar = () => {
    setLoading(true)
    Promise.all([getAllSesiones(), getAllEspecialistas()])
      .then(([r1, r2]) => { setSesiones(r1.data); setEspecialistas(r2.data) })
      .catch(() => toast.error('Error al cargar datos'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { cargar() }, [])

  const filtradas = useMemo(() => sesiones.filter((s) => {
    if (filtroEstado !== 'todos' && s.estado !== filtroEstado) return false
    if (precioMin !== '' && Number(s.precioFinal) < Number(precioMin)) return false
    if (precioMax !== '' && Number(s.precioFinal) > Number(precioMax)) return false
    if (busqueda) {
      const q   = busqueda.toLowerCase()
      const pac = `${s.paciente?.priNombreUsuario || ''} ${s.paciente?.priApellidoUsuario || ''}`.toLowerCase()
      const esp = `${s.especialista?.usuario?.priNombreUsuario || ''} ${s.especialista?.usuario?.priApellidoUsuario || ''}`.toLowerCase()
      const svc = (s.especialistaServicio?.servicio?.nombre || '').toLowerCase()
      if (!String(s.id).includes(q) && !pac.includes(q) && !esp.includes(q) && !svc.includes(q)) return false
    }
    return true
  }), [sesiones, busqueda, filtroEstado, precioMin, precioMax])

  // ── Edit ──────────────────────────────────────────────────────────
  const abrirEditar = (s) => {
    setModalEditar(s)
    setFormEditar({ estado: s.estado, notas: s.notas || '', precioFinal: s.precioFinal ?? '' })
  }

  const handleEditar = async () => {
    if (!formEditar.estado) { toast.error('El estado es obligatorio'); return }
    setGuardando(true)
    try {
      const res = await updateSesion(modalEditar.id, {
        estado: formEditar.estado,
        notas: formEditar.notas || null,
        precioFinal: formEditar.precioFinal !== '' ? Number(formEditar.precioFinal) : null,
      })
      setSesiones((prev) => prev.map((s) => s.id === modalEditar.id ? res.data : s))
      toast.success('Sesión actualizada')
      setModalEditar(null)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al actualizar sesión')
    } finally {
      setGuardando(false)
    }
  }

  // ── Confirmar ─────────────────────────────────────────────────────
  const handleConfirmar = async () => {
    setGuardando(true)
    try {
      const res = await updateSesion(modalConfirmar.id, { estado: 'CONFIRMADA', notas: modalConfirmar.notas || null })
      setSesiones((prev) => prev.map((s) => s.id === modalConfirmar.id ? res.data : s))
      toast.success('Sesión confirmada')
      setModalConfirmar(null)
    } catch {
      toast.error('Error al confirmar sesión')
    } finally {
      setGuardando(false)
    }
  }

  // ── Cancelar ──────────────────────────────────────────────────────
  const handleCancelar = async () => {
    setGuardando(true)
    try {
      const res = await cancelarSesion(modalCancelar.id)
      setSesiones((prev) => prev.map((s) => s.id === modalCancelar.id ? res.data : s))
      toast.success('Sesión cancelada')
      setModalCancelar(null)
    } catch {
      toast.error('Error al cancelar sesión')
    } finally {
      setGuardando(false)
    }
  }

  // ── Cambiar especialista ──────────────────────────────────────────
  const abrirCambiar = (s) => {
    setModalCambiar(s)
    setCambiarForm(EMPTY_CAMBIAR)
    setBloquesLibres([])
    setServiciosEsp([])
  }

  const handleEspChange = async (espId) => {
    setCambiarForm({ especialistaId: espId, bloqueHorarioId: '', especialistaServicioId: '' })
    if (!espId) { setBloquesLibres([]); setServiciosEsp([]); return }
    try {
      const r = await getBloquesByEspecialista(espId)
      setBloquesLibres(r.data)
      const esp = especialistas.find((e) => e.id === Number(espId))
      setServiciosEsp(esp?.servicios || [])
    } catch {
      toast.error('Error al cargar datos del especialista')
    }
  }

  const handleCambiarEspecialista = async () => {
    const { especialistaId, bloqueHorarioId, especialistaServicioId } = cambiarForm
    if (!especialistaId || !bloqueHorarioId || !especialistaServicioId) {
      toast.error('Completa todos los campos')
      return
    }
    setGuardando(true)
    try {
      const res = await cambiarEspecialista(modalCambiar.id, {
        especialistaId: Number(especialistaId),
        bloqueHorarioId: Number(bloqueHorarioId),
        especialistaServicioId: Number(especialistaServicioId),
      })
      setSesiones((prev) => prev.map((s) => s.id === modalCambiar.id ? res.data : s))
      toast.success('Especialista cambiado correctamente')
      setModalCambiar(null)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al cambiar especialista')
    } finally {
      setGuardando(false)
    }
  }

  const setEdit = (k, v) => setFormEditar((p) => ({ ...p, [k]: v }))

  return (
    <main className="page-content">
      <div className="admin-table-page section">
        <div className="container">
          <PageHeader
            titulo="Gestión de"
            subtitulo="Sesiones"
          />

          <TableFilters
            busqueda={busqueda}
            onBusqueda={setBusqueda}
            placeholder="Buscar por ID, paciente, especialista o servicio..."
            filtros={[
              {
                value: filtroEstado,
                onChange: setFiltro,
                opciones: [
                  { value: 'todos',      label: 'Estado: Todos' },
                  { value: 'PENDIENTE',  label: 'Pendiente' },
                  { value: 'CONFIRMADA', label: 'Confirmada' },
                  { value: 'COMPLETADA', label: 'Completada' },
                  { value: 'CANCELADA',  label: 'Cancelada' },
                ],
              },
            ]}
          />

          {/* Price range inputs */}
          <div className="admin-filters" style={{ marginTop: '-0.5rem' }}>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              className="admin-filters__number"
              placeholder="Precio mín."
              value={precioMin}
              onChange={(e) => { if (/^\d*$/.test(e.target.value)) setPrecioMin(e.target.value) }}
            />
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              className="admin-filters__number"
              placeholder="Precio máx."
              value={precioMax}
              onChange={(e) => { if (/^\d*$/.test(e.target.value)) setPrecioMax(e.target.value) }}
            />
          </div>

          {loading ? (
            <div className="loading-container"><div className="spinner" /></div>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Paciente</th>
                    <th>Especialista</th>
                    <th>Servicio</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                    <th>Precio</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtradas.length === 0 ? (
                    <tr><td colSpan={8} style={{ textAlign: 'center', color: '#7A6E68' }}>Sin resultados</td></tr>
                  ) : filtradas.map((s) => {
                    const activa = s.estado === 'PENDIENTE' || s.estado === 'CONFIRMADA'
                    return (
                      <tr key={s.id}>
                        <td>#{s.id}</td>
                        <td>{s.paciente?.priNombreUsuario} {s.paciente?.priApellidoUsuario}</td>
                        <td>{s.especialista?.usuario?.priNombreUsuario} {s.especialista?.usuario?.priApellidoUsuario}</td>
                        <td>{s.especialistaServicio?.servicio?.nombre || '—'}</td>
                        <td>
                          {s.bloqueHorario?.fecha ? dayjs(s.bloqueHorario.fecha).format('DD/MM/YY') : '—'}
                          {' '}{s.bloqueHorario?.horaInicio || ''}
                        </td>
                        <td>
                          <span className={`badge badge--${BADGE[s.estado] || 'pendiente'}`}>{s.estado}</span>
                        </td>
                        <td>${Number(s.precioFinal).toLocaleString('es-CL')}</td>
                        <td>
                          <TableActionButtons botones={[
                            { label: 'Editar',    variante: 'editar',    onClick: () => abrirEditar(s) },
                            { label: 'Confirmar', variante: 'confirmar', onClick: () => setModalConfirmar(s), disabled: s.estado !== 'PENDIENTE' },
                            { label: 'Cancelar',  variante: 'cancelar',  onClick: () => setModalCancelar(s),  disabled: !activa },
                            { label: 'Cambiar Esp.', variante: 'cambiar', onClick: () => abrirCambiar(s),    disabled: !activa },
                          ]} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Editar sesión */}
      <Modal isOpen={!!modalEditar} onClose={() => setModalEditar(null)} title="Editar sesión" size="md">
        <div className="modal-form">
          <div className="form-group">
            <label>Estado *</label>
            <select value={formEditar.estado} onChange={(e) => setEdit('estado', e.target.value)}>
              {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Precio final (CLP)</label>
            <input
              type="text"
              inputMode="numeric"
              value={formEditar.precioFinal}
              onChange={(e) => { if (/^\d*$/.test(e.target.value)) setEdit('precioFinal', e.target.value) }}
              placeholder="Ej: 50000"
            />
          </div>
          <div className="form-group">
            <label>Notas</label>
            <textarea rows={3} value={formEditar.notas} onChange={(e) => setEdit('notas', e.target.value)} placeholder="Notas de la sesión..." />
          </div>
          <div className="modal-actions">
            <button className="btn-secondary" onClick={() => setModalEditar(null)}>Cancelar</button>
            <button className="btn-primary" onClick={handleEditar} disabled={guardando}>
              {guardando ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal: Confirmar sesión */}
      <Modal isOpen={!!modalConfirmar} onClose={() => setModalConfirmar(null)} title="Confirmar sesión" size="sm">
        <div style={{ padding: '4px 0' }}>
          <p style={{ marginBottom: 20 }}>
            ¿Confirmar la sesión <strong>#{modalConfirmar?.id}</strong> de{' '}
            <strong>{modalConfirmar?.paciente?.priNombreUsuario} {modalConfirmar?.paciente?.priApellidoUsuario}</strong>?
          </p>
          <div className="modal-actions">
            <button className="btn-secondary" onClick={() => setModalConfirmar(null)}>No, volver</button>
            <button className="btn-primary" onClick={handleConfirmar} disabled={guardando}>
              {guardando ? 'Confirmando...' : 'Sí, confirmar'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal: Cancelar sesión */}
      <Modal isOpen={!!modalCancelar} onClose={() => setModalCancelar(null)} title="Cancelar sesión" size="sm">
        <div style={{ padding: '4px 0' }}>
          <p style={{ marginBottom: 20 }}>
            ¿Cancelar la sesión <strong>#{modalCancelar?.id}</strong> de{' '}
            <strong>{modalCancelar?.paciente?.priNombreUsuario} {modalCancelar?.paciente?.priApellidoUsuario}</strong>?
            El bloque quedará libre nuevamente.
          </p>
          <div className="modal-actions">
            <button className="btn-secondary" onClick={() => setModalCancelar(null)}>No, volver</button>
            <button className="btn-danger" onClick={handleCancelar} disabled={guardando}>
              {guardando ? 'Cancelando...' : 'Sí, cancelar'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal: Cambiar especialista */}
      <Modal isOpen={!!modalCambiar} onClose={() => setModalCambiar(null)} title="Cambiar especialista" size="md">
        <div className="modal-form">
          <p style={{ marginBottom: 16, fontSize: '0.9rem', color: '#7A6E68' }}>
            Sesión <strong>#{modalCambiar?.id}</strong> — servicio actual:{' '}
            <strong>{modalCambiar?.especialistaServicio?.servicio?.nombre}</strong>
          </p>

          <div className="form-group">
            <label>Nuevo especialista *</label>
            <select value={cambiarForm.especialistaId} onChange={(e) => handleEspChange(e.target.value)}>
              <option value="">— Selecciona especialista —</option>
              {especialistas.filter((e) => e.activo).map((e) => (
                <option key={e.id} value={e.id}>
                  {e.usuario?.priNombreUsuario} {e.usuario?.priApellidoUsuario}
                </option>
              ))}
            </select>
          </div>

          {serviciosEsp.length > 0 && (
            <div className="form-group">
              <label>Servicio del especialista *</label>
              <select
                value={cambiarForm.especialistaServicioId}
                onChange={(e) => setCambiarForm((p) => ({ ...p, especialistaServicioId: e.target.value }))}
              >
                <option value="">— Selecciona servicio —</option>
                {serviciosEsp.map((es) => (
                  <option key={es.id} value={es.id}>{es.servicio?.nombre}</option>
                ))}
              </select>
            </div>
          )}

          {bloquesLibres.length > 0 ? (
            <div className="form-group">
              <label>Nuevo bloque horario *</label>
              <select
                value={cambiarForm.bloqueHorarioId}
                onChange={(e) => setCambiarForm((p) => ({ ...p, bloqueHorarioId: e.target.value }))}
              >
                <option value="">— Selecciona bloque —</option>
                {bloquesLibres.map((b) => (
                  <option key={b.id} value={b.id}>
                    {dayjs(b.fecha).format('DD/MM/YYYY')} {b.horaInicio} — {b.horaFin}
                  </option>
                ))}
              </select>
            </div>
          ) : cambiarForm.especialistaId ? (
            <p style={{ fontSize: '0.88rem', color: '#7A6E68', margin: '0 0 16px' }}>
              Este especialista no tiene bloques disponibles.
            </p>
          ) : null}

          <div className="modal-actions">
            <button className="btn-secondary" onClick={() => setModalCambiar(null)}>Cancelar</button>
            <button
              className="btn-primary"
              onClick={handleCambiarEspecialista}
              disabled={guardando || !cambiarForm.especialistaId || !cambiarForm.bloqueHorarioId || !cambiarForm.especialistaServicioId}
            >
              {guardando ? 'Cambiando...' : 'Confirmar cambio'}
            </button>
          </div>
        </div>
      </Modal>
    </main>
  )
}
